# Estunice
1. Buat project di supabase.com, buka SQL Editor, jalankan `supabase/schema.sql`.
2. Salin `.env.example` jadi `.env.local`, isi URL dan anon key (Project Settings > API).
3. Supabase > Authentication > Providers > Email: matikan "Confirm email" selama development.
4. `npm install` lalu `npm run dev` (buka http://localhost:3000).
5. Daftar akun di /login, lalu jalankan SQL di akhir schema.sql untuk jadikan akunmu super_admin.
