const L=require("./_lib");
module.exports=async(req,res)=>{
 try{const url="https://"+req.headers.host+"/api/tg";
  await L.tg("setWebhook",{url,secret_token:L.secret(),allowed_updates:["message","pre_checkout_query","callback_query"]});
  res.status(200).send("Готово: бот подключён к "+url)}
 catch(e){res.status(500).send("Ошибка: "+e.message)}};
