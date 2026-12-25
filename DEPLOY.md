# Deploy Estunice (gratis)
1. Upload project ke GitHub (pastikan .env.local TIDAK ikut: tambahkan ke .gitignore).
2. vercel.com > Add New Project > pilih repo. Framework otomatis Next.js.
3. Di Environment Variables isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY (nilai sama seperti .env.local).
4. Deploy. Catat alamat hasilnya (xxx.vercel.app).
5. Supabase > Authentication > URL Configuration: isi Site URL dengan alamat Vercel tadi.
6. Aktifkan lagi "Confirm email" kalau sudah live (opsional tapi disarankan).
