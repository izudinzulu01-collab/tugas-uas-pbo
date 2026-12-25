-- Estunice: jalankan seluruhnya di Supabase > SQL Editor
create table profiles (id uuid primary key references auth.users on delete cascade, full_name text, email text,
  role text not null default 'user' check (role in ('user','admin','super_admin')), created_at timestamptz default now());
create function is_admin() returns boolean language sql security definer set search_path=public stable as
$$ select exists(select 1 from profiles where id=auth.uid() and role in ('admin','super_admin')) $$;
create function is_super() returns boolean language sql security definer set search_path=public stable as
$$ select exists(select 1 from profiles where id=auth.uid() and role='super_admin') $$;
create function handle_new_user() returns trigger language plpgsql security definer set search_path=public as
$$ begin insert into profiles(id,full_name,email) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),new.email); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create table products (id uuid primary key default gen_random_uuid(), name text not null, slug text unique not null,
  gender text not null check (gender in ('pria','wanita','unisex')),
  category text not null check (category in ('sepatu','sandal','sandal-kulit')),
  price integer not null, description text, is_featured boolean default false,
  created_at timestamptz default now(), updated_at timestamptz default now());
create table product_images (id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade,
  image_url text not null, is_primary boolean default false, sort_order int default 0);
create table product_variants (id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade,
  color_name text not null, color_hex text default '#000000', size text not null, stock int default 0);
create table site_contents (id uuid primary key default gen_random_uuid(), section_key text unique not null, title text, subtitle text,
  image_url text, updated_by uuid references profiles, updated_at timestamptz default now());
create table product_reviews (id uuid primary key default gen_random_uuid(), product_id uuid references products on delete cascade,
  user_id uuid references profiles on delete cascade, rating int not null check (rating between 1 and 5),
  created_at timestamptz default now(), updated_at timestamptz default now(), unique (product_id, user_id));
create view product_ratings as select product_id, round(avg(rating),1) as avg, count(*)::int as count from product_reviews group by product_id;
create table activity_logs (id bigint generated always as identity primary key, actor_id uuid references profiles,
  actor_role text, action text not null, target_table text, target_id text, details jsonb, created_at timestamptz default now());

alter table profiles enable row level security; alter table products enable row level security;
alter table product_images enable row level security; alter table product_variants enable row level security;
alter table site_contents enable row level security; alter table product_reviews enable row level security;
alter table activity_logs enable row level security;

create policy "profil sendiri" on profiles for select using (id=auth.uid() or is_super());
create policy "super ubah role" on profiles for update using (is_super());
create policy "baca" on products for select using (true);
create policy "tulis" on products for all using (is_admin()) with check (is_admin());
create policy "baca" on product_images for select using (true);
create policy "tulis" on product_images for all using (is_admin()) with check (is_admin());
create policy "baca" on product_variants for select using (true);
create policy "tulis" on product_variants for all using (is_admin()) with check (is_admin());
create policy "baca" on site_contents for select using (true);
create policy "tulis" on site_contents for all using (is_admin()) with check (is_admin());
create policy "baca" on product_reviews for select using (true);
create policy "rating baru" on product_reviews for insert to authenticated with check (user_id=auth.uid());
create policy "rating ubah" on product_reviews for update to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());
create policy "rating hapus" on product_reviews for delete to authenticated using (user_id=auth.uid() or is_admin());
-- log: boleh insert atas nama sendiri, hanya super admin yang boleh baca, tanpa update/delete (append-only)
create policy "log tulis" on activity_logs for insert to authenticated with check (actor_id=auth.uid());
create policy "log baca" on activity_logs for select using (is_super());

insert into storage.buckets (id,name,public) values ('products','products',true) on conflict do nothing;
create policy "foto publik" on storage.objects for select using (bucket_id='products');
create policy "foto upload" on storage.objects for insert to authenticated with check (bucket_id='products' and is_admin());
create policy "foto hapus" on storage.objects for delete to authenticated using (bucket_id='products' and is_admin());
insert into site_contents (section_key,title,subtitle) values ('hero_banner','Melangkah Tanpa Ragu','Sepatu dan sandal lokal untuk setiap hari.');
-- Jadikan akunmu super admin setelah register:
-- update profiles set role='super_admin' where email='emailmu@contoh.com';
