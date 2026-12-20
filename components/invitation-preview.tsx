"use client";

import { useEffect, useState } from "react";
import { CalendarDays, Clock3, MapPin, Music2 } from "lucide-react";
import { getInvitationTheme, type ThemeId } from "@/lib/invitation-themes";

type Props={style:ThemeId;groom:string;bride:string;welcome:string;eventDate:string;eventTime:string;venue:string;cover:string;audio:string};
function FloralCorner({flip=false}:{flip?:boolean}) {
  return <svg aria-hidden="true" viewBox="0 0 100 100" className={"pointer-events-none absolute h-20 w-20 text-rose-gold "+(flip?"bottom-3 left-3 -scale-x-100 -scale-y-100":"right-3 top-3")} fill="none" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round">
    <path d="M5 92C12 55 35 24 91 6M17 72C38 69 52 55 57 34M35 51C28 35 30 22 43 12M53 37C70 39 81 31 88 17"/>
    <path d="M22 65C8 53 8 42 18 34C31 38 33 50 22 65ZM44 48C31 34 35 22 48 17C59 28 56 40 44 48ZM66 27C63 12 72 5 85 7C89 20 80 29 66 27Z" fill="#C5A059" fillOpacity=".09"/>
    <circle cx="18" cy="34" r="2" fill="currentColor"/><circle cx="48" cy="17" r="2" fill="currentColor"/>
  </svg>;
}
function Countdown({date,time}:{date:string;time:string}) {
  const [left,setLeft]=useState<number|null>(null);
  useEffect(()=>{
    if(!date){setLeft(null);return}
    const target=new Date(date+"T"+(time||"00:00")+":00").getTime();
    const tick=()=>setLeft(Math.max(0,target-Date.now()));
    tick();const timer=window.setInterval(tick,1000);return()=>window.clearInterval(timer);
  },[date,time]);
  if(left===null) return <p className="mt-4 text-[10px] text-[#8d777a]">سيظهر العد التنازلي بعد تحديد الموعد</p>;
  if(left===0) return <p className="mt-4 text-xs font-bold text-[#9b6971]">حان موعد فرحتنا ✨</p>;
  const units=[["يوم",Math.floor(left/86400000)],["ساعة",Math.floor(left%86400000/3600000)],["دقيقة",Math.floor(left%3600000/60000)],["ثانية",Math.floor(left%60000/1000)]];
  return <div className="mt-4 grid grid-cols-4 gap-1.5">{units.map(([label,value])=><div key={String(label)} className="rounded-lg bg-white/75 px-1 py-2"><b className="block text-sm tabular-nums text-[#9b6971]">{String(value).padStart(2,"0")}</b><span className="text-[8px] text-[#8d777a]">{label}</span></div>)}</div>;
}
export default function InvitationPreview(p:Props) {
  const t=getInvitationTheme(p.style);
  const [playing,setPlaying]=useState(false);
  return <div className="relative mx-auto w-full max-w-[340px] rounded-[38px] border-[8px] border-[#292525] bg-[#292525] p-1.5 shadow-[0_28px_70px_#35252b45]">
    <div className="absolute left-1/2 top-2 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-[#292525]"/>
    <div className="max-h-[650px] min-h-[570px] overflow-y-auto rounded-[27px] bg-pearl">
      <article className="invitation-paper relative mx-2 my-3 overflow-hidden rounded-[22px] px-5 pb-7 pt-12 text-center" style={{background:t.paper,color:t.ink,borderColor:t.gold}}>
        <FloralCorner/><FloralCorner flip/>
        <p className="text-[9px] tracking-wide text-[#8d777a]">بِسْمِ اللهِ الرَّحْمٰنِ الرَّحِيم</p>
        <div className="rose-glass-card mx-auto mt-5 px-3 py-4">
          <p className="text-[10px] text-[#8d777a]">بكل الحب والسرور</p>
          <h2 className="mt-2 text-2xl leading-relaxed" style={{fontFamily:"var(--font-amiri),Amiri,serif"}}>دعوة لحضور ليلة العمر</h2>
          <p className="mt-2 text-2xl leading-relaxed text-[#9b6971]" style={{fontFamily:"var(--font-amiri),Amiri,serif"}}>{[p.groom,p.bride].filter(Boolean).join(" & ")||"اسم العريس & اسم العروس"}</p>
          <p className="mx-auto mt-3 max-w-[230px] text-[10px] leading-6 text-[#806f71]">{p.welcome}</p>
        </div>
        {p.cover&&<img src={p.cover} alt="غلاف الدعوة" className="mt-4 aspect-[4/3] w-full rounded-xl object-cover"/>}
        <div className="rose-glass-card mt-4 p-3">
          <div className="grid grid-cols-2 gap-2 text-[10px]"><div><CalendarDays size={15} className="mx-auto mb-1 text-rose-gold"/>{p.eventDate||"تاريخ الحفل"}</div><div><Clock3 size={15} className="mx-auto mb-1 text-rose-gold"/>{p.eventTime||"وقت الحفل"}</div></div>
          <p className="mt-3 border-t border-rose-gold/20 pt-3 text-[10px]"><MapPin size={14} className="ml-1 inline text-rose-gold"/>{p.venue||"اسم القاعة"}</p>
          <Countdown date={p.eventDate} time={p.eventTime}/>
        </div>
        {p.audio&&<div className="mt-3 flex items-center justify-center gap-2 text-[9px] text-[#8d777a]"><Music2 size={13} className="text-rose-gold"/>{playing?"الموسيقى جاهزة للمعاينة":"مقطوعة موسيقية مرفقة"}</div>}
        <p className="mt-5 text-[9px] tracking-[.2em] text-rose-gold">NUSQ • WITH LOVE</p>
      </article>
    </div>
  </div>;
}
