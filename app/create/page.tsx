import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import InvitationEditor from "@/components/invitation-editor";
export default async function CreatePage(){const db=await createClient();const{data:{user}}=await db.auth.getUser();if(!user)redirect("/login");return <InvitationEditor/>;}
