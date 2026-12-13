import {verifyKey} from "discord-interactions";
import {createClient} from "@supabase/supabase-js";
const E=64, M=4, L=t=>t==="avatar"?"الأفتارات":"البنرات";
const db=()=>createClient(process.env.SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY);
const isAdmin=id=>(process.env.ADMIN_IDS||"").split(",").map(x=>x.trim()).includes(id);
const reply=(content,ephemeral=true,components)=>({type:M,data:{content,...(ephemeral?{flags:E}:{}),...(components?{components}:{})}});
const row=components=>({type:1,components});
const menu=(id,placeholder,options)=>({type:3,custom_id:id,placeholder,min_values:1,max_values:1,options});
async function discord(path,method="GET",body){const r=await fetch("https://discord.com/api/v10"+path,{method,headers:{Authorization:`Bot ${process.env.DISCORD_TOKEN}`,"Content-Type":"application/json"},...(body?{body:JSON.stringify(body)}:{})});const t=await r.text();if(!r.ok)throw Error(t);return t?JSON.parse(t):null;}
async function bodyOf(req){const a=[];for await(const c of req)a.push(c);return Buffer.concat(a);}
async function handle(i){
 if(i.type===1)return {type:1};
 const d=i.data||{}, uid=i.member?.user?.id||i.user?.id, opts=Object.fromEntries((d.options||[]).map(x=>[x.name,x]));
 if(i.type===2){
  if(["add","delete","list","panel"].includes(d.name)&&!isAdmin(uid))return reply("هذا الأمر للإدارة فقط.");
  if(d.name==="add"){
   const a=i.data.resolved?.attachments?.[opts.image.value];if(!a?.content_type?.startsWith("image/"))return reply("ارفع ملف صورة صالحاً.");
   const f=await fetch(a.url);if(!f.ok)return reply("تعذر تحميل الصورة المرفوعة.");const bytes=Buffer.from(await f.arrayBuffer());
   const ext=(a.content_type.split("/")[1]||"jpg").replace(/[^a-z0-9]/gi,""), path=`${opts.type.value}/${Date.now()}-${crypto.randomUUID()}.${ext}`;
   const bucket=process.env.SUPABASE_BUCKET||"gallery";
   const {error:up}=await db().storage.from(bucket).upload(path,bytes,{contentType:a.content_type});if(up)throw up;
   const url=db().storage.from(bucket).getPublicUrl(path).data.publicUrl;
   const {data,error}=await db().from("images").insert({type:opts.type.value,category:opts.category.value.trim(),name:opts.name.value.trim(),image_url:url,storage_path:path,added_by:uid}).select("id").single();if(error)throw error;
   return reply(`تمت إضافة **${opts.name.value}**. رقم الصورة: **${data.id}**`);
  }
  if(d.name==="delete"){
   const id=opts.id.value,{data:item}=await db().from("images").select("*").eq("id",id).maybeSingle();if(!item)return reply("ما لقيت الصورة.");
   if(item.storage_path)await db().storage.from(process.env.SUPABASE_BUCKET||"gallery").remove([item.storage_path]);
   const {error}=await db().from("images").delete().eq("id",id);if(error)throw error;return reply(`تم حذف الصورة #${id}.`);
  }
  if(d.name==="list"){
   let q=db().from("images").select("id,type,category,name").order("id",{ascending:false}).limit(50);if(opts.type)q=q.eq("type",opts.type.value);
   const {data,error}=await q;if(error)throw error;if(!data.length)return reply("المكتبة فارغة.");
   return reply(data.map(x=>`#${x.id} · ${L(x.type)} · ${x.category} · **${x.name}**`).join("\n"));
  }
  if(d.name==="panel"){
   const type=opts.type.value,{data,error}=await db().from("images").select("category").eq("type",type);if(error)throw error;
   const cats=[...new Set(data.map(x=>x.category))].slice(0,25);if(!cats.length)return reply("ما أضفت صوراً لهذا القسم بعد.");
   return reply(`**${L(type)}**\nاختر القسم ثم الصورة واضغط تحميل.`,false,[row([menu(`cat:${type}`,"اختر القسم",cats.map(c=>({label:c.slice(0,100),value:c})))])]);
  }
 }
 if(i.type===3){
  const id=d.custom_id||"";
  if(id.startsWith("cat:")){
   const type=id.split(":")[1],cat=d.values[0],{data,error}=await db().from("images").select("*").eq("type",type).eq("category",cat).order("id",{ascending:false}).limit(25);if(error)throw error;if(!data.length)return reply("القسم فارغ.");
   return reply(`القسم: **${cat}** — اختر الصورة:`,true,[row([menu(`item:${type}`,"اختر الصورة",data.map(x=>({label:x.name.slice(0,100),value:String(x.id)})))])]);
  }
  if(id.startsWith("item:")){
   const type=id.split(":")[1],n=Number(d.values[0]),{data:x,error}=await db().from("images").select("*").eq("id",n).eq("type",type).maybeSingle();if(error)throw error;if(!x)return reply("الصورة غير موجودة.");
   return reply(`**${x.name}** · ${x.category}\n${x.image_url}`,true,[row([{type:2,style:1,custom_id:`download:${n}`,label:"تحميل",emoji:{name:"⬇️"}}])]);
  }
  if(id.startsWith("download:")){
   const n=Number(id.split(":")[1]),{data:x,error}=await db().from("images").select("*").eq("id",n).maybeSingle();if(error)throw error;if(!x)return reply("الصورة غير موجودة.");
   const dm=await discord("/users/@me/channels","POST",{recipient_id:uid});
   await discord(`/channels/${dm.id}/messages`,"POST",{embeds:[{title:x.name,description:`${L(x.type)} · ${x.category}`,image:{url:x.image_url},color:5793266}]});
   return reply("وصلتك الصورة بالخاص 🖤");
  }
 }
 return reply("تم استلام الطلب.");
}
export default async function handler(req,res){
 if(req.method!=="POST")return res.status(405).send("Method Not Allowed");
 const raw=await bodyOf(req),sig=req.headers["x-signature-ed25519"],ts=req.headers["x-signature-timestamp"];
 if(!sig||!ts||!verifyKey(raw,sig,ts,process.env.DISCORD_PUBLIC_KEY))return res.status(401).send("Invalid signature");
 try{return res.status(200).json(await handle(JSON.parse(raw.toString("utf8"))));}
 catch(e){console.error(e);return res.status(200).json(reply("حدث خطأ. راجع إعدادات Vercel وSupabase."));}
}

