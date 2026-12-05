const L=require("./_lib");
const accT=o=>(o.m==="i"?"ID ":"Логин ")+o.v;
const itemsT=o=>"Counter-Strike 2: "+o.items.map(i=>i.p+" кредитов"+(i.q>1?" ×"+i.q:"")).join(", ");
module.exports=async(req,res)=>{
 if(req.headers["x-telegram-bot-api-secret-token"]!==L.secret())return res.status(403).end();
 const u=typeof req.body==="string"?JSON.parse(req.body):(req.body||{});
 try{await handle(u,req)}catch(e){console.error(e.message)}
 res.status(200).end("ok")};
async function handle(u,req){
 if(u.pre_checkout_query)return L.tg("answerPreCheckoutQuery",{pre_checkout_query_id:u.pre_checkout_query.id,ok:true});
 if(u.callback_query){
  const c=u.callback_query,mm=c.message;
  if(c.from.id!==L.ADMIN)return L.tg("answerCallbackQuery",{callback_query_id:c.id,text:"Только для владельца"});
  const a=c.data.split(":"),act=a[0],uid=a[1],id=a[2],text=mm.text||"",charge=(text.match(/Чек: (\S+)/)||[])[1];
  if(text.includes("Статус:"))return L.tg("answerCallbackQuery",{callback_query_id:c.id,text:"Заказ уже обработан"});
  let st="";
  if(act==="d"){await L.say(uid,`🎉 Заказ №${id} выдан! Спасибо, что выбрали QWER STORE.`);st="✅ выдан"}
  else if(act==="r"){await L.tg("refundStarPayment",{user_id:Number(uid),telegram_payment_charge_id:charge});await L.say(uid,`↩️ Заказ №${id} не удалось выполнить, звёзды возвращены.`);st="↩️ звёзды возвращены"}
  await L.tg("editMessageText",{chat_id:mm.chat.id,message_id:mm.message_id,text:text+"\n\nСтатус: "+st,reply_markup:{inline_keyboard:[]}});
  return L.tg("answerCallbackQuery",{callback_query_id:c.id,text:"Готово"})}
 const m=u.message;if(!m)return;
 if(m.successful_payment){
  const sp=m.successful_payment,o=L.parse(sp.invoice_payload);
  await L.say(o.uid,`✅ Оплата получена! Заказ №${o.id}: ${itemsT(o)}.\nАккаунт: ${accT(o)}\nНапишем, как только выдадим валюту.`);
  return L.say(L.ADMIN,`💰 Новый оплаченный заказ №${o.id}\n${itemsT(o)}\nСумма: ${sp.total_amount} ⭐\nАккаунт: ${accT(o)}\nПокупатель: ${m.from.first_name||""} ${m.from.username?"@"+m.from.username:""} (${o.uid})\nЧек: ${sp.telegram_payment_charge_id}`,{reply_markup:{inline_keyboard:[[{text:"✅ Выдано",callback_data:`d:${o.uid}:${o.id}`},{text:"↩️ Вернуть звёзды",callback_data:`r:${o.uid}:${o.id}`}]]}})}
 if((m.text||"").startsWith("/start")){const url=process.env.WEBAPP_URL||"https://"+req.headers.host;
  return L.say(m.chat.id,"Добро пожаловать в QWER STORE 🎮\nПополнение игровой валюты по ID. Нажмите кнопку ниже.",{reply_markup:{inline_keyboard:[[{text:"Открыть магазин",web_app:{url}}]]}})}}
