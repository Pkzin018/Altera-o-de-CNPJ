const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const rows=[],sent=[],props=new Map();
const sheet={getLastRow:()=>rows.length,appendRow:r=>rows.push(r),getRange:(n)=>({
 createTextFinder:id=>({matchEntireCell:()=>({findNext:()=>{let i=rows.findIndex(r=>r[1]===id);return i<0?null:{getRow:()=>i+1}}})}),
 getValue:()=>rows[n-1][2],setValue:x=>rows[n-1][2]=x
})};
rows.push(['data','id','status']);
const ctx={Utilities:{getUuid:()=>crypto.randomUUID()},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock(){}})},SpreadsheetApp:{flush(){}},MailApp:{getRemainingDailyQuota:()=>10,sendEmail:m=>sent.push(m)},PropertiesService:{getScriptProperties:()=>({getProperty:k=>props.get(k)})},ContentService:{createTextOutput:x=>({setMimeType:()=>JSON.parse(x)}),MimeType:{JSON:1}}};
vm.runInNewContext(fs.readFileSync(process.argv[2]||'Codigo.gs','utf8'),ctx);
ctx.historico_=()=>sheet;
const key=crypto.randomUUID(),dados=ctx.exemplo_();
function post(id=key,d=dados){return ctx.doPost({postData:{contents:JSON.stringify({dados:d,key:id}),length:2300}})}
assert(post().error);props.set('PRODUCAO','ATIVA');
assert(post(key,{...dados,CPF:''}).error);
assert(post(key,{...dados,_honey:'x'}).error);
assert(post(key,{...dados,'Aceite das condições':''}).error);
assert(ctx.registrarTeste(key).ok);assert.equal(sent.length,0);
const a=post();assert(a.ok);assert.equal(post().id,a.id);assert.equal(sent.length,1);
assert.equal(sent[0].to,'cadastro@vsm.com.br');assert(sent[0].htmlBody.includes('&lt;teste&gt;'));
assert.equal(rows.length,3);assert(rows.every(r=>r.length===3));
let count=0;ctx.MailApp.sendEmail=()=>{count++;throw Error()};
const k=crypto.randomUUID();assert(post(k).error);assert(post(k).error);assert.equal(count,1);assert.equal(rows.at(-1)[2],'VERIFICAR ENVIO');
console.log('OK: validação, simulação, destinatário, HTML, histórico, duplicidade e falha de envio');