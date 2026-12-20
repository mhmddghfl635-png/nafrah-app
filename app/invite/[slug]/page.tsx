import {notFound} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import PublicInvitation from "@/components/public-invitation";
type Invite={id:string;slug:string;template_style:string|null;title:string|null;hosts_names:string|null;event_date:string|null;event_time:string|null;location_name:string|null;maps_url:string|null;custom_message:string|null;cover_image_url:string|null;audio_url:string|null;design:Record<string,unknown>|null};
export default async function PublicInvite({params}:{params:Promise<{slug:string}>}){
 const{slug}=await params;const db=await createClient();
 const{data,error}=await db.rpc("get_public_invitation",{p_slug:slug}).maybeSingle();
 if(error||!data)notFound();
 return <PublicInvitation invite={data as Invite}/>;
}
