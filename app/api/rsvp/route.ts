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
  if(!slug||!guest||!["attending","not_attending"].includes(attendance))return NextResponse.json({error:"يرجى إدخال الاسم واختيار حالة الحضور."},{status:400});
  const db=await createClient();
  const {data:invite,error:lookupError}=await db.from("invitations").select("id,design").eq("slug",slug).eq("is_published",true).maybeSingle();
  if(lookupError)throw lookupError;
  if(!invite)return NextResponse.json({error:"الدعوة غير موجودة أو غير منشورة."},{status:404});
  const design=(invite.design||{}) as Record<string,unknown>;
  const maxGuests=Math.max(1,Math.min(20,Number(design.max_guests)||5));
  const {data,error}=await db.from("rsvp_responses").insert({invitation_id:invite.id,guest_name:guest,attendance,guests_count:Math.min(count,maxGuests),note}).select("id").single();
  if(error)throw error;
  return NextResponse.json({ok:true,id:data.id});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"تعذر حفظ الرد."},{status:500});}
}
