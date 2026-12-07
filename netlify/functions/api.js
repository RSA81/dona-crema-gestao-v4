const crypto=require('node:crypto');
const allowed=new Set(['bootstrap','saveClient','getClient','clientBalances','saveDocument','history','loadDocument','updatePaymentMethod','recordPayment','setOrderStatus','documentPDF','clientPDF','listBarcodes','assignBarcode','goalDashboard','saveGoal']);
const mac=(s,k)=>crypto.createHmac('sha256',k).update(s).digest('base64url');
const eq=(a,b)=>{const x=Buffer.from(String(a)),y=Buffer.from(String(b));return x.length===y.length&&crypto.timingSafeEqual(x,y)};
const cookie='dc_session';
function respond(status,result,error,extra={}){return {statusCode:status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...extra},body:JSON.stringify(status===200?{ok:true,result}:{ok:false,error})};}
function configured(){const url=process.env.DC_CONNECTOR_URL||'',key=process.env.DC_CONNECTOR_KEY||'',password=process.env.DC_ADMIN_PASSWORD||'';if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(url)||key.length<48||password.length<16)throw Error('Configure as três variáveis DC_CONNECTOR_URL, DC_CONNECTOR_KEY e DC_ADMIN_PASSWORD no Netlify.');return {url,key,password};}
function token(key,password){const payload=Buffer.from(JSON.stringify({exp:Date.now()+8*3600000,nonce:crypto.randomUUID()})).toString('base64url');return payload+'.'+mac('session:'+payload,key+'|'+password);}
function verify(c,key,password){try{let t=(c||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(cookie+'='))?.slice(cookie.length+1)||'';let [p,s,extra]=t.split('.');return !extra&&p&&s&&eq(s,mac('session:'+p,key+'|'+password))&&JSON.parse(Buffer.from(p,'base64url')).exp>Date.now();}catch{return false;}}
const cookieVal=(v,age)=>`${cookie}=${v}; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=${age}`;
exports.handler=async(event)=>{try{
 if(event.httpMethod!=='POST')return respond(405,null,'Método não permitido.');
 const h=event.headers||{};const origin=h.origin||h.Origin,host=h.host||h.Host;
 if(!origin||!host||origin!==`https://${host}`)return respond(403,null,'Origem não autorizada. Abra o endereço HTTPS do aplicativo.');
 if(!event.body||event.body.length>300000)return respond(400,null,'Requisição inválida.');
 let req;try{req=JSON.parse(event.body);}catch{return respond(400,null,'JSON inválido.');}
 if(!Array.isArray(req.args))return respond(400,null,'Requisição inválida.');
 let cfg;try{cfg=configured();}catch(e){return respond(503,null,e.message);}
 const {url,key,password}=cfg;
 if(req.action==='login'){
  if(typeof req.args[0]!=='string'||!eq(req.args[0],password))return respond(401,null,'Senha incorreta.');
  return respond(200,true,null,{'Set-Cookie':cookieVal(token(key,password),28800)});
 }
 if(req.action==='logout')return respond(200,true,null,{'Set-Cookie':cookieVal('',0)});
 if(!verify(h.cookie||h.Cookie,key,password))return respond(401,null,'Sessão encerrada.');
 if(req.action==='session')return respond(200,true);
 if(!allowed.has(req.action))return respond(403,null,'Operação não permitida.');
 const payload=JSON.stringify({action:req.action,args:req.args,ts:Date.now(),nonce:crypto.randomUUID()});
 let upstream;try{upstream=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({payload,sig:mac(payload,key)}),redirect:'follow',signal:AbortSignal.timeout(24000)});}catch(e){return respond(502,null,'Não foi possível concluir a comunicação com a planilha. Se estava gravando, confira o histórico antes de tentar novamente.');}
 let j;try{j=await upstream.json();}catch(e){return respond(502,null,'O Google não retornou dados. Confira a URL /exec e a implantação do conector como Qualquer pessoa.');}
 if(!upstream.ok||!j.ok)return respond(400,null,String(j.error||'Erro do conector.').slice(0,500));
 return respond(200,j.result);
 }catch(e){return respond(500,null,'Falha interna. Verifique a configuração e o histórico antes de repetir uma gravação.');}};
