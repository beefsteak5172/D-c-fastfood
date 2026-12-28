// F2/F3 Cloudflare Worker：Turnstile 驗證 + IP 限速 + 帶密鑰轉送 Apps Script。
// 部署設定（值只放 Worker Secrets/Variables，不寫進 repo）：
//   TURNSTILE_SECRET, WORKER_SECRET, QA_GAS_URL, SIGNUP_GAS_URL
// 路由：POST /qa（form 或 JSON）、POST /signup（JSON）
// 注意：Turnstile token 只能驗一次，本 Worker 驗過後 Apps Script 只認 workerSecret，不重驗 token。
const hits = new Map(); // 單一 isolate 內的 IP 限速；正式多節點需另接 KV/Durable Object 才算全域
function ipOf(req){return req.headers.get('CF-Connecting-IP')||'unknown'}
function rateOk(req,bucket,limit){
  const now=Date.now(),key=bucket+':'+ipOf(req)+':'+Math.floor(now/60000);
  const n=(hits.get(key)||0)+1;hits.set(key,n);
  if(hits.size>5000){for(const k of hits.keys()){if(!k.endsWith(String(Math.floor(now/60000))))hits.delete(k)}}
  return n<=limit;
}
async function verifyTurnstile(env,token,req){
  if(!env.TURNSTILE_SECRET) return false; // 設定密鑰後才啟用；未設定一律不放行寫入，避免假裝有保護
  if(!token) return false;
  const fd=new FormData();fd.append('secret',env.TURNSTILE_SECRET);fd.append('response',token);fd.append('remoteip',ipOf(req));
  const r=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',body:fd});
  const j=await r.json().catch(()=>({}));return !!j.success;
}
function json(obj,status){return new Response(JSON.stringify(obj),{status:status||200,headers:{'Content-Type':'application/json;charset=utf-8','Access-Control-Allow-Origin':'https://beefsteak5172.github.io','Access-Control-Allow-Methods':'POST,OPTIONS','Access-Control-Allow-Headers':'Content-Type'}})}
export default{async fetch(req,env){
  const url=new URL(req.url);
  if(req.method==='OPTIONS')return json({ok:true});
  if(req.method!=='POST')return json({ok:false,error:'只接受 POST'},405);
  if(url.pathname==='/qa'){
    if(!rateOk(req,'qa',20))return json({ok:false,error:'送太快了，請等一分鐘再試。'},429);
    const fd=await req.formData().catch(()=>null);if(!fd)return json({ok:false,error:'資料格式錯誤。'},400);
    const action=String(fd.get('action')||'');
    if(action==='post'||action==='reply'){
      if(!(await verifyTurnstile(env,String(fd.get('turnstileToken')||''),req)))return json({ok:false,error:'請完成驗證再送出。'},403);
    }
    fd.delete('turnstileToken');fd.append('workerSecret',env.WORKER_SECRET||'');
    const r=await fetch(env.QA_GAS_URL,{method:'POST',body:fd});
    return new Response(await r.text(),{status:r.status,headers:{'Content-Type':'application/json;charset=utf-8','Access-Control-Allow-Origin':'https://beefsteak5172.github.io'}});
  }
  if(url.pathname==='/signup'){
    if(!rateOk(req,'signup',20))return json({ok:false,error:'送太快了，請等一分鐘再試'},429);
    const body=await req.json().catch(()=>null);if(!body)return json({ok:false,error:'資料格式錯誤'},400);
    if(!(await verifyTurnstile(env,String(body.turnstileToken||''),req)))return json({ok:false,error:'請完成驗證再送出'},403);
    delete body.turnstileToken;body.workerSecret=env.WORKER_SECRET||'';
    const r=await fetch(env.SIGNUP_GAS_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)});
    return new Response(await r.text(),{status:r.status,headers:{'Content-Type':'application/json;charset=utf-8','Access-Control-Allow-Origin':'https://beefsteak5172.github.io'}});
  }
  return json({ok:false,error:'找不到路徑'},404);
}};
