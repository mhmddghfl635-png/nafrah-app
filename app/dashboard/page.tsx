"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarDays, CheckCircle2, Download, ExternalLink, Heart, LogOut, MessageCircle, Pencil, Plus, UserRoundX, Users } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Invitation = {
  id: string;
  slug: string;
  title: string | null;
  hosts_names: string | null;
  template_style: string | null;
  event_date: string | null;
  is_published: boolean;
  created_at: string;
};
type RSVP = {
  id: string;
  invitation_id: string;
  guest_name: string;
  attendance: "attending" | "not_attending" | "maybe";
  guests_count: number;
  note: string | null;
  created_at: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [responses, setResponses] = useState<RSVP[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [exportError, setExportError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const db = createClient();
        const { data: { user }, error: authError } = await db.auth.getUser();
        if (authError) throw authError;
        if (!user) { router.replace("/login"); return; }

        const { data: inviteRows, error: inviteError } = await db
          .from("invitations")
          .select("id,slug,title,hosts_names,template_style,event_date,is_published,created_at")
          .eq("user_id", user.id)
          .eq("is_published", true)
          .order("created_at", { ascending: false });
        if (inviteError) throw inviteError;

        const published = (inviteRows ?? []) as Invitation[];
        const ids = published.map((item) => item.id);
        let rsvpRows: RSVP[] = [];
        if (ids.length) {
          const { data, error: rsvpError } = await db
            .from("rsvps")
            .select("id,invitation_id,guest_name,attendance,guests_count,note,created_at")
            .in("invitation_id", ids)
            .order("created_at", { ascending: false });
          if (rsvpError) throw rsvpError;
          rsvpRows = (data ?? []) as RSVP[];
        }
        if (active) {
          setInvitations(published);
          setResponses(rsvpRows);
        }
      } catch (cause) {
        if (active) setError(cause instanceof Error ? cause.message : "تعذر تحميل لوحة التحكم.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, [router]);

  const stats = useMemo(() => ({
    attending: responses.filter((r) => r.attendance === "attending").length,
    declining: responses.filter((r) => r.attendance === "not_attending").length,
    wishes: responses.filter((r) => Boolean(r.note?.trim())).length,
    guests: responses.filter((r) => r.attendance === "attending").reduce((sum, r) => sum + (r.guests_count || 1), 0),
  }), [responses]);

  function csvCell(value: string | number) {
    let safe = String(value ?? "");
    if (/^[=+\\-@\\t\\r]/.test(safe)) safe = "'" + safe;
    return '"' + safe.replace(/"/g, '""') + '"';
  }

  function safeFilePart(value: string) {
    return value
      .replace(/[\\\\/:*?"<>|]/g, "-")
      .replace(/[\\r\\n]+/g, " ")
      .replace(/\\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "دعوة";
  }

  async function exportAttendance(invitation: Invitation) {
    setExportingId(invitation.id);
    setExportError("");
    try {
      const db = createClient();
      const { data, error: rsvpError } = await db
        .from("rsvps")
        .select("guest_name,attendance,guests_count,note,created_at")
        .eq("invitation_id", invitation.id)
        .order("created_at", { ascending: true });
      if (rsvpError) throw rsvpError;

      const headers = ["اسم الضيف", "حالة الحضور", "عدد المرافقين", "رسالة التهنئة", "تاريخ ووقت الرد"];
      const rows = (data ?? []).map((rsvp) => [
        rsvp.guest_name ?? "",
        rsvp.attendance === "attending" ? "حاضر" : rsvp.attendance === "not_attending" ? "معتذر" : "بانتظار الرد",
        rsvp.guests_count ?? 1,
        rsvp.note ?? "",
        rsvp.created_at ? new Date(rsvp.created_at).toLocaleString("ar-SA") : "",
      ]);
      const csv = "\\uFEFF" + [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\\r\\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      const name = safeFilePart(invitation.hosts_names || invitation.title || invitation.slug);
      anchor.href = url;
      anchor.download = "قائمة-حضور-" + name + ".csv";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (cause) {
      setExportError(cause instanceof Error ? cause.message : "تعذر تصدير قائمة الحضور.");
    } finally {
      setExportingId(null);
    }
  }

  async function signOut() {
    const db = createClient();
    await db.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  return (
    <main dir="rtl" className="min-h-screen bg-[#fbf8f4] text-[#302721]">
      <header className="border-b border-[#eee5dc] bg-white/80">
        <div className="container-shell flex h-20 items-center justify-between">
          <Link href="/" className="text-2xl font-bold">نُسق<span className="text-[#a66c72]">.</span></Link>
          <button onClick={signOut} className="flex items-center gap-2 text-sm text-[#756b63]">تسجيل الخروج <LogOut size={16}/></button>
        </div>
      </header>
      <div className="container-shell py-10 sm:py-12">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div><p className="text-sm font-bold text-[#965965]">مساحتك في نُسق</p><h1 className="mt-2 text-3xl font-bold">دعواتك المنشورة</h1><p className="mt-2 text-sm text-[#84776e]">تابعي تأكيدات الحضور والاعتذارات ورسائل ضيوفك.</p></div>
          <Link href="/dashboard/edit/new?style=rose" className="inline-flex items-center gap-2 rounded-full bg-[#7f3548] px-6 py-4 font-bold text-white"><Plus size={18}/> إنشاء دعوة جديدة</Link>
        </div>
        <section className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[{label:"تأكيدات الحضور",value:stats.attending,sub:"رد حضور",icon:CheckCircle2},{label:"الاعتذارات",value:stats.declining,sub:"رد اعتذار",icon:UserRoundX},{label:"رسائل التهنئة",value:stats.wishes,sub:"رسالة واردة",icon:MessageCircle},{label:"إجمالي الحضور",value:stats.guests,sub:"يشمل المرافقين",icon:Users}].map((item) => { const Icon = item.icon; return <article key={item.label} className="rounded-2xl border border-[#eee4dc] bg-white p-5 shadow-sm"><div className="flex items-center justify-between"><span className="text-sm font-bold text-[#756b63]">{item.label}</span><span className="grid size-10 place-items-center rounded-xl bg-[#f8efed] text-[#9b626b]"><Icon size={19}/></span></div><strong className="mt-4 block text-3xl tabular-nums">{item.value}</strong><span className="mt-1 block text-xs text-[#a3948e]">{item.sub}</span></article>; })}
        </section>
        {loading ? <p className="py-16 text-center text-sm text-[#84776e]">جارٍ تحميل الدعوات والردود...</p> : error ? <p role="alert" className="mt-10 rounded-xl bg-red-50 p-5 text-sm text-red-700">{error}</p> : (
          <>
            <div className="mb-5 mt-12 flex items-center gap-2"><Heart className="text-[#a66c72]" size={18}/><h2 className="text-xl font-bold">الدعوات المنشورة</h2><span className="text-xs text-[#998b82]">({invitations.length})</span></div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {invitations.map((invitation) => {
                const rows = responses.filter((r) => r.invitation_id === invitation.id);
                const yes = rows.filter((r) => r.attendance === "attending");
                const no = rows.filter((r) => r.attendance === "not_attending");
                const wishes = rows.filter((r) => Boolean(r.note?.trim()));
                return <article key={invitation.id} className="overflow-hidden rounded-2xl border border-[#eee4dc] bg-white shadow-sm">
                  <div className="flex h-28 items-center justify-center bg-[linear-gradient(135deg,#ead6d4,#f5eee6)]"><Heart className="text-[#9b626b]" size={32}/></div>
                  <div className="p-5">
                    <span className="text-xs font-bold text-[#965965]">{invitation.template_style || "rose"}</span>
                    <h3 className="mt-2 text-lg font-bold">{invitation.title || invitation.hosts_names || "دعوة بدون عنوان"}</h3>
                    <p className="mt-2 flex items-center gap-2 text-xs text-[#756b63]"><CalendarDays size={14}/>{invitation.event_date ? new Date(invitation.event_date).toLocaleDateString("ar-SA") : "لم يحدد التاريخ"}</p>
                    <p className="mt-3 text-xs text-[#756b63]">{rows.length} رد من الضيوف · {yes.reduce((sum, r) => sum + (r.guests_count || 1), 0)} حضور مع المرافقين</p>
                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#faf7f4] p-3 text-center">
                      <div><b className="block text-lg">{yes.length}</b><span className="text-[10px] text-[#8a7b73]">حضور</span></div>
                      <div><b className="block text-lg">{no.length}</b><span className="text-[10px] text-[#8a7b73]">اعتذار</span></div>
                      <div><b className="block text-lg">{wishes.length}</b><span className="text-[10px] text-[#8a7b73]">تهنئة</span></div>
                    </div>
                    {wishes.length > 0 && <section className="mt-4 border-t border-[#f0e8e1] pt-4"><h4 className="mb-3 flex items-center gap-2 text-sm font-bold"><MessageCircle size={15} className="text-[#9b626b]"/> رسائل الضيوف</h4><div className="space-y-2">{wishes.map((wish) => <blockquote key={wish.id} className="rounded-xl bg-[#faf7f4] p-3"><p className="text-xs font-bold text-[#6f4a50]">{wish.guest_name}</p><p className="mt-1 text-sm leading-6 text-[#756b63]">{wish.note}</p></blockquote>)}</div></section>}
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <button type="button" onClick={() => void exportAttendance(invitation)} disabled={exportingId === invitation.id} className="inline-flex items-center gap-2 rounded-full border border-[#d8bd82] bg-[#fffdf8] px-4 py-2.5 text-xs font-bold text-[#805b2c] shadow-sm transition hover:bg-[#faf3e5] disabled:cursor-wait disabled:opacity-60"><Download size={15}/>{exportingId === invitation.id ? "جارٍ تجهيز الملف..." : "تصدير قائمة الحضور (Excel)"}</button>
                      <Link href={"/dashboard/edit/new?id=" + invitation.id} className="inline-flex items-center gap-2 text-sm font-bold text-[#874757]"><Pencil size={14}/> تعديل الدعوة</Link><Link target="_blank" href={"/invite/" + invitation.slug} className="inline-flex items-center gap-2 text-sm font-bold text-[#874757]">عرض الدعوة <ExternalLink size={14}/></Link></div>
                    {exportError && exportingId === null && <p role="alert" className="mt-3 text-xs text-red-700">{exportError}</p>}
                  </div>
                </article>;
              })}
              {!invitations.length && <div className="rounded-2xl border border-dashed border-[#d8cbb7] p-10 text-center text-[#756b63] md:col-span-2 xl:col-span-3">لا توجد دعوات منشورة حتى الآن. أنشئي دعوتك الأولى وشاركيها مع أحبابك.</div>}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
