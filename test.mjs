import assert from 'node:assert/strict';
import worker from './worker.mjs';
import schema from './fields.json' with {type:'json'};
const data=Object.fromEntries(Object.entries(schema).map(([k,v])=>[k,v.options?.[0]??'Teste']));
Object.assign(data,{email:'teste@example.com',CPF:'00000000000',CEP:'00000000',Fone:'',Celular:'11000000000','CNPJ antigo':'00000000000000','CNPJ novo':'11111111111111','cf-turnstile-response':'mock','Observações':'<teste>'});
let mail, valid=true;
global.fetch=async()=>Response.json({success:valid,hostname:'example.org',action:'cadastro'});
const env={EMAIL_FROM:'mail@example.org',SITE_KEY:'mock',TURNSTILE_SECRET:'mock',EMAIL:{send:async m=>{mail=m;return {messageId:'test'}}}};
async function post(changes={},cfg=env){
 const body=JSON.stringify({...data,...changes});
 return worker.fetch(new Request('https://example.org/api/enviar',{method:'POST',body,headers:{origin:'https://example.org','content-type':'application/json','content-length':String(Buffer.byteLength(body))}}),cfg);
}
assert.equal((await post({},{})).status,503);
assert.equal((await post({CPF:'1'})).status,422);
assert.equal((await post({'Aceite das condições':''})).status,422);
assert.equal((await post({_honey:'bot'})).status,400);
valid=false;
assert.equal((await post()).status,403);
assert.equal(mail,undefined);
valid=true;
assert.match((await (await post()).json()).protocol,/^VSM-/);
assert.equal(mail.to,'cadastro@vsm.com.br');
assert.ok(mail.html.includes('&lt;teste&gt;'));
env.EMAIL.send=async()=>{throw Error('falha')};
assert.equal((await post()).status,502);
