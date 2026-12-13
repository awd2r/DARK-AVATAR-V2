const {DISCORD_TOKEN:t,CLIENT_ID:c,GUILD_ID:g}=process.env;
if(!t||!c||!g)throw new Error("Set DISCORD_TOKEN, CLIENT_ID, GUILD_ID");
const commands=[
{name:"add",description:"إضافة أفتار أو بنر للمكتبة",default_member_permissions:"8",options:[
{name:"type",description:"نوع الصورة",type:3,required:true,choices:[{name:"أفتار",value:"avatar"},{name:"بنر",value:"banner"}]},
{name:"category",description:"اسم القسم",type:3,required:true},{name:"name",description:"اسم الصورة",type:3,required:true},{name:"image",description:"ارفع الصورة",type:11,required:true}]},
{name:"delete",description:"حذف صورة من المكتبة",default_member_permissions:"8",options:[{name:"id",description:"رقم الصورة",type:4,required:true}]},
{name:"list",description:"عرض الصور الموجودة",default_member_permissions:"8",options:[{name:"type",description:"نوع الصور",type:3,choices:[{name:"أفتارات",value:"avatar"},{name:"بنرات",value:"banner"}]}]},
{name:"panel",description:"نشر لوحة التحميل",default_member_permissions:"8",options:[{name:"type",description:"القسم",type:3,required:true,choices:[{name:"الأفتارات",value:"avatar"},{name:"البنرات",value:"banner"}]}]}
];
const r=await fetch(`https://discord.com/api/v10/applications/${c}/guilds/${g}/commands`,{method:"PUT",headers:{Authorization:`Bot ${t}`,"Content-Type":"application/json"},body:JSON.stringify(commands)});
if(!r.ok)throw new Error(await r.text()); console.log("تم تسجيل أوامر DARK AVATAR");
