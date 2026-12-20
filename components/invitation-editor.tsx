"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { getInvitationTheme, themeList, type ThemeId } from "@/lib/invitation-themes";
import InvitationPreview from "@/components/invitation-preview";
import { CalendarDays, Check, Clock3, Eye, ImagePlus, LayoutTemplate, MapPin, Music2, Palette, Save, Settings2, Sparkles, UploadCloud, Users, X, Smartphone } from "lucide-react";

type Tab = "theme" | "details" | "media" | "rsvp";
const tabs: {id:Tab;label:string;icon:typeof Palette}[] = [
  {id:"theme",label:"القالب",icon:LayoutTemplate},
  {id:"details",label:"التفاصيل",icon:Settings2},
  {id:"media",label:"الموسيقى والصور",icon:ImagePlus},
  {id:"rsvp",label:"الموقع والحضور",icon:Users},
];
const field = "mt-2 w-full rounded-xl border border-[#eadcdd] bg-white px-4 py-3 text-sm text-[#49383b] outline-none transition placeholder:text-[#b7a7a8] focus:border-rose-antique focus:ring-4 focus:ring-rose-antique/15";

export default function InvitationEditor() {
  const router = useRouter();
  const params = useSearchParams();
  const editId = params.get("id");
  const requestedStyle = params.get("style") || params.get("template") || "rose";
  const [style,setStyle] = useState<ThemeId>(requestedStyle === "royal" || requestedStyle === "royal-gold" ? "royal-gold" : requestedStyle === "classic" ? "classic" : "rose");
  const [tab,setTab] = useState<Tab>("details");
  const [mobileView,setMobileView] = useState<"edit"|"preview">("edit");
  const [groom,setGroom] = useState("");
  const [bride,setBride] = useState("");
  const [welcome,setWelcome] = useState("بكل الحب والسرور، يسعدنا دعوتكم لمشاركتنا أجمل لحظاتنا.");
  const [eventDate,setEventDate] = useState("");
  const [eventTime,setEventTime] = useState("");
  const [venue,setVenue] = useState("");
  const [maps,setMaps] = useState("");
  const [cover,setCover] = useState("");
  const [audio,setAudio] = useState("");
  const [rsvpEnabled,setRsvpEnabled] = useState(true);
  const [maxGuests,setMaxGuests] = useState(5);
  const [rsvpQuestion,setRsvpQuestion] = useState("هل ستتمكنون من مشاركتنا فرحتنا؟");
  const [busy,setBusy] = useState(false);
  const [loading,setLoading] = useState(Boolean(editId));
  const [notice,setNotice] = useState("");
  const [shareUrl,setShareUrl] = useState("");
  const audioRef = useRef<HTMLAudioElement>(null);
  const theme = useMemo(()=>getInvitationTheme(style),[style]);
  const names = [groom,bride].filter(Boolean).join(" & ");

  useEffect(()=>{
    if(!editId) return;
    let active=true;
    (async()=>{
      try {
        const db=createClient();
        const {data,error}=await db.from("invitations").select("*").eq("id",editId).single();
        if(error) throw error;
        if(!active) return;
        const saved=data.template_style||data.template||"rose";
        setStyle(saved==="royal"||saved==="classic"?saved:"rose");
        const parts=String(data.hosts_names||data.couple_names||"").split(/\s*&\s*|\s+و\s+/);
        setGroom(parts[0]||""); setBride(parts[1]||"");
        setWelcome(data.custom_message||data.message||"");
        setEventDate(data.event_date?String(data.event_date).slice(0,10):"");
        setEventTime(data.event_time?String(data.event_time).slice(0,5):"");
        setVenue(data.location_name||data.venue_name||"");
        setMaps(data.maps_url||""); setCover(data.cover_image_url||""); setAudio(data.audio_url||"");
        const d=data.design||{}; setRsvpEnabled(d.rsvp_enabled!==false);
        setMaxGuests(Number(d.max_guests||5)); setRsvpQuestion(d.rsvp_question||"هل ستتمكنون من مشاركتنا فرحتنا؟");
      } catch(err) { if(active) setNotice(err instanceof Error?err.message:"تعذر تحميل الدعوة."); }
      finally { if(active) setLoading(false); }
    })();
    return ()=>{active=false};
  },[editId]);

  async function upload(file:File,kind:"image"|"audio") {
    const db=createClient();
    const {data:{user}}=await db.auth.getUser();
    if(!user) throw new Error("سجّلي الدخول أولاً.");
    const bucket=kind==="image"?"invitation-images":"invitation-audio";
    const ext=file.name.split(".").pop()?.toLowerCase()||(kind==="image"?"jpg":"mp3");
    const path=user.id+"/"+(editId||"draft")+"-"+crypto.randomUUID()+"."+ext;
    const {error}=await db.storage.from(bucket).upload(path,file,{upsert:false,contentType:file.type});
    if(error) throw error;
    return db.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  }
  async function onImage(file?:File) {
    if(!file) return;
    try { setNotice("جارٍ رفع صورة الغلاف..."); setCover(await upload(file,"image")); setNotice("تم رفع صورة الغلاف."); }
    catch(err) { setNotice(err instanceof Error?err.message:"تعذر رفع الصورة."); }
  }
  async function onAudio(file?:File) {
    if(!file) return;
    try { setNotice("جارٍ رفع المقطوعة..."); setAudio(await upload(file,"audio")); setNotice("تم رفع المقطوعة الموسيقية."); }
    catch(err) { setNotice(err instanceof Error?err.message:"تعذر رفع الصوت."); }
  }
  async function save(e:FormEvent) {
    e.preventDefault(); setBusy(true); setNotice("");
    try {
      const db=createClient(); const {data:{user}}=await db.auth.getUser();
      if(!user) throw new Error("سجّلي الدخول أولاً.");
      const payload={
        template_style:style,template:style,title:"دعوة لحضور ليلة العمر",
        hosts_names:names,couple_names:{groom,bride},
        event_date:eventDate?new Date(eventDate+"T12:00:00").toISOString():null,
        event_time:eventTime||null,venue_name:venue,venue_address:venue,location_name:venue,
        maps_url:maps||null,message:welcome,custom_message:welcome,
        cover_image_url:cover||null,audio_url:audio||null,
        design:{rsvp_enabled:rsvpEnabled,max_guests:maxGuests,rsvp_question:rsvpQuestion},
        is_published:true,updated_at:new Date().toISOString()
      };
      let slug="";
      if(editId) {
        const {data,error}=await db.from("invitations").update(payload).eq("id",editId).select("slug").single();
        if(error) throw error; slug=data.slug;
      } else {
        slug="nsq-"+crypto.randomUUID().slice(0,8);
        const {error}=await db.from("invitations").insert({...payload,user_id:user.id,slug});
        if(error) throw error;
      }
      const url=window.location.origin+"/invite/"+slug;
      setShareUrl(url); setNotice("تم حفظ الدعوة ونشرها بنجاح."); router.refresh();
    } catch(err) { setNotice(err instanceof Error?err.message:"تعذر حفظ الدعوة."); }
    finally { setBusy(false); }
  }

  const editorPanel=(
    <section className="min-w-0">
      <div className="mb-5">
        <p className="text-[10px] font-extrabold tracking-[.22em] text-rose-gold">NUSQ / INVITATION STUDIO</p>
        <h1 className="mt-1 text-2xl font-bold text-[#49383b]">صمّمي دعوتك</h1>
        <p className="mt-1 text-xs text-[#8d777a]">غيّري التفاصيل وشاهدي النتيجة مباشرة.</p>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {tabs.map(t=>{const Icon=t.icon;return <button key={t.id} type="button" onClick={()=>setTab(t.id)} className={"rounded-2xl border px-2 py-3 text-center transition "+(tab===t.id?"border-rose-antique bg-rose-pale text-[#704b50] shadow-sm":"border-[#eadcdd] bg-white text-[#8d777a] hover:border-rose-antique")}><Icon size={17} className="mx-auto mb-2"/><span className="block text-[10px] font-bold leading-4">{t.label}</span></button>})}
      </div>
      <form id="nusq-editor-form" onSubmit={save} className="rose-glass-card mt-4 p-4 sm:p-6">
        {tab==="theme"&&<div className="space-y-4">
          <SectionTitle icon={<Palette size={18}/>} title="اختاري لوحة الدعوة" desc="يتغير المظهر فوراً مع الاحتفاظ بكل النصوص."/>
          <div className="grid grid-cols-2 gap-3">{themeList.filter(t=>t.id==="rose"||t.id==="royal-gold").map(t=><button type="button" key={t.id} onClick={()=>setStyle(t.id)} className={"rounded-2xl border-2 p-3 text-right "+(style===t.id?"border-rose-gold bg-pearl":"border-white/70 bg-white/70")}><div className="mb-3 h-20 rounded-xl" style={{background:t.background,border:"1px solid "+t.gold}}/><b className="text-sm">{t.name}</b><span className="mt-1 block text-[10px] text-[#8d777a]">{t.description}</span>{style===t.id&&<span className="mt-2 inline-flex items-center gap-1 text-[10px] text-[#8b6a35]"><Check size={13}/> القالب الحالي</span>}</button>)}</div>
          <div className="rounded-xl bg-white/70 p-3 text-xs leading-6 text-[#806b6d]">ألوان روز: وردي ناعم، وردي معتّق، ذهبي، ولؤلؤي. قالب رويال يستخدم درجات العاجي والذهبي.</div>
        </div>}
        {tab==="details"&&<div className="space-y-4">
          <SectionTitle icon={<Settings2 size={18}/>} title="تفاصيل المناسبة" desc="تظهر التغييرات في المعاينة دون الحاجة إلى حفظ."/>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="اسم العريس" value={groom} onChange={setGroom} placeholder="اسم العريس"/><Field label="اسم العروس" value={bride} onChange={setBride} placeholder="اسم العروس"/></div>
          <label className="block text-xs font-bold">عبارة الترحيب<textarea className={field+" min-h-24 resize-y"} value={welcome} onChange={e=>setWelcome(e.target.value)}/></label>
          <div className="grid gap-3 sm:grid-cols-2"><Field label="تاريخ الحفل" type="date" value={eventDate} onChange={setEventDate}/><Field label="الوقت" type="time" value={eventTime} onChange={setEventTime}/></div>
          <Field label="اسم القاعة" value={venue} onChange={setVenue} placeholder="اسم القاعة أو موقع الحفل"/>
        </div>}
        {tab==="media"&&<div className="space-y-4">
          <SectionTitle icon={<ImagePlus size={18}/>} title="الموسيقى والصور" desc="اختاري صورة الغلاف ومقطوعة هادئة من جهازك."/>
          <div className="rounded-2xl border border-dashed border-rose-antique/50 bg-white/65 p-4">
            <p className="mb-3 text-xs font-bold">صورة الغلاف</p>
            {cover&&<img src={cover} alt="صورة الغلاف" className="mb-3 h-36 w-full rounded-xl object-cover"/>}
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-pale px-4 py-3 text-xs font-bold text-[#704b50]"><UploadCloud size={16}/> {cover?"تغيير الصورة":"رفع صورة الغلاف"}<input type="file" accept="image/*" className="hidden" onChange={e=>{void onImage(e.target.files?.[0]);e.target.value=""}}/></label>
          </div>
          <div className="rounded-2xl border border-dashed border-rose-antique/50 bg-white/65 p-4">
            <p className="mb-2 text-xs font-bold">مقطوعة موسيقية هادئة</p><p className="mb-3 text-[10px] text-[#8d777a]">ارفعي ملفاً صوتياً تملكين حق استخدامه.</p>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-pale px-4 py-3 text-xs font-bold text-[#704b50]"><UploadCloud size={16}/> {audio?"تغيير المقطوعة":"اختيار ملف موسيقي"}<input type="file" accept="audio/*" className="hidden" onChange={e=>{void onAudio(e.target.files?.[0]);e.target.value=""}}/></label>
            {audio&&<div className="mt-3 flex items-center gap-2"><audio ref={audioRef} src={audio} preload="none" className="min-w-0 flex-1" onEnded={()=>{}}/><button type="button" onClick={()=>{const a=audioRef.current;if(!a)return;if(a.paused)void a.play();else a.pause()}} className="grid size-10 shrink-0 place-items-center rounded-full bg-rose-pale text-[#704b50]" aria-label="تشغيل أو إيقاف الموسيقى"><Music2 size={17}/></button></div>}
          </div>
        </div>}
        {tab==="rsvp"&&<div className="space-y-4">
          <SectionTitle icon={<MapPin size={18}/>} title="الموقع وتأكيد الحضور" desc="أضيفي رابط الوصول وحددي استقبال الردود."/>
          <Field label="رابط خرائط Google" type="url" value={maps} onChange={setMaps} placeholder="https://maps.google.com/..."/>
          <div className="flex items-center justify-between rounded-xl bg-white/70 p-4"><div><b className="block text-xs">تفعيل تأكيد الحضور RSVP</b><span className="mt-1 block text-[10px] text-[#8d777a]">إظهار نموذج الرد في الدعوة المنشورة</span></div><button type="button" role="switch" aria-checked={rsvpEnabled} onClick={()=>setRsvpEnabled(v=>!v)} className={"relative h-7 w-12 rounded-full transition "+(rsvpEnabled?"bg-rose-antique":"bg-[#cfc5c4]")}><span className={"absolute top-1 size-5 rounded-full bg-white shadow transition "+(rsvpEnabled?"right-1":"left-1")}/></button></div>
          <Field label="الحد الأقصى للمرافقين" type="number" value={String(maxGuests)} onChange={v=>setMaxGuests(Math.max(1,Math.min(20,Number(v)||1)))}/>
          <label className="block text-xs font-bold">عبارة طلب الرد<textarea className={field+" min-h-20"} value={rsvpQuestion} onChange={e=>setRsvpQuestion(e.target.value)}/></label>
        </div>}
        {notice&&<p role="status" className="mt-4 rounded-xl bg-white/80 p-3 text-xs leading-6 text-[#80535b]">{notice}</p>}
        {shareUrl&&<div className="mt-3 rounded-xl border border-rose-gold/40 bg-pearl p-3"><p className="text-xs font-bold text-[#704b50]">رابط دعوتك المنشورة</p><div className="mt-2 flex gap-2"><input readOnly value={shareUrl} className="min-w-0 flex-1 rounded-lg border border-rose-pale bg-white px-2 text-xs" onFocus={e=>e.currentTarget.select()}/><button type="button" onClick={()=>void navigator.clipboard.writeText(shareUrl)} className="rounded-lg bg-rose-pale px-3 text-xs font-bold text-[#704b50]">نسخ</button><a href={shareUrl} target="_blank" rel="noreferrer" className="inline-flex items-center rounded-lg bg-[#80535b] px-3 text-xs font-bold text-white">اختبار تجربة الضيف</a></div></div>}
        <div className="mt-6 flex items-center justify-between border-t border-rose-gold/20 pt-4"><button type="button" disabled={tab==="theme"} onClick={()=>setTab(tabs[Math.max(0,tabs.findIndex(t=>t.id===tab)-1)].id)} className="text-xs font-bold text-[#8d777a] disabled:opacity-30">السابق</button><button type="button" disabled={tab==="rsvp"} onClick={()=>setTab(tabs[Math.min(tabs.length-1,tabs.findIndex(t=>t.id===tab)+1)].id)} className="rounded-full bg-rose-pale px-5 py-2.5 text-xs font-bold text-[#704b50] disabled:opacity-30">التالي</button></div>
      </form>
    </section>
  );

  const previewPanel=(
    <section className="flex min-h-[calc(100vh-100px)] flex-col items-center justify-center rounded-[30px] bg-[radial-gradient(ellipse_at_center,#F7E7E8_0%,#FDF8F8_65%,#f1e9e7_100%)] p-4 lg:sticky lg:top-24 lg:min-h-[calc(100vh-120px)]">
      <div className="mb-4 flex w-full max-w-[430px] items-center justify-between"><div><p className="text-[10px] font-extrabold tracking-[.2em] text-rose-gold">LIVE PREVIEW</p><p className="mt-1 text-sm font-bold text-[#704b50]">معاينة مباشرة</p></div><span className="rounded-full bg-white/75 px-3 py-2 text-[10px] text-[#8d777a]"><Smartphone size={13} className="ml-1 inline"/> إطار الهاتف</span></div>
      <InvitationPreview style={style} groom={groom} bride={bride} welcome={welcome} eventDate={eventDate} eventTime={eventTime} venue={venue} cover={cover} audio={audio}/>
      <p className="mt-4 text-center text-[10px] text-[#8d777a]">تتحدث المعاينة فورياً أثناء الكتابة.</p>
    </section>
  );

  return <main dir="rtl" className="min-h-screen bg-pearl text-[#49383b]">
    <header className="sticky top-0 z-40 flex h-[68px] items-center justify-between border-b border-rose-antique/20 bg-pearl/90 px-4 backdrop-blur-xl lg:px-8">
      <div className="flex items-center gap-3"><Link href="/" className="text-2xl font-extrabold text-[#704b50]">نُسق<span className="text-rose-gold">.</span></Link><span className="hidden text-xs text-[#8d777a] sm:block">استوديو تصميم الدعوات</span></div>
      <div className="flex items-center gap-2"><Link href="/dashboard" className="hidden rounded-full px-4 py-2 text-xs font-bold text-[#8d777a] sm:block">لوحة التحكم</Link><button form="nusq-editor-form" disabled={busy||loading} className="inline-flex items-center gap-2 rounded-full bg-[#80535b] px-4 py-2.5 text-xs font-bold text-white shadow-lg disabled:opacity-50"><Save size={15}/>{busy?"جارٍ الحفظ...":"حفظ ونشر الدعوة"}</button></div>
    </header>
    <div className="mx-auto grid max-w-[1600px] gap-5 p-3 pb-24 sm:p-5 lg:grid-cols-[45fr_55fr] lg:gap-6 lg:p-6">
      <div className={(mobileView==="edit"?"block":"hidden")+" lg:block"}>{editorPanel}</div>
      <div className={(mobileView==="preview"?"block":"hidden")+" lg:block"}>{previewPanel}</div>
    </div>
    <button type="button" onClick={()=>setMobileView(v=>v==="edit"?"preview":"edit")} className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#80535b] px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_35px_#80535b55] lg:hidden">{mobileView==="edit"?<><Eye size={17}/> معاينة الدعوة</>:<><Settings2 size={17}/> تعديل البيانات</>}</button>
    {loading&&<div className="fixed inset-0 z-[60] grid place-items-center bg-pearl/75 text-sm font-bold text-[#80535b] backdrop-blur-sm">جارٍ تحميل دعوتك...</div>}
  </main>;
}

function Field({label,value,onChange,type="text",placeholder=""}:{label:string;value:string;onChange:(v:string)=>void;type?:string;placeholder?:string}) {
  return <label className="block text-xs font-bold">{label}<input type={type} className={field} value={value} onChange={e=>onChange(e.target.value)} placeholder={placeholder}/></label>;
}
function SectionTitle({icon,title,desc}:{icon:React.ReactNode;title:string;desc:string}) {
  return <div className="flex items-start gap-3"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-rose-pale text-[#9b6971]">{icon}</span><div><h2 className="text-base font-bold">{title}</h2><p className="mt-1 text-[11px] leading-5 text-[#8d777a]">{desc}</p></div></div>;
}
