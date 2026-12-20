import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InvitationEditor from "@/components/invitation-editor";

export default async function NewInvitationEditorPage() {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  return (
    <Suspense fallback={<main className="grid min-h-screen place-items-center bg-[#f7f3f0] text-sm text-[#80535b]">جارٍ تجهيز استوديو الدعوات...</main>}>
      <InvitationEditor />
    </Suspense>
  );
}
