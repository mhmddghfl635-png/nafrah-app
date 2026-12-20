# نفرح – NEFRAH

منصة عربية (RTL) لإنشاء دعوات رقمية أنيقة ومشاركتها مع الضيوف.

## التقنية
- Next.js 15 App Router + TypeScript
- Tailwind CSS 4
- Supabase Auth + PostgreSQL + Row Level Security
- Supabase SSR عبر @supabase/ssr

## التشغيل محليًا
1. استخدمي Node.js 22 أو أحدث.
2. انسخي `.env.example` إلى `.env.local`.
3. أضيفي `NEXT_PUBLIC_SUPABASE_URL` و`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
4. نفذي `npm install` ثم `npm run dev`.
5. افتحي http://localhost:3000

## الصفحات
- `/` الصفحة الرئيسية والقوالب.
- `/login` إنشاء حساب وتسجيل الدخول.
- `/dashboard` لوحة الدعوات.
- `/create` إنشاء مسودة دعوة.
- `/invite/[slug]` عرض الدعوة المنشورة.

## النشر على Vercel
اختاري Framework Preset = Next.js، ثم أضيفي متغيري Supabase نفسيهما في Environment Variables. لا تضعي service_role أو secret key في متغير يبدأ بـ NEXT_PUBLIC.

## قاعدة البيانات
هذا المشروع متصل بمخطط Supabase الموجود بالفعل. لا تشغّلي schema.sql القديم على قاعدة الإنتاج قبل مراجعته؛ أسماء بعض الحقول فيه قد تختلف عن المخطط الفعلي.
