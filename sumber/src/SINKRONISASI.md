# Panduan sinkronisasi PacePath (Supabase)

Sinkronisasi bersifat opsional. Data tetap tersimpan di perangkat; jika dinyalakan, salinannya juga disimpan di akun Supabase milikmu sendiri sehingga ponsel dan laptop memakai data yang sama.

## 1. Buat proyek Supabase (gratis)
1. Buka https://supabase.com lalu daftar dan masuk.
2. Klik **New project**, beri nama `pacepath`, buat kata sandi database (simpan), pilih region terdekat (Singapore), lalu **Create**.

## 2. Buat tabel dan aturan keamanan
Buka **SQL Editor** > **New query**, tempel kode berikut, lalu klik **Run**:

```sql
create table public.pacepath_data (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.pacepath_data enable row level security;
create policy "baca baris sendiri"  on public.pacepath_data for select using (auth.uid() = user_id);
create policy "tambah baris sendiri" on public.pacepath_data for insert with check (auth.uid() = user_id);
create policy "ubah baris sendiri"   on public.pacepath_data for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "hapus baris sendiri"  on public.pacepath_data for delete using (auth.uid() = user_id);
```

## 3. Atur login email
**Authentication** > **Providers** > **Email**: pastikan aktif. Agar pendaftaran langsung bisa dipakai, matikan **Confirm email** (jika dibiarkan aktif, kamu harus klik tautan di email sebelum masuk).

## 4. Ambil alamat dan kunci
**Project Settings** > **API**: salin **Project URL** dan **anon public key** (kunci ini memang publik; data dilindungi login dan aturan di atas). Jangan pernah memakai kunci `service_role`.

## 5. Hubungkan di aplikasi
Profil > **Sinkronisasi antarperangkat** > **Siapkan sinkronisasi**, tempel URL dan kunci, lalu **Daftar** (pertama kali) atau **Masuk**. Lakukan hal yang sama di perangkat lain dengan email dan kata sandi yang sama.

## Cara kerja
- Perubahan dikirim otomatis beberapa detik setelah disimpan, dan dicek saat aplikasi dibuka kembali.
- Dua perangkat yang mengubah latihan berbeda akan digabung. Jika latihan yang sama diubah di dua tempat, perubahan terbaru yang menang.
- Penghapusan ikut tersinkron. "Hapus semua data" juga menghapus data di akunmu.
- Tema (terang/gelap) dan bahasa tetap per perangkat.
