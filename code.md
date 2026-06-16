# 🛠️ Code Modification Tracker (Changelog)

Berikut adalah rekam jejak (log) seluruh file kode yang telah kita modifikasi sepanjang malam ini beserta rincian perubahannya. Ini akan sangat berguna untuk Anda jadikan referensi atau bahan presentasi jika ditanya oleh dosen mengenai "Apa saja yang dikembangkan?".

## 📂 1. `backend/controllers/gateController.go`
*File yang mengatur otak dari gerbang masuk dan keluar.*

- **[FIX] GORM Query Bug (Line 70-85):** Memperbaiki jebakan *struct* GORM saat melakukan *auto-assign* slot kosong. Menggunakan instansi `var slot` yang baru sehingga pencarian slot tidak lagi mengunci ke `id=1`.
- **[MOD] Pesan Error Gate Out (Line 225-235):** Memperpendek *response message* JSON dari `"Active parking log not found"` menjadi `"Belum Masuk!"` dan dari `"Harap bayar parkir terlebih dahulu"` menjadi `"Belum Bayar!"` agar muat di layar LCD fisik 16x2.
- **[FIX] Verifikasi Pembayaran (Line 230):** Mengembalikan blok kode logika verifikasi ganda yang men-query tabel `Payment` secara langsung untuk mengecek apakah statusnya sudah `completed` dari Web Dashboard sebelum membuka gerbang.

## 📂 2. `backend/controllers/dashboardController.go`
*File yang mengatur penyajian data peta dan statistik ke React.*

- **[FIX] Payload Encryption di UpdateSlot (Line 134-160):** Menambahkan *library* `"smartpark-backend/utils"` dan `"encoding/json"`. Memodifikasi `UpdateSlot` untuk bisa membaca JSON mentah maupun `encrypted_payload` (AES-256) dari perangkat keras ESP32. Jika data terenkripsi, Golang akan mendekripsinya terlebih dahulu untuk mendapatkan status halangan IR Sensor.

## 📂 3. `frontend/src/components/Transactions.jsx`
*Halaman React untuk memproses pembayaran simulasi.*

- **[FIX] UI Crash karena Null Data (Line 13-16, 100-104):** Menambahkan logika *Optional Chaining* dan proteksi *Array Default* `res.data.data || []` pada saat proses `fetchActiveVisitors`. Ini memperbaiki *bug* di mana halaman mendadak *blank* (layar putih) saat tidak ada pengunjung sama sekali di dalam parkiran.

## 📂 4. `iot/ESP32_Golang_Controller.ino`
*File otak utama perangkat keras mikrokontroler (Wi-Fi & API).*

- **[MOD] Penyesuaian Kapasitas Sensor (Line 22-26):** Mengubah konfigurasi `NUM_SLOTS` dari 6 menjadi 5. Menghapus pin IR dan ID untuk Slot B1 secara permanen. Menambahkan Array baru `SLOT_NAMES` untuk melacak nama slot ("A1" s/d "A5").
- **[FIX] Serial Barcode Terminal (Line 253):** Menambahkan perintah `Serial.println` agar Terminal VSCode / Arduino IDE dapat menampilkan Barcode Pengunjung yang berhasil di-generate.
- **[MOD] Komunikasi LCD Gate In (Line 97-115):** Membuat fungsi baru `updateGateInLCD()` yang bertugas merangkai *string* nama-nama slot kosong berdasarkan data dari sensor IR, lalu mengirimkan perintah `FREE:A1,A2...` atau `FREE:FULL` ke Arduino Uno melalui UART Serial.

## 📂 5. `iot/GATE IN.c`
*File pengendali Arduino Uno, LCD, dan Servo Gerbang Masuk.*

- **[MOD] Pendeteksi Teks Serial (Line 118-132):** Mengubah fungsi `loop()` sehingga Arduino bisa "menguping" data komunikasi Serial dari ESP32 saat sedang menganggur (*idle*). Jika menerima awalan `FREE:`, Arduino akan memecahnya.
- **[MOD] Tampilan Layar LCD Pintar (Line 110, 236, 312):** Mengubah *default text* LCD dari `"to Enter"` menjadi variabel dinamis. Jika variabel `currentFreeSlots` terbaca "FULL", LCD dipaksa menampilkan `PARKIR PENUH` di baris pertama dan `Silakan tunggu` di baris kedua.

## 📂 6. `Database PostgreSQL` (Via Terminal)
*Perubahan data mentah di belakang layar.*

- **[EXEC] Hard Delete:** Menjalankan perintah SQL `DELETE FROM parking_slots WHERE slot_number = 'B1';` untuk menyesuaikan kapasitas *hardware* dengan *software*.
- **[EXEC] Reset Environment:** Menjalankan `UPDATE parking_slots SET status = false;` untuk menyapu bersih *cache* tes palsu, memastikan environment steril sebelum hari presentasi.
