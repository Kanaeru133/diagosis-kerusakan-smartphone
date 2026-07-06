CREATE DATABASE IF NOT EXISTS phone_diagnosis
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE phone_diagnosis;

DROP TABLE IF EXISTS diagnosis_histories;
DROP TABLE IF EXISTS knn_case_details;
DROP TABLE IF EXISTS knn_cases;
DROP TABLE IF EXISTS expert_rule_details;
DROP TABLE IF EXISTS expert_rules;
DROP TABLE IF EXISTS symptoms;
DROP TABLE IF EXISTS damages;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'user') NOT NULL DEFAULT 'admin',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE symptoms (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  weight DECIMAL(5,2) DEFAULT 1.00,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE damages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  cause TEXT NOT NULL,
  solution TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE expert_rules (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) NOT NULL UNIQUE,
  damage_id INT NOT NULL,
  rule_name VARCHAR(150) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (damage_id) REFERENCES damages(id) ON DELETE CASCADE
);

CREATE TABLE expert_rule_details (
  id INT AUTO_INCREMENT PRIMARY KEY,
  rule_id INT NOT NULL,
  symptom_id INT NOT NULL,
  FOREIGN KEY (rule_id) REFERENCES expert_rules(id) ON DELETE CASCADE,
  FOREIGN KEY (symptom_id) REFERENCES symptoms(id) ON DELETE CASCADE
);

CREATE TABLE knn_cases (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(10) NOT NULL UNIQUE,
  damage_id INT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (damage_id) REFERENCES damages(id) ON DELETE CASCADE
);

CREATE TABLE knn_case_details (
  id INT AUTO_INCREMENT PRIMARY KEY,
  case_id INT NOT NULL,
  symptom_id INT NOT NULL,
  value TINYINT(1) DEFAULT 1,
  FOREIGN KEY (case_id) REFERENCES knn_cases(id) ON DELETE CASCADE,
  FOREIGN KEY (symptom_id) REFERENCES symptoms(id) ON DELETE CASCADE
);

CREATE TABLE diagnosis_histories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_name VARCHAR(100) DEFAULT 'Pengguna',
  selected_symptoms JSON NOT NULL,
  expert_result JSON,
  knn_result JSON,
  final_damage_id INT,
  confidence_score DECIMAL(5,2) NOT NULL,
  recommendation TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (final_damage_id) REFERENCES damages(id) ON DELETE SET NULL
);

INSERT INTO users (name, email, password, role) VALUES
('Administrator', 'admin@example.com', 'sha256$240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', 'admin');

INSERT INTO symptoms (code, name, description, weight) VALUES
('G001', 'Handphone tidak bisa menyala', 'Perangkat mati total atau tidak merespons tombol daya.', 1.30),
('G002', 'Baterai cepat habis', 'Daya baterai turun drastis dalam waktu singkat.', 1.10),
('G003', 'Handphone panas saat digunakan', 'Suhu perangkat meningkat ketika dipakai normal.', 0.90),
('G004', 'Handphone panas saat dicas', 'Perangkat terasa panas ketika pengisian daya berlangsung.', 1.10),
('G005', 'Layar berkedip', 'Tampilan layar berkedip atau berubah terang gelap.', 1.00),
('G006', 'Touchscreen tidak merespons', 'Sentuhan tidak terbaca atau sebagian area tidak bekerja.', 1.20),
('G007', 'Layar retak atau bergaris', 'Layar menampilkan garis, pecah, atau noda hitam.', 1.30),
('G008', 'Speaker tidak mengeluarkan suara', 'Audio media atau panggilan tidak terdengar dari speaker.', 1.10),
('G009', 'Mikrofon tidak menangkap suara', 'Suara pengguna tidak terdengar saat telepon atau rekam.', 1.10),
('G010', 'Kamera tidak bisa dibuka', 'Aplikasi kamera gagal berjalan atau menutup sendiri.', 1.00),
('G011', 'Hasil kamera buram', 'Foto atau video tidak fokus walaupun lensa bersih.', 0.90),
('G012', 'Handphone tidak bisa dicas', 'Indikator pengisian tidak muncul saat charger dipasang.', 1.30),
('G013', 'Pengisian daya sangat lambat', 'Baterai bertambah sangat pelan saat dicas.', 1.00),
('G014', 'Sinyal sering hilang', 'Jaringan seluler tidak stabil atau hilang total.', 1.20),
('G015', 'WiFi tidak bisa tersambung', 'Perangkat gagal terhubung ke jaringan WiFi.', 0.90),
('G016', 'Bluetooth tidak aktif', 'Bluetooth gagal aktif atau tidak mendeteksi perangkat.', 0.80),
('G017', 'Handphone sering restart sendiri', 'Perangkat melakukan restart tanpa perintah pengguna.', 1.20),
('G018', 'Aplikasi sering berhenti sendiri', 'Aplikasi menutup mendadak atau muncul pesan crash.', 0.90),
('G019', 'Memori penuh', 'Penyimpanan hampir habis dan sistem memberi peringatan.', 0.70),
('G020', 'Sistem terasa sangat lambat', 'Respons sistem lambat saat membuka aplikasi atau menu.', 0.80);

INSERT INTO damages (code, name, description, cause, solution) VALUES
('K001', 'Kerusakan Baterai', 'Gangguan pada kapasitas atau kondisi fisik baterai.', 'Baterai aus, siklus pengisian tinggi, kualitas baterai menurun, atau ada konsumsi daya tidak normal.', 'Gunakan charger original, kalibrasi baterai, tutup aplikasi berat, dan ganti baterai jika performa tetap buruk.'),
('K002', 'Kerusakan IC Power', 'Masalah distribusi daya utama perangkat.', 'IC power melemah, jalur daya bermasalah, korsleting ringan, atau dampak panas berlebih.', 'Jangan paksa perangkat dinyalakan berulang, hentikan pengisian jika panas, dan lakukan pemeriksaan teknisi.'),
('K003', 'Kerusakan LCD', 'Masalah panel tampilan visual.', 'Panel LCD retak, fleksibel layar longgar, terkena tekanan, atau cairan masuk ke modul layar.', 'Hindari tekanan pada layar, backup data, dan lakukan penggantian LCD bila garis atau flicker menetap.'),
('K004', 'Kerusakan Touchscreen', 'Masalah digitizer atau sensor sentuh.', 'Digitizer rusak, konektor layar longgar, pelindung layar mengganggu, atau kerusakan akibat benturan.', 'Lepas pelindung layar, restart perangkat, uji mode aman, dan ganti touchscreen jika area sentuh tetap mati.'),
('K005', 'Kerusakan Port Charger', 'Gangguan konektor atau jalur pengisian daya.', 'Port charger kotor, longgar, pin bengkok, kabel tidak sesuai, atau jalur charging rusak.', 'Bersihkan port secara hati-hati, gunakan kabel dan adaptor original, lalu periksa port ke teknisi jika tetap gagal dicas.'),
('K006', 'Kerusakan Speaker', 'Gangguan keluaran audio perangkat.', 'Lubang speaker kotor, speaker rusak, jalur audio bermasalah, atau pengaturan audio salah.', 'Periksa volume dan mode senyap, bersihkan lubang speaker, uji headset, dan ganti speaker bila perlu.'),
('K007', 'Kerusakan Mikrofon', 'Gangguan input suara.', 'Lubang mikrofon tertutup kotoran, fleksibel mikrofon rusak, atau izin aplikasi perekam bermasalah.', 'Bersihkan lubang mikrofon, cek izin aplikasi, uji rekaman suara, dan lakukan penggantian mikrofon jika suara tetap tidak masuk.'),
('K008', 'Kerusakan Kamera', 'Masalah modul kamera atau aplikasi kamera.', 'Lensa kotor, modul kamera rusak, konektor longgar, atau aplikasi kamera bermasalah.', 'Bersihkan lensa, hapus cache kamera, restart perangkat, dan periksa modul kamera jika kamera tetap gagal dibuka.'),
('K009', 'Kerusakan Jaringan', 'Gangguan konektivitas seluler, WiFi, atau Bluetooth.', 'Antena bermasalah, kartu SIM rusak, modul konektivitas lemah, atau pengaturan jaringan tidak sesuai.', 'Reset pengaturan jaringan, uji SIM lain, perbarui sistem, dan bawa ke teknisi jika sinyal tetap hilang.'),
('K010', 'Kerusakan Sistem Operasi', 'Masalah software, penyimpanan, atau stabilitas sistem.', 'File sistem korup, aplikasi konflik, memori penuh, malware, atau pembaruan sistem gagal.', 'Bersihkan memori, hapus aplikasi bermasalah, update sistem, backup data, dan lakukan reset pabrik bila diperlukan.');

INSERT INTO expert_rules (code, damage_id, rule_name) VALUES
('R001', 1, 'Baterai rusak atau drop'),
('R002', 2, 'IC power bermasalah'),
('R003', 3, 'Panel LCD rusak'),
('R004', 4, 'Touchscreen/digitizer rusak'),
('R005', 5, 'Port charger bermasalah'),
('R006', 6, 'Speaker bermasalah'),
('R007', 7, 'Mikrofon bermasalah'),
('R008', 8, 'Kamera bermasalah'),
('R009', 9, 'Jaringan bermasalah'),
('R010', 10, 'Sistem operasi bermasalah');

INSERT INTO expert_rule_details (rule_id, symptom_id) VALUES
(1,1),(1,2),(1,4),
(2,1),(2,4),(2,17),
(3,5),(3,7),
(4,6),(4,7),
(5,12),(5,13),(5,4),
(6,8),
(7,9),
(8,10),(8,11),
(9,14),(9,15),(9,16),
(10,17),(10,18),(10,19),(10,20);

INSERT INTO knn_cases (code, damage_id, description) VALUES
('C001',1,'Baterai drop setelah pemakaian dua tahun'),('C002',1,'Baterai panas saat pengisian'),('C003',1,'Perangkat mati saat baterai rendah'),('C004',1,'Daya turun cepat ketika aplikasi ringan'),('C005',1,'Baterai cepat habis dan lambat stabil'),
('C006',2,'Mati total setelah panas berlebih'),('C007',2,'Restart saat dicas'),('C008',2,'Tidak menyala walau baterai terisi'),('C009',2,'Panas dan restart acak'),('C010',2,'Gangguan daya utama'),
('C011',3,'Layar bergaris setelah terjatuh'),('C012',3,'Flicker saat brightness rendah'),('C013',3,'Retak dan tampilan sebagian hilang'),('C014',3,'Garis vertikal pada layar'),('C015',3,'LCD berkedip disertai panas ringan'),
('C016',4,'Sentuhan sebagian area mati'),('C017',4,'Touchscreen gagal setelah layar retak'),('C018',4,'Sentuhan tidak akurat'),('C019',4,'Digitizer tidak merespons'),('C020',4,'Sentuh lambat dengan layar bergaris'),
('C021',5,'Tidak bisa dicas karena port longgar'),('C022',5,'Charging lambat dengan panas'),('C023',5,'Kabel harus digoyang agar mengisi'),('C024',5,'Port kotor setelah terkena debu'),('C025',5,'Indikator charging putus nyambung'),
('C026',6,'Speaker mati saat memutar audio'),('C027',6,'Speaker kecil dan pecah'),('C028',6,'Tidak ada suara panggilan'),('C029',6,'Audio hilang setelah terkena air'),('C030',6,'Speaker mati dengan sistem normal'),
('C031',7,'Mikrofon mati saat telepon'),('C032',7,'Rekaman suara tidak masuk'),('C033',7,'Suara kecil pada aplikasi pesan'),('C034',7,'Mic tertutup kotoran'),('C035',7,'Mic gagal setelah benturan'),
('C036',8,'Kamera gagal dibuka'),('C037',8,'Foto buram terus menerus'),('C038',8,'Kamera crash dan hasil tidak fokus'),('C039',8,'Kamera tidak aktif setelah update'),('C040',8,'Lensa bersih tetapi hasil buram'),
('C041',9,'Sinyal hilang di banyak lokasi'),('C042',9,'WiFi gagal tersambung'),('C043',9,'Bluetooth dan WiFi tidak aktif'),('C044',9,'Sinyal seluler tidak stabil'),('C045',9,'Semua koneksi nirkabel bermasalah'),
('C046',10,'Sistem lambat karena memori penuh'),('C047',10,'Aplikasi crash berulang'),('C048',10,'Restart sendiri setelah update'),('C049',10,'Lag berat dan penyimpanan penuh'),('C050',10,'Crash aplikasi dan restart acak');

INSERT INTO knn_case_details (case_id, symptom_id, value) VALUES
(1,1,1),(1,2,1),(1,4,1),
(2,2,1),(2,3,1),(2,4,1),
(3,1,1),(3,2,1),(3,17,1),
(4,2,1),(4,3,1),(4,20,1),
(5,2,1),(5,4,1),(5,13,1),
(6,1,1),(6,4,1),(6,17,1),
(7,4,1),(7,12,1),(7,17,1),
(8,1,1),(8,17,1),(8,20,1),
(9,3,1),(9,4,1),(9,17,1),
(10,1,1),(10,4,1),(10,12,1),(10,17,1),
(11,5,1),(11,7,1),
(12,5,1),(12,3,1),
(13,5,1),(13,7,1),(13,6,1),
(14,7,1),(14,5,1),
(15,5,1),(15,7,1),(15,3,1),
(16,6,1),(16,7,1),
(17,6,1),(17,7,1),(17,5,1),
(18,6,1),(18,20,1),
(19,6,1),
(20,6,1),(20,7,1),(20,20,1),
(21,12,1),(21,13,1),
(22,12,1),(22,13,1),(22,4,1),
(23,12,1),(23,13,1),(23,2,1),
(24,12,1),(24,4,1),
(25,12,1),(25,13,1),(25,17,1),
(26,8,1),
(27,8,1),(27,3,1),
(28,8,1),(28,20,1),
(29,8,1),(29,12,1),
(30,8,1),(30,18,1),
(31,9,1),
(32,9,1),(32,18,1),
(33,9,1),(33,20,1),
(34,9,1),(34,15,1),
(35,9,1),(35,17,1),
(36,10,1),
(37,11,1),
(38,10,1),(38,11,1),(38,18,1),
(39,10,1),(39,18,1),
(40,11,1),(40,20,1),
(41,14,1),
(42,15,1),(42,14,1),
(43,15,1),(43,16,1),
(44,14,1),(44,17,1),
(45,14,1),(45,15,1),(45,16,1),
(46,19,1),(46,20,1),
(47,18,1),(47,20,1),
(48,17,1),(48,18,1),
(49,18,1),(49,19,1),(49,20,1),
(50,17,1),(50,18,1),(50,20,1);
