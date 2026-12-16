import fields from './fields.json' with {type:'json'};

const json = (body, status=200) => Response.json(body, {status, headers:{'Cache-Control':'no-store'}});
const fail = (status,error='Envio indisponível') => json({error}, status);
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const lengths = {'CPF':11,'CNPJ antigo':14,'CNPJ novo':14,'CEP':8};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!env.EMAIL || !env.EMAIL_FROM || !env.SITE_KEY || !env.TURNSTILE_SECRET) return fail(503);
    if (url.pathname === '/api/config' && request.method === 'GET') return json({sitekey:env.SITE_KEY});
    if (url.pathname !== '/api/enviar') return fail(404);
    if (request.method !== 'POST') return fail(405);
    if (request.headers.get('origin') !== url.origin) return fail(403);
    if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return fail(415);
    const size = Number(request.headers.get('content-length'));
    if (!size || size > 32768) return fail(413);
    const data = await request.json().catch(()=>null);
    const token = data?.['cf-turnstile-response'];
    if (data?._honey || typeof token !== 'string' || !token || token.length > 2048) return fail(400);
    const rows = [];
    for (const [key,field] of Object.entries(fields)) {
      const value = data[key] ?? '';
      const invalid = () => fail(422,'Confira o campo “'+key+'”.');
      if (typeof value !== 'string') return invalid();
      const v = value.trim();
      if (!v && !field.required) continue;
      if (!v || v.length > (key==='Observações'?4000:250) || (field.options && !field.options.includes(v))) return invalid();
      if (lengths[key] && (!/^[\d./-]+$/.test(v) || v.replace(/\D/g,'').length !== lengths[key])) return invalid();
      if (key==='email' && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(v)) return invalid();
      if (['Celular','Fone'].includes(key) && !/^[\d ()-]+$/.test(v)) return invalid();
      if (['Celular','Fone'].includes(key) && ![10,11].includes(v.replace(/\D/g,'').length)) return invalid();
      rows.push([key,v]);
    }
    try {
      const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{
        method:'POST', body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:token}),
        signal:AbortSignal.timeout(8000)
      });
      if (!check.ok) return fail(503);
      const result = await check.json();
      if (!result.success || result.hostname !== url.hostname || result.action !== 'cadastro') return fail(403,'Confira a verificação de segurança.');
      const protocol = 'VSM-'+crypto.randomUUID().slice(0,18).toUpperCase();
      rows.unshift(['Protocolo',protocol],['Data e hora (Brasília)',new Date().toLocaleString('pt-BR',{timeZone:'America/Sao_Paulo'})]);
      const subject = 'Alteração de CNPJ | '+protocol;
      const sent = await env.EMAIL.send({
        from:env.EMAIL_FROM, to:'cadastro@vsm.com.br', subject,
        text:rows.map(([k,v])=>k+': '+v).join('\n'),
        html:'<div style="font:15px Arial;color:#163657"><h2>VSM Informática · Alteração de CNPJ</h2><table cellpadding="10">'+
          rows.map(([k,v])=>'<tr><th align="left" bgcolor="#edf4fb">'+escape(k)+'</th><td style="white-space:pre-wrap">'+escape(v)+'</td></tr>').join('')+'</table></div>'
      });
      return sent?.messageId ? json({protocol}) : fail(502);
    } catch { return fail(502); }
  }
};