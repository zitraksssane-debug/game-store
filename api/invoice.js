const L=require("./_lib");
module.exports=async(req,res)=>{
 try{
  if(req.method!=="POST")return res.status(405).json({error:"Только POST"});
  const d=typeof req.body==="string"?JSON.parse(req.body):(req.body||{});
  const u=L.checkInit(d.initData||"");
  if(!u)return res.status(403).json({error:"Откройте магазин из Telegram"});
  const acc=d.acc||{},m=acc.m==="login"?"l":"i",v=String(acc.v||"").trim().replace(/[|,]/g,"").slice(0,30);
  if(!v)return res.status(400).json({error:"Не указан ID или логин"});
  const items=(Array.isArray(d.items)?d.items:[]).slice(0,6).map(i=>({p:+i.p,q:Math.min(99,Math.max(1,i.q|0))})).filter(i=>L.AMT.includes(i.p));
  if(!items.length)return res.status(400).json({error:"Пустой заказ"});
  const total=items.reduce((s,i)=>s+L.rub(i.p)*i.q,0),stars=Math.max(1,Math.ceil(total/L.RUB_PER_STAR));
  const id=Date.now().toString(36).slice(-6);
  const payload=[u.id,m,v,items.map(i=>i.p+"x"+i.q).join(","),id].join("|");
  if(payload.length>128)return res.status(400).json({error:"Слишком большой заказ, разделите его на два"});
  const link=await L.tg("createInvoiceLink",{title:"QWER STORE — заказ "+id,description:"Counter-Strike 2: "+items.map(i=>i.p+(i.q>1?" ×"+i.q:"")).join(", "),payload,currency:"XTR",prices:[{label:"Заказ "+id,amount:stars}]});
  res.status(200).json({link,id,stars});
 }catch(e){console.error(e);res.status(500).json({error:"Ошибка сервера"})}};
