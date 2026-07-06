# Sistem Diagnosa Kerusakan Handphone

Website akademik untuk diagnosa awal kerusakan handphone menggunakan kombinasi K-Nearest Neighbor (KNN) dan sistem pakar berbasis aturan.

## Fitur

- Form diagnosa gejala untuk user umum.
- Hasil diagnosa berisi kerusakan, confidence score, penyebab, solusi, hasil KNN, hasil sistem pakar, dan kesimpulan.
- Login admin/teknisi.
- Dashboard ringkasan data.
- CRUD gejala, kerusakan, rule sistem pakar, dan dataset KNN.
- Riwayat diagnosa tersimpan di MySQL.
- Dataset dummy realistis: 20 gejala, 10 kerusakan, 10 rule, dan 50 kasus KNN.

## Teknologi

- Backend: Node.js, Express.js
- Database: MySQL XAMPP
- Frontend: HTML, CSS, JavaScript

## Setup

1. Jalankan Apache/MySQL dari XAMPP.
2. Import database:

   ```powershell
   & 'C:\xampp\mysql\bin\mysql.exe' -u root --execute="source D:/program roni/database/schema.sql"
   ```

3. Install dependency backend:

   ```powershell
   cd "D:\program roni\backend"
   npm install
   ```

4. Jalankan server:

   ```powershell
   npm run start
   ```

5. Buka aplikasi user:

   ```text
   http://localhost:3000
   ```

6. Buka dashboard admin:

   ```text
   http://localhost:3000/admin.html
   ```

## Akun Admin Demo

- Email: `admin@example.com`
- Password: `admin123`

## Endpoint Utama

- `POST /api/auth/login`
- `GET /api/symptoms`
- `GET /api/damages`
- `POST /api/diagnosis`
- `GET /api/diagnosis/histories`
- `GET /api/expert-rules`
- `GET /api/knn-cases`

Endpoint CRUD admin membutuhkan header:

```text
Authorization: Bearer <token>
```
