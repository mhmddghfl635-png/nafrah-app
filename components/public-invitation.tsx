"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarDays, CheckCircle2, Clock3, Heart, MapPin, Music, VolumeX, Users, Sparkles, CalendarPlus } from "lucide-react";

type Invite = {
  id:string; slug:string; template_style:string|null; title:string|null;
  hosts_names:string|null; event_date:string|null; event_time:string|null;
  location_name:string|null; maps_url:string|null; custom_message:string|null;
  cover_image_url:string|null; audio_url:string|null; design:Record<string,unknown>|null;
};
type Palette={bg:string;accent:string;ink:string;paper:string;gold:string;muted:string;seal:string};
const palettes:Record<string,Palette>={
  rose:{bg:"#F7E7E8",accent:"#D89A9E",ink:"#49383B",paper:"#FDF8F8",gold:"#C5A059",muted:"#8D777A",seal:"#B78B43"},
  royal:{bg:"#F3EBDD",accent:"#A9874D",ink:"#51452F",paper:"#FFFCF5",gold:"#C5A059",muted:"#8B806D",seal:"#A9874D"},
  "royal-gold":{bg:"#F3EBDD",accent:"#A9874D",ink:"#51452F",paper:"#FFFCF5",gold:"#C5A059",muted:"#8B806D",seal:"#A9874D"},
  classic:{bg:"#F1EEE7",accent:"#8E806E",ink:"#49443D",paper:"#FFFEFA",gold:"#B7A27A",muted:"#82796E",seal:"#A9874D"},
  sage:{bg:"#E5EADD",accent:"#748A70",ink:"#40513E",paper:"#FFFDF6",gold:"#B6A77A",muted:"#7E8977",seal:"#A9874D"},
  lavender:{bg:"#EEE8F3",accent:"#9981A8",ink:"#55465F",paper:"#FFFAFF",gold:"#C3A9C8",muted:"#87778D",seal:"#A9874D"},
  midnight:{bg:"#292522",accent:"#C6A76D",ink:"#F8F0DF",paper:"#332D29",gold:"#D6BD83",muted:"#C5B89E",seal:"#B78B43"}
};
function initials(names:string|null){
  const parts=(names||"نُسق").split(/\s*&\s*|\s+و\s+/).map(x=>x.trim()).filter(Boolean);
  return parts.slice(0,2).map(x=>x[0]).join("")||"♡";
}
function formatDate(date:string|null){
  if(!date)return "سيتم الإعلان عن الموعد قريبًا";
  const d=new Date(date.length===10?date+"T12:00:00":date);
  return Number.isNaN(d.getTime())?"":new Intl.DateTimeFormat("ar-SA",{weekday:"long",year:"numeric",month:"long",day:"numeric"}).format(d);
}
function calendarUrl(i:Invite){
  if(!i.event_date)return "#";
  const date=i.event_date.length===10?i.event_date:i.event_date.slice(0,10);
  const start=new Date(date+"T"+(i.event_time||"19:00").slice(0,5)+":00");
  if(Number.isNaN(start.getTime()))return "#";
  const end=new Date(start.getTime()+3*60*60*1000);
  const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
  const url=new URL("https://calendar.google.com/calendar/render");
  url.searchParams.set("action","TEMPLATE");url.searchParams.set("text",i.title||"دعوة لحضور مناسبة");
  url.searchParams.set("dates",stamp(start)+"/"+stamp(end));
  url.searchParams.set("details",i.custom_message||"يسعدنا حضوركم ومشاركتنا فرحتنا");
  url.searchParams.set("location",i.location_name||"");
  return url.toString();
}
function FloralCorner({flip=false,gold}:{flip?:boolean;gold:string}){
  return <svg aria-hidden="true" viewBox="0 0 110 110" className={"pointer-events-none absolute h-24 w-24 "+(flip?"bottom-3 left-3 -scale-x-100 -scale-y-100":"right-3 top-3")} fill="none" stroke={gold} strokeWidth="1.25" strokeLinecap="round">
    <path d="M5 103C15 61 47 24 103 5M20 80C42 76 60 60 66 38M48 54C36 36 38 21 53 12M64 39C82 42 94 32 100 17"/>
    <path d="M25 73C9 61 10 48 22 39C36 44 37 59 25 73ZM51 51C37 36 42 24 56 18C68 30 64 43 51 51ZM76 31C72 15 82 8 96 10C100 24 90 33 76 31Z" fill={gold} fillOpacity=".10"/>
    <circle cx="22" cy="39" r="2" fill={gold}/><circle cx="56" cy="18" r="2" fill={gold}/>
  </svg>;
}
function WaxSeal({text,gold}:{text:string;gold:string}){
  return <svg viewBox="0 0 120 120" className="h-[92px] w-[92px] drop-shadow-[0_12px_12px_#543b2c55]" role="img" aria-label="ختم شمعي ذهبي">
    <defs>
      <radialGradient id="nusq-wax" cx="32%" cy="25%" r="78%"><stop offset="0%" stopColor="#F7E6B7"/><stop offset="42%" stopColor={gold}/><stop offset="78%" stopColor="#98703A"/><stop offset="100%" stopColor="#684824"/></radialGradient>
      <linearGradient id="nusq-wax-edge" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#FFF0C8"/><stop offset=".48" stopColor="#B88A45"/><stop offset="1" stopColor="#684824"/></linearGradient>
    </defs>
    <path d="M60 5 70 11 82 8 89 19 102 22 104 36 115 45 110 59 115 72 105 83 103 97 89 101 81 113 67 109 55 116 44 107 30 108 25 95 12 89 15 75 5 64 11 51 6 38 18 28 21 15 36 13 46 4Z" fill="url(#nusq-wax-edge)" stroke="#F8E8BF" strokeWidth="2"/>
    <circle cx="60" cy="60" r="43" fill="url(#nusq-wax)" stroke="#F6E3B1" strokeWidth="2.5"/>
    <circle cx="60" cy="60" r="35" fill="none" stroke="#FFF0C9" strokeOpacity=".68" strokeWidth="1.2"/>
    <text x="60" y="72" textAnchor="middle" fontFamily="Amiri,serif" fontSize={text.length>1?"32":"42"} fontWeight="700" fill="#FFF7DF" stroke="#79552C" strokeOpacity=".35" strokeWidth=".8">{text}</text>
  </svg>;
}
function Reveal({children}:{children:React.ReactNode}){
  const reduce=useReducedMotion();
  return <motion.section initial={reduce?false:{opacity:0,y:26}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:.7,ease:[.22,1,.36,1]}} className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">{children}</motion.section>;
}
export default function PublicInvitation({invite:i}:{invite:Invite}){
  const theme=palettes[i.template_style||"rose"]||palettes.rose;
  const audioRef=useRef<HTMLAudioElement>(null);
  const [opened,setOpened]=useState(false),[showContent,setShowContent]=useState(false),[musicOn,setMusicOn]=useState(false);
  const [guest,setGuest]=useState(""),[count,setCount]=useState("1"),[attendance,setAttendance]=useState("attending"),[note,setNote]=useState("");
  const [busy,setBusy]=useState(false),[status,setStatus]=useState("");
  const [remaining,setRemaining]=useState({days:0,hours:0,minutes:0,seconds:0,done:false});
  const maxGuests=Math.max(1,Math.min(20,Number(i.design?.max_guests)||5));
  const rsvpEnabled=i.design?.rsvp_enabled!==false;
  const gallery=Array.isArray(i.design?.gallery)?i.design.gallery.filter((x):x is string=>typeof x==="string"):[];
  useEffect(()=>{
    if(!i.event_date)return;
    const tick=()=>{
      const date=i.event_date!.length===10?i.event_date!:i.event_date!.slice(0,10);
      const target=new Date(date+"T"+(i.event_time||"00:00").slice(0,5)+":00").getTime();
      const diff=target-Date.now();
      if(diff<=0){setRemaining({days:0,hours:0,minutes:0,seconds:0,done:true});return}
      setRemaining({days:Math.floor(diff/86400000),hours:Math.floor(diff%86400000/3600000),minutes:Math.floor(diff%3600000/60000),seconds:Math.floor(diff%60000/1000),done:false});
    };
    tick();const timer=window.setInterval(tick,1000);return()=>window.clearInterval(timer);
  },[i.event_date,i.event_time]);
  async function openEnvelope(){
    if(opened)return;
    setOpened(true);
    window.setTimeout(()=>setShowContent(true),950);
    if(i.audio_url&&audioRef.current){
      try{audioRef.current.currentTime=0;await audioRef.current.play();setMusicOn(true)}
      catch{setMusicOn(false)}
    }
  }
  async function toggleMusic(){
    const a=audioRef.current;if(!a)return;
    if(a.paused){try{await a.play();setMusicOn(true)}catch{setMusicOn(false)}}
    else{a.pause();setMusicOn(false)}
  }
  async function submit(e:FormEvent){
    e.preventDefault();setBusy(true);setStatus("");
    try{
      const res=await fetch("/api/rsvp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug:i.slug,guest_name:guest,attendance,guest_count:Number(count),note})});
      const data=await res.json();if(!res.ok)throw new Error(data.error||"تعذر إرسال الرد.");
      setStatus("وصل ردك بنجاح، شكرًا لمشاركتنا فرحتنا.");setGuest("");setNote("");setCount("1");
    }catch(err){setStatus(err instanceof Error?err.message:"حدث خطأ، حاولي مجددًا.");}
    finally{setBusy(false);}
  }
  const card="rose-glass-card p-6 sm:p-9";
  const initialsText=initials(i.hosts_names);
  return <main dir="rtl" className="min-h-screen overflow-hidden" style={{background:theme.bg,color:theme.ink}}>
    <audio ref={audioRef} src={i.audio_url||undefined} loop preload="none" onPause={()=>setMusicOn(false)} onPlay={()=>setMusicOn(true)}/>
    <AnimatePresence>
      {!showContent&&<motion.div key="envelope" className="fixed inset-0 z-[80] flex min-h-[100svh] items-center justify-center overflow-hidden px-5" style={{background:"radial-gradient(ellipse at center,"+theme.paper+" 0%,"+theme.bg+" 72%)"}} initial={{opacity:1}} exit={{opacity:0,transition:{duration:.55}}}>
        <div className="absolute inset-0 opacity-45" style={{backgroundImage:"radial-gradient("+theme.gold+"55 1px,transparent 1px)",backgroundSize:"28px 28px"}}/>
        <div className="relative w-full max-w-[440px] text-center">
          <p className="mb-8 text-xs tracking-[.32em]" style={{color:theme.muted}}>بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيم</p>
          <motion.button type="button" onClick={openEnvelope} aria-label="اضغط لفتح الدعوة" className="relative mx-auto block w-full max-w-[370px] focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-4" style={{perspective:1400}}>
            <motion.div className="relative aspect-[1.48] overflow-visible rounded-2xl shadow-[0_32px_70px_#4b343344]" animate={{y:[0,-5,0]}} transition={{duration:4,repeat:Infinity,ease:"easeInOut"}}>
              <div className="absolute inset-0 rounded-2xl border border-white/80" style={{background:"linear-gradient(145deg,"+theme.paper+","+theme.bg+")"}}/>
              <motion.div className="absolute inset-x-8 top-3 z-[5] h-[88%] rounded-t-lg border border-white/90 bg-[#fffdfb] shadow-lg" animate={opened?{y:-68,opacity:1}:{y:28,opacity:0}} transition={{duration:.8,ease:[.22,1,.36,1]}}/>\n              <div className="absolute inset-x-0 bottom-0 z-10 h-[72%] rounded-b-2xl" style={{background:"linear-gradient(145deg,"+theme.accent+"30,"+theme.gold+"35)",clipPath:"polygon(0 0,50% 65%,100% 0,100% 100%,0 100%)"}}/>
              <motion.div className="absolute inset-x-0 top-0 z-20 h-[72%] origin-top" style={{background:"linear-gradient(155deg,"+theme.paper+","+theme.gold+"66)",clipPath:"polygon(0 0,100% 0,50% 100%)",backfaceVisibility:"hidden",transformStyle:"preserve-3d"}} animate={opened?{rotateX:-180}:{rotateX:0}} transition={{duration:.95,ease:[.22,1,.36,1]}}/>
              <motion.div className="absolute inset-0 z-30 flex items-center justify-center" whileHover={{scale:1.025}} whileTap={{scale:.97}}>
                <WaxSeal text={initialsText} gold={theme.seal}/>
              </motion.div>
              <div className="absolute inset-0 z-40 rounded-2xl border border-white/60"/>
            </motion.div>
          </motion.button>
          <motion.p className="mt-8 text-lg" style={{fontFamily:"Amiri,serif",color:theme.ink}} animate={{opacity:[.65,1,.65]}} transition={{duration:2.2,repeat:Infinity}}>اضغط لفتح الدعوة</motion.p>
          <p className="mt-2 text-xs" style={{color:theme.muted}}>دعوة خاصة من {i.hosts_names||"أصحاب المناسبة"}</p>
        </div>
      </motion.div>}
    </AnimatePresence>
    <AnimatePresence>
      {showContent&&<motion.div key="invitation-content" initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.65}} className="relative">
        <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5"><span className="text-2xl font-extrabold">نُسق<span style={{color:theme.gold}}>.</span></span><span className="rounded-full border border-white/70 bg-white/35 px-4 py-2 text-[11px] backdrop-blur">دعوة خاصة لكم</span></header>
        <Reveal><motion.article initial={{y:70,opacity:0,scale:.97}} animate={{y:0,opacity:1,scale:1}} transition={{duration:1,ease:[.22,1,.36,1],delay:.12}} className="invitation-paper relative overflow-hidden rounded-[34px] px-5 py-12 text-center sm:rounded-[46px] sm:px-12 sm:py-16" style={{background:theme.paper,borderColor:theme.gold,color:theme.ink}}>
          <FloralCorner gold={theme.gold}/><FloralCorner gold={theme.gold} flip/>
          <div className="pointer-events-none absolute inset-3 rounded-[27px] border" style={{borderColor:theme.gold+"88"}}/>
          <Sparkles className="mx-auto mb-5" size={27} style={{color:theme.gold}}/>
          <p className="text-xs tracking-[.25em]" style={{color:theme.muted}}>بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيم</p>
          {i.cover_image_url&&<img src={i.cover_image_url} alt="صورة غلاف الدعوة" className="mx-auto mt-8 max-h-[440px] w-full max-w-xl rounded-[24px] object-cover shadow-lg"/>}
          <p className="mt-8 text-base" style={{color:theme.muted}}>بكل الحب والسرور</p>
          <h1 className="mx-auto mt-3 max-w-3xl text-4xl leading-[1.6] sm:text-6xl" style={{fontFamily:"var(--font-amiri),Amiri,serif"}}>{i.title||"دعوة لحضور ليلة العمر"}</h1>
          <div className="mx-auto my-7 h-px w-24" style={{background:theme.gold}}/>
          <p className="text-3xl sm:text-5xl" style={{fontFamily:"var(--font-amiri),Amiri,serif",color:theme.accent}}>{i.hosts_names||"أصحاب المناسبة"}</p>
          <p className="mx-auto mt-7 max-w-xl text-sm leading-8" style={{color:theme.muted}}>{i.custom_message||"يسعدنا دعوتكم لمشاركتنا أجمل لحظاتنا، فبحضوركم تكتمل فرحتنا."}</p>
          <p className="mt-8 text-sm" style={{color:theme.accent}}>نتشرف بحضوركم ومشاركتكم فرحتنا</p>
        </motion.article></Reveal>
        {i.event_date&&<Reveal><div className={card+" text-center"}><Sparkles className="mx-auto mb-3" style={{color:theme.gold}}/><h2 className="text-3xl" style={{fontFamily:"var(--font-amiri),Amiri,serif"}}>لم يبقَ على لقائنا</h2>{remaining.done?<p className="mt-6 text-xl">حان موعد فرحتنا ✨</p>:<div className="mt-7 grid grid-cols-4 gap-2 sm:gap-4">{[{v:remaining.days,l:"يوم"},{v:remaining.hours,l:"ساعة"},{v:remaining.minutes,l:"دقيقة"},{v:remaining.seconds,l:"ثانية"}].map(x=><div key={x.l} className="rounded-2xl border border-white bg-white/65 px-1 py-4 sm:py-5"><strong className="block text-2xl tabular-nums sm:text-4xl" style={{color:theme.accent}}>{String(x.v).padStart(2,"0")}</strong><span className="mt-2 block text-[10px] sm:text-xs" style={{color:theme.muted}}>{x.l}</span></div>)}</div>}</div></Reveal>}
        {gallery.length>0&&<Reveal><div className={card}><h2 className="mb-6 text-center text-3xl" style={{fontFamily:"var(--font-amiri),Amiri,serif"}}>من أجمل الذكريات</h2><div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{gallery.map((src,n)=><motion.img whileHover={{scale:1.025}} key={src} src={src} alt={"صورة من المناسبة "+(n+1)} className="aspect-square w-full rounded-2xl object-cover shadow-sm"/>)}</div></div></Reveal>}
        <Reveal><div className={card+" text-center"}><CalendarDays className="mx-auto mb-4" style={{color:theme.gold}}/><h2 className="text-3xl" style={{fontFamily:"var(--font-amiri),Amiri,serif"}}>موعد ومكان اللقاء</h2><p className="mt-5 text-sm">{formatDate(i.event_date)}</p>{i.event_time&&<p className="mt-3 text-sm"><Clock3 className="ml-2 inline" size={16}/>{i.event_time.slice(0,5)}</p>}<p className="mt-3 text-sm"><MapPin className="ml-2 inline" size={16}/>{i.location_name||"موقع الحفل"}</p><div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">{i.maps_url&&<a href={i.maps_url} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg" style={{background:theme.accent}}><MapPin size={17}/> عرض الموقع على الخريطة</a>}<a href={calendarUrl(i)} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center gap-2 rounded-full border px-6 py-3 text-sm font-bold" style={{borderColor:theme.gold,color:theme.ink}}><CalendarPlus size={17}/> إضافة إلى التقويم</a></div></div></Reveal>
        {rsvpEnabled&&<Reveal><div className={card+" mx-auto max-w-2xl bg-white/85"}><div className="text-center"><Users className="mx-auto mb-3" style={{color:theme.gold}}/><h2 className="text-3xl" style={{fontFamily:"var(--font-amiri),Amiri,serif"}}>تأكيد الحضور</h2><p className="mt-2 text-sm" style={{color:theme.muted}}>{typeof i.design?.rsvp_question==="string"?i.design.rsvp_question:"يسعدنا معرفة ردكم لنستعد لاستقبالكم بكل حب."}</p></div><form onSubmit={submit} className="mt-8 space-y-5"><label className="block text-sm font-bold">الاسم الكامل<input required maxLength={120} value={guest} onChange={e=>setGuest(e.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-base outline-none focus:border-rose-antique" placeholder="اكتب اسمك"/></label><fieldset><legend className="mb-3 text-sm font-bold">تأكيد الحضور</legend><div className="grid grid-cols-2 gap-2">{[{v:"attending",l:"سأحضر"},{v:"not_attending",l:"أعتذر عن الحضور"}].map(x=><button type="button" key={x.v} onClick={()=>setAttendance(x.v)} className="rounded-xl border px-3 py-3 text-sm font-bold" style={{borderColor:attendance===x.v?theme.accent:"#e7e1d8",background:attendance===x.v?theme.bg:"white"}}>{x.l}</button>)}</div></fieldset><label className="block text-sm font-bold">عدد الحضور (بما فيهم صاحب الرد)<select value={count} onChange={e=>setCount(e.target.value)} className="mt-2 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-base">{Array.from({length:maxGuests},(_,n)=><option key={n+1} value={n+1}>{n+1}</option>)}</select></label><label className="block text-sm font-bold">رسالة تهنئة<textarea maxLength={1000} value={note} onChange={e=>setNote(e.target.value)} className="mt-2 min-h-24 w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-base outline-none focus:border-rose-antique" placeholder="اكتب تهنئتك الجميلة (اختياري)"/></label><button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-bold text-white disabled:opacity-50" style={{background:theme.accent}}>{busy?"جارٍ إرسال الرد...":"إرسال الرد"} <CheckCircle2 size={18}/></button>{status&&<p role="status" className="rounded-xl bg-stone-100 p-3 text-center text-sm">{status}</p>}</form></div></Reveal>}
        <footer className="pb-12 text-center text-xs" style={{color:theme.muted}}><Heart className="mx-auto mb-2" size={17}/> صُنعت هذه الدعوة بكل حب عبر نُسق</footer>
      </motion.div>}
    </AnimatePresence>
    {i.audio_url&&<button type="button" onClick={toggleMusic} aria-label={musicOn?"كتم الموسيقى":"تشغيل الموسيقى"} className="fixed bottom-5 left-5 z-[90] grid size-14 place-items-center rounded-full border border-white/70 text-white shadow-xl backdrop-blur" style={{background:theme.accent}}>{musicOn?<VolumeX size={21}/>:<Music size={21}/>}</button>}
  </main>;
}
