# AquaPure — Account ба захиалгын тохиргоо

Сайт дээр дараах frontend боломжууд нэмэгдсэн:
- Имэйлээр бүртгүүлэх, нэвтрэх, гарах (Supabase Auth)
- Нэвтэрсэн хэрэглэгчийн захиалгын түүх
- Сагсны бараа, үнэ, тоо ширхэгийг захиалга болгон хадгалах
- Хүргэлтийн газрын зураг дээр сонгосон координатыг захиалгад хадгалах

## Заавал хийх нэг удаагийн тохиргоо

GitHub Pages нь зөвхөн статик файл байршуулдаг. Бодит account болон захиалгын хадгалалт ажиллуулахын тулд Supabase project хэрэгтэй.

1. https://supabase.com/ дээр project үүсгэнэ.
2. Supabase Dashboard → SQL Editor руу орж `supabase-orders.sql` файлын бүх SQL-ийг ажиллуулна.
3. Project Settings → API хэсгээс Project URL болон anon/public key-г авна.
4. `supabase-config.js` доторх `YOUR_SUPABASE_PROJECT_URL` болон `YOUR_SUPABASE_ANON_PUBLIC_KEY` утгуудыг өөрийн утгаар солино.
5. Authentication → URL Configuration хэсэгт сайтын GitHub Pages URL-ийг Site URL болон Redirect URLs-д нэмнэ.
6. Email confirmation асаалттай бол бүртгүүлсний дараа имэйлээр ирсэн холбоосыг баталгаажуулна.

**Аюулгүй байдал:** `service_role` key-г хэзээ ч frontend файлд бүү хий. Зөвхөн anon/public key ашиглана. Захиалгын хүснэгтэд Row Level Security идэвхтэй бөгөөд хэрэглэгч зөвхөн өөрийн захиалгыг уншина.

Тохиргоо хийсний дараа хэрэглэгч бүртгүүлж, нэвтэрч, бүтээгдэхүүнээ сагсанд нэмээд захиалгаа илгээх боломжтой болно.
