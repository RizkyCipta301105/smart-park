# SmartPark 2.0 🅿️

Sistem Parkir Cerdas Berbasis IoT & Machine Learning dengan Antarmuka Premium.

Proyek ini telah mengalami **Upgrade Besar (Versi 2.0)** dari arsitektur PHP Monolitik menjadi arsitektur **Client-Server Modern (React + Golang)**.

## 🌟 Fitur Baru (v2.0)
- **Tampilan Premium UI/UX:** Dashboard mengusung desain *Glassmorphism*, gradien warna dinamis, dan animasi *Framer Motion* yang sangat mulus.
- **ALPR Camera Integration:** Simulasi antarmuka untuk kamera pendeteksi Plat Nomor kendaraan menggunakan Machine Learning (YOLOv8).
- **Sistem Keamanan Log Masuk/Keluar:** Validasi ganda (RFID untuk Member, Barcode untuk Visitor) dengan status pembayaran langsung (Real-time).
- **Live Parking Map:** Peta slot parkir yang merender secara *real-time* dengan Auto-Sync ke database.
- **Arsitektur Skalabel (Monorepo):** Pemisahan jelas antara Frontend (React) dan Backend API (Golang).

---

## 🛠️ Teknologi (Versi 2.0)

### Frontend (Client)
- **Framework:** React.js (via Vite)
- **Styling:** Tailwind CSS
- **Icon & Animasi:** Lucide-React & Framer Motion
- **HTTP Client:** Axios

### Backend (API Server)
- **Bahasa:** Golang (Go)
- **Framework Web:** Go Fiber v2
- **ORM:** GORM
- **Database:** PostgreSQL

### Hardware / IoT
- **Mikrokontroler**: NodeMCU ESP32 / Arduino Uno
- **Sensor & Aktuator**: MFRC522 (RFID), HC-SR04 (Ultrasonik), Servo
- **Kamera (Rencana)**: Webcam USB / IP Camera + YOLOv8 (ALPR)

---

## 📁 Struktur Folder (Monorepo)

```text
smart-park-main/
├── frontend/               # React SPA (Vite + Tailwind)
│   ├── src/components/     # UI Components (Dashboard, Live Map, Login, dll)
│   └── package.json        # Dependencies frontend
│
├── backend/                # Golang API Server
│   ├── controllers/        # Logika Bisnis (Gate Entry/Exit)
│   ├── database/           # Koneksi PostgreSQL & GORM
│   ├── models/             # Schema Database
│   ├── routes/             # Fiber API Routes
│   └── main.go             # Entry Point Server
│
├── iot/                    # Skrip Hardware & Mikrokontroler
│   └── esp32_rfid_example.ino # Contoh komunikasi ESP32 ke API Golang
│
└── database/               # Skema Database (Backup)
    └── smart_parking_postgres.sql
```

---

## 🚀 Cara Menjalankan Sistem

### 1. Setup Database (PostgreSQL)
1. Pastikan **PostgreSQL** terinstal dan berjalan.
2. Buat database kosong bernama `smart_parking`.
3. Jalankan skrip seed data yang ada di `database/smart_parking_postgres.sql`.

### 2. Menjalankan Backend (Golang)
Buka terminal dan jalankan:
```bash
cd backend
go mod tidy
go run main.go
```
*Server API akan berjalan di `http://localhost:8080`*

### 3. Menjalankan Frontend (React)
Buka terminal baru dan jalankan:
```bash
cd frontend
npm install
npm run dev
```
*Dashboard Web akan berjalan di `http://localhost:5173`*

### Akun Prototype (Untuk Testing)
Gunakan kredensial berikut pada halaman Login:
- **Admin**: `admin@smartpark.com` | Pass: `admin123`
- **Petugas**: `petugas@smartpark.com` | Pass: `petugas123`

---

## 📝 Tim Pengembang

**Anggota Proyek:**
- Muhammad Rizky Cipta Saputra (Full-stack Development, IoT, Machine Learning)

**Institusi:** Politeknik Elektronika Negeri Surabaya (PENS)

## 📄 Lisensi
Project ini dibuat khusus untuk keperluan akademik dan pembelajaran (PBL).
