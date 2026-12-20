import {NextRequest,NextResponse} from "next/server";
import {createClient} from "@/lib/supabase/server";

export async function POST(request:NextRequest){
  try{
    const body=await request.json();
    const slug=String(body.slug||"").trim().slice(0,160);
    const guest=String(body.guest_name||"").trim().slice(0,120);
    const attendance=String(body.attendance||"");
    const requestedCount=Number(body.guest_count)||1;
    const note=String(body.note||"").trim().slice(0,1000);
    if(!slug||!guest||!["attending","not_attending"].includes(attendance))
      return NextResponse.json({error:"يرجى إدخال الاسم واختيار حالة الحضور."},{status:400});
    if(!Number.isInteger(requestedCount)||requestedCount<1||requestedCount>20)
      return NextResponse.json({error:"عدد الحضور غير صالح."},{status:400});

    const db=await createClient();
    const {data:invite,error:lookupError}=await db.from("invitations")
      .select("id,design").eq("slug",slug).eq("is_published",true).maybeSingle();
    if(lookupError) throw lookupError;
    if(!invite) return NextResponse.json({error:"الدعوة غير موجودة أو غير منشورة."},{status:404});

    const design=(invite.design||{}) as Record<string,unknown>;
    if(design.rsvp_enabled===false)
      return NextResponse.json({error:"تأكيد الحضور غير مفعّل لهذه الدعوة."},{status:403});
    const maxGuests=Math.max(1,Math.min(20,Number(design.max_guests)||5));
    if(requestedCount>maxGuests)
      return NextResponse.json({error:"عدد الحضور يتجاوز الحد المسموح لهذه الدعوة."},{status:400});

    // Preserve the existing public RPC: it validates the published slug and inserts into public.rsvps.
    const {data,error}=await db.rpc("submit_invitation_rsvp",{
      p_slug:slug,p_guest_name:guest,p_attendance:attendance,
      p_guest_count:requestedCount,p_note:note||null
    });
    if(error) throw error;
    return NextResponse.json({ok:true,id:data});
  }catch(error){
    return NextResponse.json({error:error instanceof Error?error.message:"تعذر حفظ الرد."},{status:500});
  }
}
