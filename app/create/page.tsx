import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import InvitationEditor from "@/components/invitation-editor";

export default async function CreatePage() {
  const db = await createClient();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/login");
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#faf7f0] p-10 text-center">جارٍ تجهيز محرر الدعوة...</main>}>
      <InvitationEditor />
    </Suspense>
  );
}
