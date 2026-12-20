import Link from "next/link";
import {redirect} from "next/navigation";
import {LogOut,Plus,Heart,ExternalLink,Pencil,Users,CheckCircle2,UserRoundX,MessageCircle,CalendarDays} from "lucide-react";
import {createClient} from "@/lib/supabase/server";

export default async function DashboardPage(){
 const db=await createClient();
 const{data:{user}}=await db.auth.getUser();
 if(!user)redirect("/login");
 const{data:invites,error}=await db.from("invitations").select("id,slug,title,hosts_names,template_style,event_date,is_published,created_at").eq("user_id",user.id).order("created_at",{ascending:false});
 if(error)throw new Error("تعذر تحميل الدعوات: "+error.message);
 const ids=(invites||[]).map(i=>i.id);
 const{data:responses,error:responseError}=ids.length?await db.from("rsvp_responses").select("invitation_id,attendance,guests_count,note").in("invitation_id",ids):{data:[],error:null};
 if(responseError)throw new Error("تعذر تحميل ردود الضيوف: "+responseError.message);
 const rows=responses||[];
 const attending=rows.filter(r=>r.attendance==="attending").length;
 const declining=rows.filter(r=>r.attendance==="not_attending").length;
 const wishes=rows.filter(r=>Boolean(r.note?.trim())).length;
 const totalGuests=rows.filter(r=>r.attendance==="attending").reduce((n,r)=>n+(r.guests_count||1),0);
 return <main dir="rtl" className="min-h-screen bg-[#fbf8f4] text-[#302721]">
 <header className="border-b border-[#eee5dc] bg-white/80"><div className="container-shell flex h-20 items-center justify-between"><Link href="/" className="text-2xl font-bold">نُسق<span className="text-[#a66c72]">.</span></Link><form action="/auth/signout" method="post"><button className="flex items-center gap-2 text-sm text-[#756b63]">تسجيل الخروج <LogOut size={16}/></button></form></div></header>
 <div className="container-shell py-10 sm:py-12"><div className="flex flex-wrap items-center justify-between gap-5"><div><p className="text-sm font-bold text-[#965965]">مساحتك في نُسق</p><h1 className="mt-2 text-3xl font-bold">دعواتك ومناسباتك</h1><p className="mt-2 text-sm text-[#84776e]">{user.email}</p></div><Link href="/dashboard/edit/new?style=rose" className="inline-flex items-center gap-2 rounded-full bg-[#7f3548] px-6 py-4 font-bold text-white"><Plus size={18}/> إنشاء دعوة جديدة</Link></div>
 <section className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
 {[{label:"ردود الحضور",value:attending,sub:"ضيف أكد حضوره",icon:CheckCircle2},{label:"الاعتذارات",value:declining,sub:"ضيف اعتذر",icon:UserRoundX},{label:"رسائل التهنئة",value:wishes,sub:"رسالة من الضيوف",icon:MessageCircle},{label:"إجمالي الحضور",value:totalGuests,sub:"يشمل المرافقين",icon:Users}].map(s=>{const Icon=s.icon;return <article key={s.label} className="rounded-2xl border border-[#eee4dc] bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm font-bold text-[#756b63]">{s.label}</span><span className="grid size-10 place-items-center rounded-xl bg-[#f8efed] text-[#9b626b]"><Icon size={19}/></span></div><strong className="mt-4 block text-3xl tabular-nums">{s.value}</strong><span className="mt-1 block text-xs text-[#a3948e]">{s.sub}</span></article>})}
 </section>
 <div className="mb-5 mt-12 flex items-center gap-2"><Heart className="text-[#a66c72]" size={18}/><h2 className="text-xl font-bold">دعواتك</h2><span className="text-xs text-[#998b82]">({invites?.length||0})</span></div>
 <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{(invites??[]).map(i=>{const rs=rows.filter(r=>r.invitation_id===i.id);const yes=rs.filter(r=>r.attendance==="attending").length;const no=rs.filter(r=>r.attendance==="not_attending").length;const notes=rs.filter(r=>Boolean(r.note?.trim())).length;return <article key={i.id} className="overflow-hidden rounded-2xl border border-[#eee4dc] bg-white shadow-sm"><div className="flex h-32 items-center justify-center bg-[linear-gradient(135deg,#ead6d4,#f5eee6)]"><Heart className="text-[#9b626b]" size={34}/></div><div className="p-5"><span className="text-xs font-bold text-[#965965]">{i.template_style||"Rose"}</span><h3 className="mt-2 text-lg font-bold">{i.title||i.hosts_names||"دعوة بدون عنوان"}</h3><p className="mt-2 flex items-center gap-2 text-xs text-[#756b63]"><CalendarDays size={14}/>{i.event_date||"لم يحدد التاريخ"}</p><p className="mt-3 text-xs text-[#756b63]">{i.is_published?"منشورة":"مسودة"} · {rs.length} رد</p><div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#faf7f4] p-3 text-center"><div><b className="block text-lg">{yes}</b><span className="text-[10px] text-[#8a7b73]">حضور</span></div><div><b className="block text-lg">{no}</b><span className="text-[10px] text-[#8a7b73]">اعتذار</span></div><div><b className="block text-lg">{notes}</b><span className="text-[10px] text-[#8a7b73]">تهنئة</span></div></div><div className="mt-4 flex flex-wrap gap-4"><Link href={"/dashboard/edit/new?id="+i.id} className="inline-flex items-center gap-2 text-sm font-bold text-[#874757]"><Pencil size={14}/> تعديل الدعوة</Link>{i.is_published&&<Link target="_blank" href={"/invite/"+i.slug} className="inline-flex items-center gap-2 text-sm font-bold text-[#874757]">عرض الدعوة <ExternalLink size={14}/></Link>}</div></div></article>})}{!invites?.length&&<div className="rounded-2xl border border-dashed border-[#d8cbb7] p-10 text-center text-[#756b63] md:col-span-2 xl:col-span-3">لم تنشئي أي دعوة بعد. ابدئي بأول دعوة لكِ الآن.</div>}</div>
 </div></main>;
}
