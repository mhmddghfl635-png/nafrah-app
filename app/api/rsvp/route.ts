import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";
export async function POST(request:NextRequest){
 try{
  const body=await request.json();
  const slug=String(body.slug||"").trim();
  const guest=String(body.guest_name||"").trim().slice(0,120);
  const attendance=String(body.attendance||"");
  const count=Math.max(1,Math.min(20,Number(body.guest_count)||1));
  const note=String(body.note||"").trim().slice(0,1000);
  if(!slug||!guest||!["attending","not_attending","maybe"].includes(attendance))return NextResponse.json({error:"يرجى إدخال الاسم واختيار حالة الحضور."},{status:400});
  const db=await createClient();
  const {data,error}=await db.rpc("submit_invitation_rsvp",{p_slug:slug,p_guest_name:guest,p_attendance:attendance,p_guest_count:count,p_note:note});
  if(error)throw error;
  return NextResponse.json({ok:true,id:data});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"تعذر حفظ الرد."},{status:500});}
}
