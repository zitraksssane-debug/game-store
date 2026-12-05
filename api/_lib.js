const crypto=require("crypto");
const TOKEN=process.env.BOT_TOKEN,ADMIN=Number(process.env.ADMIN_ID);
const AMT=[100,500,1000,2500,5000],DISC={100:1,500:1,1000:.95,2500:.92,5000:.9},RATE=79;
const RUB_PER_STAR=Number(process.env.RUB_PER_STAR)||1.8;
const rub=a=>Math.round(a/100*RATE*DISC[a]);
async function tg(m,b){const r=await fetch(`https://api.telegram.org/bot${TOKEN}/${m}`,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(b||{})});const j=await r.json();if(!j.ok)throw new Error(m+": "+j.description);return j.result}
const say=(id,text,extra)=>tg("sendMessage",Object.assign({chat_id:id,text},extra||{})).catch(e=>console.error(e.message));
function checkInit(raw){
 const p=new URLSearchParams(raw),h=p.get("hash");p.delete("hash");
 const s=[...p.entries()].map(([k,v])=>k+"="+v).sort().join("\n");
 const k=crypto.createHmac("sha256","WebAppData").update(TOKEN).digest();
 if(crypto.createHmac("sha256",k).update(s).digest("hex")!==h)return null;
 try{return JSON.parse(p.get("user"))}catch(e){return null}}
const secret=()=>crypto.createHash("sha256").update(TOKEN).digest("hex").slice(0,32);
function parse(p){const a=String(p).split("|");return{uid:+a[0],m:a[1],v:a[2],items:(a[3]||"").split(",").map(s=>s.split("x")).map(x=>({p:+x[0],q:+x[1]||1})),id:a[4]}}
module.exports={TOKEN,ADMIN,AMT,rub,RUB_PER_STAR,tg,say,checkInit,secret,parse};
