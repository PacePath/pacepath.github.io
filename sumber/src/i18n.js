/* ===== PacePath: bahasa / language (ID, EN) =====
   Teks aplikasi ditulis dalam Bahasa Indonesia. Saat bahasa Inggris dipilih, teks di layar
   diterjemahkan lewat kamus di bawah. Teks yang diketik pengguna (catatan, nama, rute) tidak diubah. */
const LKEY='pacepath.lang';
let LANG='id';
try{const l=localStorage.getItem(LKEY);if(l==='id'||l==='en')LANG=l;else LANG=String(navigator.language||'id').toLowerCase().startsWith('id')?'id':'en';}catch(e){}
const LOC={
  id:{d:['Sen','Sel','Rab','Kam','Jum','Sab','Min'],dl:['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'],m:['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'],ms:['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'],tag:'id-ID'},
  en:{d:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],dl:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],m:['January','February','March','April','May','June','July','August','September','October','November','December'],ms:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],tag:'en-US'}
};
const isEN=()=>LANG==='en';
const NUMLOC=()=>LOC[LANG].tag;

const EN_D={
/* kutipan & umum */
"Langkah kecil tetap dihitung.":"Small steps still count.",
"Konsisten lebih penting daripada cepat.":"Consistency beats speed.",
"Catat sekarang, bangga nanti.":"Log it now, be proud later.",
"Istirahat juga bagian dari program.":"Rest is part of the program too.",
"Mulai pelan, selesaikan dengan senyum.":"Start slow, finish with a smile.",
"Sepatu sudah siap? Jejak berikutnya menunggumu.":"Shoes ready? Your next path is waiting.",
"Hari ini cukup lebih baik sedikit dari kemarin.":"Today, just be a little better than yesterday.",
"Lari":"Run","Jalan kaki":"Walk","Bersepeda":"Cycling","Latihan kekuatan":"Strength training","Peregangan":"Stretching","Berenang":"Swimming","Aktivitas lain":"Other activity",
"Jenis latihan":"Workout type","Seluruh tubuh":"Full body","Tubuh atas":"Upper body","Tubuh bawah":"Lower body","Inti":"Core","Jenis peregangan":"Stretch type","Pemanasan":"Warm-up","Pendinginan":"Cool-down","Yoga":"Yoga","Mobilitas":"Mobility","Nama aktivitas":"Activity name",
"Ringan":"Light","Sedang":"Moderate","Berat":"Hard",
"Hari ini":"Today","Kemarin":"Yesterday",
"Pace rata-rata":"Average pace","Kecepatan rata-rata":"Average speed","Pace per 100 m":"Pace per 100 m","Pace":"Pace","Kecepatan":"Speed",
"Penyimpanan di perangkat ini tidak tersedia. Data hanya bertahan selama halaman terbuka.":"Storage is unavailable on this device. Data only lasts while the page is open.",
"Contoh catatan: angin cukup kencang.":"Example note: quite windy.",
"Keliling kompleks":"Around the neighborhood","Taman kota":"City park","Lari santai":"Easy run","Jalan santai":"Casual walk","Badminton":"Badminton",
"sesi per minggu":"sessions per week","km per minggu":"km per week","menit per minggu":"minutes per week","per minggu":"per week",
"Langkah pertama":"First step","Catat 1 latihan":"Log 1 workout","Tiga hari beruntun":"Three-day streak","Berlatih 3 hari berturut-turut":"Train 3 days in a row","Total jarak 10 km":"10 km total","Total jarak 50 km":"50 km total","Serba bisa":"All-rounder","Coba 3 jenis aktivitas":"Try 3 kinds of activity","Target tercapai":"Goal reached","Capai satu target mingguan":"Hit one weekly goal","Konsisten 4 minggu":"Consistent for 4 weeks",
"Dialog":"Dialog","Batal":"Cancel","Dihitung":"Computed","Dicatat":"Logged","Contoh":"Sample","Tanpa durasi atau jarak":"No duration or distance",
"Selamat pagi":"Good morning","Selamat siang":"Good afternoon","Selamat sore":"Good evening","Selamat malam":"Good night",
", latihan selesai":", workout done",", hari istirahat":", rest day",", ada rencana latihan":", workout planned",
"Hari istirahat. Pulihkan diri dengan caramu sendiri.":"Rest day. Recover in your own way.",
"Tanpa target khusus":"No specific target","Mulai":"Start",
"Belum ada rencana untuk hari ini. Mau mencatat sesuatu atau menyusun program?":"No plan for today. Want to log something or build a program?",
"Selesai":"Done","Istirahat":"Rest","Belum":"Not yet","Bebas":"Free","dari":"of","sesi":"sessions","km":"km","menit":"minutes",
"Lari minggu ini:":"Running this week:","Seluruh program":"Whole program","Race Day":"Race Day","· target":"· target",
"Belum ada target mingguan. Tentukan sendiri jumlah sesi, jarak, atau durasi per minggu.":"No weekly goals yet. Set your own sessions, distance or duration per week.",
"Atur target":"Set goals","Tercapai":"Reached","Target utama":"Main goal","Target minggu ini tercapai. Kerja bagus!":"This week's goal is reached. Great work!","Sisa":"Left",
"hari beruntun":"day streak",
"Ringkasan menunggu disimpan":"Summary waiting to be saved","Latihan sedang berjalan":"Workout in progress",
"Kamu melihat data contoh.":"You are viewing sample data.","Semuanya berlabel “Contoh” dan tidak bercampur dengan latihan sungguhan.":"Everything is labelled “Sample” and never mixes with your real workouts.","Hapus data contoh":"Delete sample data",
"Minggu ini":"This week","Program Half Marathon":"Half Marathon program","Target mingguan":"Weekly goals","Lihat":"View","Atur":"Set",
"Total minggu ini dihitung otomatis dari catatanmu.":"This week's totals are computed automatically from your log.",
"Mulai latihan":"Start workout","Catat latihan":"Log workout","Lihat riwayat":"View history","Terakhir dicatat":"Recently logged",
"Belum ada latihan.":"No workouts yet.","Yuk catat latihan pertamamu. Sekali jalan kaki 10 menit pun layak dicatat.":"Log your first workout. Even a 10-minute walk is worth recording.","Catat latihan pertama":"Log your first workout",
"Belum diisi":"Not filled in","Tanggal":"Date","Durasi":"Duration","Jarak":"Distance","Pace / kecepatan":"Pace / speed","Dihitung otomatis jika durasi dan jarak terisi":"Computed automatically when duration and distance are filled in",
"Langkah":"Steps","Intensitas":"Intensity","Kalori":"Calories","Belum diisi. PacePath tidak memperkirakan kalori.":"Not filled in. PacePath does not estimate calories.",
"Rute":"Route","Belum diisi. Versi web ini tidak merekam GPS.":"Not filled in. This web version does not record GPS.","Catatan":"Notes","Tidak ada catatan":"No notes","Sumber":"Source",
"Diimpor dari checklist Excel. Jarak sesuai rencana, bukan hasil ukur.":"Imported from the Excel checklist. Distance follows the plan, it is not measured.",
"Pencatat waktu":"Timer","Diisi manual":"Entered manually",
"Ini data contoh untuk demo, bukan latihan sungguhan.":"This is sample data for demo, not a real workout.",
"kamu yang mengisi ·":"entered by you ·","dihitung aplikasi":"computed by the app","Hapus":"Delete","Edit":"Edit","Detail latihan":"Workout details","Hapus latihan ini?":"Delete this workout?","akan dihapus dari riwayat.":"will be removed from history.",
"Latihan dihapus.":"Workout deleted.","Urungkan":"Undo","Latihan dikembalikan.":"Workout restored.","Edit latihan":"Edit workout",". Ubah data yang perlu, lalu simpan.":". Change what you need, then save.","Simpan perubahan":"Save changes","Perubahan disimpan.":"Changes saved.",
"isi yang kamu tahu":"fill in what you know","jam":"hours","detik":"seconds","jika ada":"if any","mis. 400":"e.g. 400","mis. 5,2":"e.g. 5.2","Jumlah langkah":"Step count","opsional":"optional","mis. 6500":"e.g. 6500","pilih atau ketik":"pick or type","mis. Badminton":"e.g. Badminton",
"opsional, ketuk lagi untuk batal":"optional, tap again to clear",
"Isi jika kamu tahu angkanya dari jam tangan atau aplikasi lain. PacePath tidak memperkirakan kalori.":"Fill in only if you know it from a watch or another app. PacePath does not estimate calories.",
"Versi web ini tidak merekam GPS. Tulis nama rute atau area sendiri.":"This web version does not record GPS. Type a route or area name yourself.",
"Simpan":"Save","Pilih tanggal latihan.":"Pick the workout date.","Tanggal tidak boleh di masa depan. Pilih hari ini atau sebelumnya.":"The date cannot be in the future. Pick today or earlier.",
"Isi durasi dengan angka bulat, misalnya 32 menit.":"Enter duration as whole numbers, for example 32 minutes.","Durasi jam terlalu besar. Periksa kembali angkanya.":"Hours look too large. Please check the numbers.",
"Jarak harus lebih dari 0.":"Distance must be more than 0.","Langkah harus berupa angka bulat antara 0 dan 200.000.":"Steps must be a whole number between 0 and 200,000.","Kalori harus berupa angka antara 0 dan 20.000.":"Calories must be a number between 0 and 20,000.",
"Isi minimal durasi atau jarak supaya latihan bisa disimpan.":"Fill in at least duration or distance so the workout can be saved.",
"Dihitung otomatis":"Computed automatically","dihitung otomatis jika durasi dan jarak diisi.":"computed automatically when duration and distance are filled in.",
"Periksa lagi angkanya":"Check the numbers again","Tetap simpan":"Save anyway","Perbaiki":"Fix it",
"Jeda":"Pause","Lanjutkan":"Resume","Siap mulai":"Ready to start","Sedang berjalan":"Running","Dijeda":"Paused","Batalkan sesi ini":"Cancel this session",
"Pencatat tetap akurat walau layar dikunci sebentar. Kamu bisa menyunting hasilnya sebelum disimpan.":"The timer stays accurate even if the screen locks briefly. You can edit the result before saving.",
"Latihan selesai. Periksa ringkasannya.":"Workout finished. Check the summary.","Latihan sedang dicatat.":"A workout is being recorded.","Pilih aktivitas, lalu mulai pencatat waktu atau isi sendiri.":"Pick an activity, then start the timer or fill it in yourself.","Isi manual":"Manual entry",
"Ringkasan latihan":"Workout summary","Periksa dan sunting sebelum disimpan. Kolom kosong berarti datanya belum ada.":"Check and edit before saving. An empty field means no data yet.","Simpan latihan":"Save workout","Buang":"Discard",
"Pencatat waktu dimulai. Semangat!":"Timer started. You've got this!","Batalkan sesi ini?":"Cancel this session?","Waktu yang sudah berjalan tidak akan disimpan.":"The time elapsed so far will not be saved.","Batalkan sesi":"Cancel session","Lanjut latihan":"Keep going","Sesi dibatalkan.":"Session cancelled.",
"Jarak terpanjang untuk":"Longest distance for","Pace lari tercepat":"Fastest run pace","Jenis":"Type",
"Latihan tersimpan!":"Workout saved!","Latihan pertamamu sudah tercatat. Ini awal yang bagus.":"Your first workout is logged. A great start.","Satu jejak lagi untuk perjalananmu.":"One more footprint on your journey.","Dihitung dari catatanmu sebelumnya.":"Computed from your earlier entries.","Target tercapai:":"Goal reached:","Catat lagi":"Log another","Latihan tersimpan":"Workout saved",
"Jadwal":"Schedule","Target":"Goals","Dilewati":"Skipped","Belum dilakukan":"Not done yet","Direncanakan":"Planned","Hari istirahat":"Rest day","Pemulihan juga bagian dari program":"Recovery is part of the program","Belum ada rencana":"No plan yet","Ketuk untuk menambah":"Tap to add",
"hari lagi":"days to go","Hapus program ini":"Remove this program","Kembali ke minggu ini":"Back to this week",
"Ketuk sebuah hari untuk mengubah rencana, menjadwalkan ulang, atau menandainya sebagai istirahat. PacePath tidak memberi target latihan medis secara otomatis.":"Tap a day to edit the plan, reschedule it, or mark it as rest. PacePath does not set medical training targets for you.",
"Ubah":"Edit","Belum ada target.":"No goals yet.","Target itu fleksibel: pilih jumlah sesi, jarak, durasi, atau jenis aktivitas tertentu.":"Goals are flexible: pick sessions, distance, duration or a specific activity type.","Tambah target":"Add goal",
"Target ini kamu yang menentukan. PacePath tidak memberi saran target medis. Untuk kebutuhan kesehatan, tanyakan tenaga kesehatan.":"You set these goals yourself. PacePath gives no medical goal advice. For health needs, ask a health professional.",
"Program":"Program","Susun jadwal mingguan dan target yang sesuai dengan dirimu.":"Build a weekly schedule and goals that fit you.",
"Edit rencana":"Edit plan","Jadwalkan ulang":"Reschedule","Batalkan status dilewati":"Undo skipped","Tandai dilewati":"Mark as skipped","Tandai sebagai istirahat":"Mark as rest day","Hapus rencana":"Delete plan","Ganti dengan rencana latihan":"Replace with a workout plan","Batalkan hari istirahat":"Undo rest day","Tambah rencana latihan":"Add workout plan","Catat latihan untuk tanggal ini":"Log a workout for this date","Rencana:":"Plan:","Atur hari":"Manage day",
"Ditandai dilewati.":"Marked as skipped.","Status dilewati dibatalkan.":"Skipped status removed.","Ditandai sebagai hari istirahat.":"Marked as a rest day.","Hari istirahat dibatalkan.":"Rest day removed.","Rencana dihapus.":"Plan deleted.","Hapus rencana ini?":"Delete this plan?",
"Hanya tanggal ini":"This date only","Semua":"All","Tambah rencana":"Add plan","Jenis aktivitas":"Activity type","Nama rencana":"Plan name","Target durasi":"Duration goal","Target jarak":"Distance goal","Ulangi setiap":"Repeat every","Simpan rencana":"Save plan","Rencana latihan":"Workout plan",
"Target durasi harus berupa angka bulat 1 sampai 600 menit.":"Duration goal must be a whole number from 1 to 600 minutes.","Target jarak harus berupa angka lebih dari 0 dan maksimal 500 km.":"Distance goal must be more than 0 and at most 500 km.","Rencana disimpan.":"Plan saved.",
"ke tanggal lain. Hanya tanggal ini yang berubah.":"to another date. Only this date changes.","Pindah ke tanggal":"Move to date","Pindahkan":"Move","Pilih tanggal tujuan.":"Pick a target date.","Pilih tanggal yang berbeda dari tanggal awal.":"Pick a date different from the original.","Timpa rencana di tanggal itu?":"Overwrite the plan on that date?","Tanggal tujuan sudah punya rencana. Rencana lama akan diganti.":"The target date already has a plan. The old plan will be replaced.","Timpa":"Overwrite",
"Ubah target":"Edit goal","Target dihitung per minggu, Senin sampai Minggu.":"Goals are counted per week, Monday to Sunday.","Jenis target":"Goal type","Jumlah sesi":"Number of sessions","Jarak (km)":"Distance (km)","Durasi (menit)":"Duration (minutes)","Sesi jenis aktivitas tertentu":"Sessions of a specific activity","Angka target":"Target value","Simpan target":"Save goal","Isi angka target lebih dari 0.":"Enter a target value above 0.","Jumlah sesi harus berupa angka bulat.":"Number of sessions must be a whole number.","Target disimpan.":"Goal saved.",
"Daftar":"List","Kalender":"Calendar","Kemajuan":"Progress","Semua tanggal":"All dates","Bulan ini":"This month","Pilih tanggal":"Custom dates","Dari":"From","Sampai":"To",
"Riwayat masih kosong.":"History is still empty.","Catat latihan pertama dan jejakmu akan muncul di sini.":"Log your first workout and your path will appear here.","Catat latihan pertamamu dan jejakmu akan muncul di sini.":"Log your first workout and your path will appear here.","Tidak ada latihan yang cocok.":"No matching workouts.","Coba ubah filter jenis aktivitas atau rentang tanggal.":"Try changing the activity or date filter.","Hapus filter":"Clear filters","Riwayat":"History","Lihat semua latihan dan kemajuanmu.":"See all your workouts and progress.",
"Belum ada latihan tercatat di tanggal ini.":"No workouts logged on this date.","Titik berwarna = latihan tercatat · cincin = rencana":"Colored dot = logged workout · ring = plan",
"sama dengan minggu lalu":"same as last week","dari minggu lalu":"vs last week","Sesi":"Sessions","Pace lari":"Run pace","minggu":"weeks","Grafik":"Chart","data yang kamu isi ·":"data you entered ·","hasil hitungan aplikasi":"computed by the app",
"Catat minimal 2 lari yang diisi durasi dan jaraknya untuk melihat grafik pace.":"Log at least 2 runs with duration and distance to see the pace chart.","(minggu ini)":"(this week)","Belum ada data pada rentang ini. Catat latihan agar grafik terisi.":"No data in this range yet. Log workouts to fill the chart.","Label bawah = tanggal awal minggu. Ketuk batang untuk melihat angkanya.":"Bottom label = week start date. Tap a bar to see its value.",
"Setiap hari":"Every day","Waktunya latihan":"Time to train","Belum ada pengingat. Notifikasi baru dikirim setelah kamu setuju.":"No reminders yet. Notifications are only sent after you agree.",
"Profilmu":"Your profile","Ubah nama":"Change name","Tambah nama":"Add name","Ringkasan":"Summary","km total":"total km","hari aktif":"active days","Hanya dari latihan sungguhanmu, tanpa data contoh.":"From your real workouts only, no sample data.","Lencana":"Badges","Diraih":"Earned","Lencana dihitung otomatis dari latihan sungguhan. Tujuannya menyemangati, bukan menilai.":"Badges are computed automatically from real workouts. They are meant to motivate, not judge.",
"Tampilan dan suara":"Look and sound","Otomatis":"Auto","Terang":"Light","Gelap":"Dark","Suara dan getar saat mulai dan selesai":"Sound and vibration on start and finish","Hanya bunyi singkat, tanpa notifikasi.":"Just a short beep, no notification.","Pengingat":"Reminders","Tambah":"Add",
"Pengingat berbunyi saat PacePath terbuka. Notifikasi sistem hanya dikirim bila kamu mengizinkannya, dan aplikasi web tidak bisa mengingatkan saat tertutup. Untuk itu, pakai alarm bawaan ponsel. Status:":"Reminders ring while PacePath is open. System notifications are only sent if you allow them, and a web app cannot remind you when closed. For that, use your phone's built-in alarm. Status:",
"belum diatur":"not set","notifikasi diizinkan":"notifications allowed","notifikasi ditolak, hanya di dalam aplikasi":"notifications denied, in-app only","hanya di dalam aplikasi":"in-app only","Uji pengingat sekarang":"Test reminder now",
"Data dan privasi":"Data and privacy","Data tersimpan di perangkat ini. Salinannya hanya dikirim ke server PacePath (Supabase) jika kamu masuk untuk sinkronisasi.":"Data is stored on this device. A copy is only sent to the PacePath server (Supabase) if you sign in to sync.","Izin lokasi tidak diminta. Izin notifikasi hanya diminta saat kamu menyalakan pengingat.":"Location permission is never requested. Notification permission is only asked when you turn on a reminder.",
"Ekspor data (salin JSON atau CSV)":"Export data (copy JSON or CSV)","Pulihkan dari hasil ekspor":"Restore from an export","Hapus semua data saya":"Delete all my data","Pencatat dan pendamping latihan harianmu. Versi 1.0":"Your daily workout logger and companion. Version 1.0",
"PacePath bukan alat medis dan tidak menggantikan saran tenaga kesehatan. Tips: buka tautan ini di Chrome Android, lalu pilih menu ⋮ → Tambahkan ke layar utama agar terbuka seperti aplikasi.":"PacePath is not a medical tool and does not replace advice from a health professional. Tip: open this link in Chrome on Android, then choose menu ⋮ → Add to Home screen to open it like an app.",
"Siapa namamu?":"What's your name?","Dipakai untuk sapaan di Beranda. Boleh dikosongkan.":"Used for the greeting on Home. You can leave it empty.","Nama panggilan":"Nickname","Nama":"Name","Nama disimpan.":"Name saved.",
"Izinkan pengingat?":"Allow reminders?","PacePath hanya mengingatkan jika kamu setuju.":"PacePath only reminds you if you agree.","Pengingat akan muncul di dalam aplikasi saat terbuka. Jika kamu mengizinkan notifikasi, browser juga bisa menampilkannya sebagai notifikasi. Kamu bisa mematikan pengingat kapan saja.":"Reminders appear inside the app while it is open. If you allow notifications, the browser can also show them as notifications. You can turn reminders off at any time.","Izinkan notifikasi":"Allow notifications","Hanya di dalam aplikasi":"In-app only","Nanti saja":"Maybe later","Izin notifikasi":"Notification permission",
"Notifikasi tidak diizinkan. Pengingat tetap tampil di dalam aplikasi.":"Notifications not allowed. Reminders still show inside the app.","Ubah pengingat":"Edit reminder","Pengingat baru":"New reminder","Latihan":"Workout","Pesan":"Message","Jam":"Time","Hari":"Days","Simpan pengingat":"Save reminder","Pilih jam pengingat.":"Pick a reminder time.","Pilih minimal satu hari.":"Pick at least one day.","Pengingat disimpan.":"Reminder saved.",
"Beri tubuhmu waktu untuk pulih.":"Give your body time to recover.","Sepatu sudah siap?":"Shoes ready?",
"Ekspor data":"Export data","Salin teks di bawah, lalu tempel ke catatan, email, atau berkas di perangkatmu. JSON bisa dipulihkan lagi di PacePath, CSV bisa dibuka di spreadsheet.":"Copy the text below, then paste it into a note, an email or a file on your device. JSON can be restored in PacePath, CSV opens in a spreadsheet.","Tutup":"Close","Salin":"Copy","Data disalin ke papan klip.":"Data copied to the clipboard.","Tidak bisa menyalin otomatis. Tekan lama teks, pilih semua, lalu salin.":"Could not copy automatically. Long-press the text, select all, then copy.",
"Pulihkan data":"Restore data","Tempel teks JSON hasil ekspor PacePath. Semua data saat ini akan diganti.":"Paste the JSON text exported from PacePath. All current data will be replaced.","Periksa dan pulihkan":"Check and restore","Teks bukan JSON yang valid. Pastikan seluruh hasil ekspor tertempel, dari { sampai }.":"The text is not valid JSON. Make sure the whole export is pasted, from { to }.","Data tidak dikenali. Gunakan hasil ekspor JSON dari PacePath.":"Data not recognized. Use a JSON export from PacePath.","Ganti semua data?":"Replace all data?","Pulihkan":"Restore",
"Hapus semua data?":"Delete all data?","Semua latihan, program, target, dan pengingat di perangkat ini akan dihapus permanen. Tindakan ini tidak bisa diurungkan. Ekspor dulu jika perlu.":"All workouts, programs, goals and reminders on this device will be permanently deleted. This cannot be undone. Export first if needed.","Ketik HAPUS untuk melanjutkan":"Type HAPUS to continue","Hapus semuanya":"Delete everything","Hapus semua data":"Delete all data","Ketik HAPUS dulu untuk memastikan.":"Type HAPUS first to confirm.","Semua data sudah dihapus.":"All data has been deleted.",
"Beralih ke tema terang":"Switch to light theme","Beralih ke tema gelap":"Switch to dark theme","Ganti tema":"Change theme",
"Selamat datang di PacePath":"Welcome to PacePath","Catat latihan, pantau kemajuan, dan tetap konsisten. Mudah untuk pemula.":"Log workouts, track progress and stay consistent. Easy for beginners.","Data tersimpan di perangkat ini. Sinkronisasi antarperangkat bersifat opsional.":"Data is stored on this device. Syncing across devices is optional.","Isi hanya data yang kamu punya. Tidak ada yang dikarang aplikasi.":"Fill in only what you have. The app never makes anything up.","Jadwal Half Marathon sudah terpasang. Kamu bisa mengubah atau menghapusnya kapan saja.":"Your Half Marathon schedule is already set up. You can edit or remove it at any time.","Selamat datang":"Welcome",
"Hapus program Half Marathon?":"Remove the Half Marathon program?","Pilih apa yang dihapus. Catatan latihan yang kamu isi sendiri tidak ikut terhapus.":"Choose what to remove. Workouts you logged yourself are kept.","Hapus jadwalnya saja":"Remove the schedule only","Hapus jadwal dan catatan hasil impor":"Remove schedule and imported records","Hapus program":"Remove program","Program dihapus.":"Program removed.",
"Hapus data contoh?":"Delete sample data?","Latihan, program, dan target berlabel “Contoh” akan dihapus. Data sungguhanmu tidak ikut terhapus.":"Workouts, programs and goals labelled “Sample” will be deleted. Your real data is kept.","Data contoh dihapus.":"Sample data deleted.",
"Selesaikan atau batalkan sesi yang berjalan dulu.":"Finish or cancel the running session first.","Buang ringkasan ini?":"Discard this summary?","Latihan yang barusan dicatat tidak akan disimpan.":"The workout you just recorded will not be saved.","Ringkasan dibuang.":"Summary discarded.","Hapus target ini?":"Delete this goal?","Target dihapus.":"Goal deleted.","Hapus pengingat ini?":"Delete this reminder?","Pengingat tidak akan berbunyi lagi.":"This reminder will no longer ring.","Pengingat dihapus.":"Reminder deleted.","Pengingat aktif.":"Reminder on.","Pengingat dimatikan.":"Reminder off.","Program Half Marathon dari Excelmu sudah dipasang.":"Your Half Marathon program from Excel has been installed.",
"Menu utama":"Main menu","Beranda":"Home","Catat":"Log","Profil":"Profile","Minggu ini baru berjalan":"This week is only in progress","dari 7 hari, jadi angkanya masih bertambah.":"of 7 days, so the numbers are still growing.",
"PacePath membutuhkan JavaScript. Aktifkan JavaScript di browsermu.":"PacePath needs JavaScript. Please enable JavaScript in your browser.",
"Grafik batang":"Bar chart","Grafik garis":"Line chart",
/* fitur baru */
"Bahasa":"Language","Pilih bahasa tampilan aplikasi.":"Choose the app display language.","Ganti bahasa":"Change language",
"Level pelari":"Runner level","Jejak 12 minggu":"12-week trail","Makin gelap makin banyak menit latihan. Dihitung dari catatanmu.":"Darker means more training minutes. Computed from your log.","Kembali ke atas":"Back to top",
"Pemula":"Rookie","Pejalan semangat":"Eager walker","Pelari santai":"Easy runner","Pelari tangguh":"Strong runner","Pelari andal":"Reliable runner","Pelari elit":"Elite runner","Legenda jalanan":"Road legend","level":"level",
"Level naik dari total jarak lari, jalan, dan sepeda yang kamu catat.":"Levels rise with the total distance you log for running, walking and cycling.",
"Teruskan! Kamu mencapai level tertinggi.":"Keep going! You reached the top level.",
"Hari ini!":"Today!","Rasanya bagaimana? Cuaca? Sepatu baru?":"How did it feel? Weather? New shoes?","Minggu sebelumnya":"Previous week","Minggu berikutnya":"Next week","Filter jenis aktivitas":"Filter by activity type","Bulan sebelumnya":"Previous month","Bulan berikutnya":"Next month","Metrik grafik":"Chart metric","Rentang minggu":"Week range","Hapus pengingat":"Delete reminder","Tutup pengingat":"Dismiss reminder","Data ekspor":"Export data","7 hari terakhir":"Last 7 days","30 hari terakhir":"Last 30 days","4 minggu":"4 weeks","8 minggu":"8 weeks","12 minggu":"12 weeks","Grafik jarak":"Distance chart","Grafik durasi":"Duration chart","Grafik sesi":"Sessions chart","Grafik pace":"Pace chart","Catat untuk tanggal ini":"Log for this date","Minggu bersemangat":"Active week","3 sesi dalam satu minggu":"3 sessions in one week","10 kilometer":"10 kilometers","50 kilometer":"50 kilometers","Minimal 1 sesi per minggu, 4 minggu beruntun":"At least 1 session a week, 4 weeks in a row","Lari pagi":"Morning run","Bantuan":"Help",
"Sinkronisasi antarperangkat":"Sync across devices","Ingin data yang sama di ponsel dan laptop? Hubungkan akun Supabase gratis milikmu sendiri. Datamu hanya ada di perangkatmu dan di akunmu.":"Want the same data on your phone and laptop? Connect your own free Supabase account. Your data only lives on your devices and in your account.","Siapkan sinkronisasi":"Set up sync","Masuk agar latihanmu muncul juga di perangkat lain.":"Sign in so your workouts also appear on your other devices.","Masuk atau daftar":"Sign in or sign up","Ubah server sinkronisasi":"Change sync server","Sinkronkan sekarang":"Sync now","Keluar dari akun sinkronisasi":"Sign out of the sync account","Belum pernah disinkronkan.":"Never synced yet.","Menyinkronkan...":"Syncing...",
"Server sinkronisasi":"Sync server","Tempel alamat proyek dan kunci publik (anon) dari Supabase: Project Settings, lalu API. Kunci ini memang publik; datamu dilindungi login dan aturan keamanan di tabel.":"Paste the project URL and the public (anon) key from Supabase: Project Settings, then API. This key is public by design; your data is protected by login and the table's security rules.","Lanjut":"Continue","Alamat harus diawali https:// dan berasal dari Supabase.":"The URL must start with https:// and come from Supabase.","Kunci terlalu pendek. Salin seluruh anon public key.":"The key is too short. Copy the whole anon public key.",
"Masuk untuk sinkronisasi":"Sign in to sync","Pakai email dan kata sandi yang kamu buat untuk PacePath. Belum punya akun? Pilih Daftar.":"Use the email and password you create for PacePath. No account yet? Choose Sign up.","Email":"Email","Kata sandi":"Password","Daftar":"Sign up","Masuk":"Sign in","Isi email yang valid.":"Enter a valid email.","Kata sandi minimal 6 karakter.":"Password must be at least 6 characters.","Memproses...":"Working...",
"Berhasil masuk. Menyinkronkan...":"Signed in. Syncing...","Data dari perangkat lain sudah digabung.":"Data from your other device has been merged.","Sinkronisasi selesai.":"Sync complete.","Keluar dari akun sinkronisasi?":"Sign out of the sync account?","Data di perangkat ini tetap ada, tetapi tidak lagi disinkronkan dengan akunmu.":"Data on this device stays, but it will no longer sync with your account.","Keluar":"Sign out","Sudah keluar dari akun sinkronisasi.":"Signed out of the sync account.",
"Tidak ada koneksi internet. Data tetap aman di perangkat dan akan disinkronkan nanti.":"No internet connection. Your data is safe on this device and will sync later.","Akun dibuat. Cek email untuk konfirmasi, lalu masuk.":"Account created. Check your email to confirm, then sign in.","Email atau kata sandi salah.":"Wrong email or password.","Email ini sudah terdaftar. Pilih Masuk.":"This email is already registered. Choose Sign in.","Tabel pacepath_data belum dibuat di Supabase. Jalankan SQL yang ada di panduan.":"The pacepath_data table has not been created in Supabase. Run the SQL from the guide.","Sesi berakhir atau ditolak. Coba keluar lalu masuk lagi.":"Session expired or denied. Try signing out and in again.","Jika sinkronisasi aktif, data di akunmu ikut terhapus.":"If syncing is on, the data in your account is deleted too.",
/* versi 2 */
"Istirahat":"Rest","Isi manual":"Manual entry","Buka pencatat":"Open timer","Pulihkan diri dengan caramu sendiri.":"Recover in your own way.","Mulai sesi bebas, atau susun jadwal di Program.":"Start a free session, or build a schedule in Program.",
"Punya target half marathon?":"Training for a half marathon?","Pasang jadwal 30 minggu: lari, interval, latihan kekuatan, dan tapering sampai hari lomba.":"Install a 30-week schedule: runs, intervals, strength work and a taper up to race day.","Pasang program":"Install program","Menuju Race Day":"On the way to Race Day","hari menuju lomba":"days until race day","Buka di jadwal":"Open in schedule","Pilih minggu program":"Pick a program week",
"Ganti tanggal lomba":"Change race date","Jadwal 30 minggu yang dihitung mundur dari tanggal lombamu.":"A 30-week schedule counted back from your race date.","Tanggal lomba":"Race date","Jadwal dihitung mundur 30 minggu dari tanggal ini, dan bisa diganti nanti.":"The schedule counts back 30 weeks from this date, and you can change it later.","sama":"same","mnt":"min","Pasang program half marathon":"Install half marathon program","Seluruh jadwal program ikut bergeser. Latihan yang sudah dicatat tidak berubah.":"The whole program schedule moves with it. Workouts you already logged stay as they are.","204 sesi dalam 30 minggu. Rencana yang sudah kamu buat sendiri tidak ditimpa.":"204 sessions over 30 weeks. Plans you made yourself are not overwritten.","Geser jadwal":"Move schedule","Pasang":"Install","Pilih tanggal setelah hari ini.":"Pick a date after today.",
"Ketuk sebuah hari untuk mengubah rencana, menjadwalkan ulang, atau menandainya sebagai istirahat.":"Tap a day to edit the plan, reschedule it, or mark it as rest.",
"Unduh":"Download","Berkas diunduh.":"File downloaded.","Unduhan tidak didukung di sini. Pakai tombol Salin.":"Downloads are not supported here. Use Copy instead.","Unduh sebagai berkas atau salin teksnya. JSON bisa dipulihkan lagi di PacePath, CSV bisa dibuka di spreadsheet.":"Download it as a file or copy the text. JSON can be restored in PacePath, CSV opens in a spreadsheet.","Pilih berkas JSON hasil ekspor PacePath, atau tempel teksnya. Semua data saat ini akan diganti.":"Choose a JSON file exported from PacePath, or paste its text. All current data will be replaced.","Pilih berkas":"Choose file","Tempel JSON di sini":"Paste JSON here",
"Ekspor data (JSON atau CSV)":"Export data (JSON or CSV)","Pencatat dan pendamping latihan harianmu. Versi 2.0":"Your daily workout logger and companion. Version 2.0","PacePath bukan alat medis dan tidak menggantikan saran tenaga kesehatan.":"PacePath is not a medical tool and does not replace advice from a health professional.","Halaman depan PacePath":"PacePath front page",
"Catat latihan, ikuti jadwal, dan lihat sejauh apa kamu sudah melangkah.":"Log workouts, follow a schedule, and see how far you have come.","Mau mulai dari mana?":"Where do you want to start?","Program half marathon":"Half marathon program","Jadwal kosong":"Empty schedule","Catat latihan bebas dan susun rencanamu sendiri.":"Log workouts freely and build your own plan.","Sudah punya akun? Masuk":"Already have an account? Sign in","Lihat dengan data contoh":"See it with sample data",
"Layar penuh":"Full screen","Keluar dari layar penuh":"Exit full screen","Mode contoh: semua angka rekaan.":"Sample mode: every number is made up.","Pakai datamu sendiri":"Use your own data","Pilih minggu":"Pick a week",
"Login email dimatikan di Supabase. Nyalakan Authentication, Sign In / Providers, Email.":"Email login is turned off in Supabase. Turn on Authentication, Sign In / Providers, Email.",
"Ketuk satu kotak untuk melihat harinya.":"Tap a square to see that day.","tidak ada latihan":"no workout","Aktivitas luar ruang":"Outdoor activity","Jenis permainan":"Game type","Tunggal":"Singles","Ganda":"Doubles","Latihan teknik":"Drills","Hiking":"Hiking","Kemah":"Camping","Dibanding catatanmu":"Against your own log","Dicatat dengan pencatat waktu.":"Recorded with the timer.","Diisi manual.":"Entered manually.","Bagikan":"Share","Latihan sebelumnya":"Previous workout","Latihan berikutnya":"Next workout","Latihan sejenis":"Similar workouts","Gambar hasil latihan diunduh.":"Workout image downloaded.","Gambar tidak bisa dibuat di browser ini.":"This browser cannot create the image.","Ikon = latihan tercatat · cincin = rencana":"Icon = logged workout · ring = plan","Terakhir kali":"Last time","Belum ada catatan untuk olahraga ini. Yang pertama akan muncul di sini.":"Nothing logged for this sport yet. Your first one will show up here.","Tampilan":"Appearance","Suara":"Sound","Matikan semua":"Mute all","Nyalakan":"Turn on","Nyalakan suara":"Turn sound on","Matikan suara":"Turn sound off","Suara dimatikan.":"Sound off.","Suara dinyalakan.":"Sound on.","Musik latar":"Background music","Diputar saat aplikasi dibuka, berhenti saat pencatat waktu berjalan.":"Plays when the app opens, stops while the timer is running.","Musik":"Music","Matikan musik":"Turn music off","Nyalakan musik":"Turn music on","Ketuk untuk mulai":"Tap to start","Masuk tanpa musik":"Enter without music","Punya tanggal lomba?":"Got a race date?","Susun jadwal 30 minggu":"Build a 30-week schedule","Efek suara dan getar":"Sound effects and vibration","Bunyi singkat saat mengetuk, menyimpan, dan mencapai target.":"Short sounds when you tap, save, and reach a goal.","Volume":"Volume","Sedikit":"Less","latihan":"workouts","Banyak":"More","Tema":"Theme","kkal":"kcal"
};

/* pola untuk teks dinamis */
const EN_P=[
  [/^(.+) \(minggu ini\)$/,(m,a)=>a+' (this week)'],
  [/^([+−][\d.,]+) (sesi|mnt|km)$/,(m,a,b)=>a+' '+({sesi:'sessions',mnt:'min',km:'km'}[b])],
  [/^Selamat (pagi|siang|sore|malam),\s*$/,(m,a)=>'Good '+({pagi:'morning',siang:'afternoon',sore:'evening',malam:'evening'}[a])+','],
  [/^Program dipasang\. Lomba: (.+)\.$/,(m,a)=>'Program installed. Race: '+a+'.'],
  [/^([\d.,]+) km lari$/,(m,a)=>a+' km of running'],
  [/^terjauh ([\d.,]+) km$/,(m,a)=>'longest '+a+' km'],
  [/^(\d+) dari (\d+) sesi selesai$/,(m,a,b)=>a+' of '+b+' sessions done'],
  [/^Target ([\d:–]+) \(pace (.+)\)\.$/,(m,a,b)=>'Target '+a+' (pace '+b+').'],
  [/^Terakhir disinkronkan: (.+)$/,(m,a)=>'Last synced: '+a],
  [/^Sinkronisasi gagal: (.+)$/,(m,a)=>'Sync failed: '+a],
  [/^Selamat (pagi|siang|sore|malam)([,!]?)$/,(m,a,b)=>'Good '+({pagi:'morning',siang:'afternoon',sore:'evening',malam:'night'}[a])+b],
  [/^(.+) dihitung otomatis jika durasi dan jarak diisi\.$/,(m,a)=>(trStr(a)||a)+' is computed automatically when duration and distance are filled in.'],
  [/^Rencana: (.+)$/,(m,a)=>'Plan: '+a],
  [/^Ulangi setiap (.+)$/,(m,a)=>'Repeat every '+a],
  [/^Lari minggu ini: (.+) dari (.+) km$/,(m,a,b)=>'Running this week: '+a+' of '+b+' km'],
  [/^Minggu ini: (.+) dari (.+)$/,(m,a,b)=>'This week: '+a+' of '+b.replace(' menit',' min').replace(' sesi',' sessions')],
  [/^(.+) dari (.+) sesi selesai · (.+) dilewati$/,(m,a,b,c)=>a+' of '+b+' sessions done · '+c+' skipped'],
  [/^Minggu (\d+) dari (\d+) · (.+)\. Target (.+) \(pace (.+)\)\.$/,(m,a,b,c,d,e)=>'Week '+a+' of '+b+' · '+c+'. Target '+d+' (pace '+e+').'],
  [/^(.+) pada (.+) akan dihapus dari riwayat\.$/,(m,a,b)=>(trStr(a)||a)+' on '+(trStr(b.charAt(0).toUpperCase()+b.slice(1))||b).toLowerCase()+' will be removed from history.'],
  [/^Sisa (.+) (km|menit|sesi) lagi\.$/,(m,a,b)=>a+' '+({km:'km',menit:'min',sesi:'sessions'}[b])+' left.'],
  [/^dari (.+) sesi$/,(m,a)=>'of '+a+' sessions'],
  [/^dari (.+) km$/,(m,a)=>'of '+a+' km'],
  [/^dari (.+) menit$/,(m,a)=>'of '+a+' min'],
  [/^Minggu (\d+)$/,(m,a)=>'Week '+a],
  [/^Minggu (\d+) dari (\d+)$/,(m,a,b)=>'Week '+a+' of '+b],
  [/^Minggu (\d+) · (.+)$/,(m,a,b)=>'Week '+a+' · '+b],
  [/^(\d+) hari lagi$/,(m,a)=>a+' days to go'],
  [/^(\d+) hari beruntun$/,(m,a)=>a+'-day streak'],
  [/^Dipindahkan ke (.+)\.$/,(m,a)=>'Moved to '+a+'.'],
  [/^Data dipulihkan: (\d+) latihan\.$/,(m,a)=>'Data restored: '+a+' workouts.'],
  [/^(\d+) latihan akan dipulihkan dan data saat ini diganti\.$/,(m,a)=>a+' workouts will be restored and current data replaced.'],
  [/^(.+) akan dihapus dari riwayat\.$/,(m,a)=>a+' will be removed from history.'],
  [/^(.+)\. Ubah data yang perlu, lalu simpan\.$/,(m,a)=>a+'. Change what you need, then save.'],
  [/^Rencana ini berulang setiap (.+)\. Mau menghapus yang mana\?$/,(m,a)=>'This plan repeats every '+a+'. Which one do you want to delete?'],
  [/^Pindahkan “(.+)” dari (.+) ke tanggal lain\. Hanya tanggal ini yang berubah\.$/,(m,a,b)=>'Move “'+a+'” from '+b+' to another date. Only this date changes.'],
  [/^Ada (\d+) isian yang perlu diperbaiki\. Lihat pesan berwarna merah di bawah\.$/,(m,a)=>a+' field(s) need fixing. See the red messages below.'],
  [/^Jarak harus berupa angka, misalnya (.+)\.$/,(m,a)=>'Distance must be a number, for example '+a+'.'],
  [/^Jarak terlalu besar\. Periksa satuan \((.+)\)\.$/,(m,a)=>'Distance is too large. Check the unit ('+a+').'],
  [/^Pace terlihat tidak biasa \((.+)\)\. Periksa kembali durasi dan jarak yang kamu isi\.$/,(m,a)=>'The pace looks unusual ('+a+'). Please re-check the duration and distance.'],
  [/^Angka terlalu besar untuk satu minggu\. Maksimal (.+)\.$/,(m,a)=>'Number is too large for one week. Maximum '+a+'.'],
  [/^(\d+) latihan · (.+)$/,(m,a,b)=>a+' workouts · '+b],
  [/^Lalu: (.+)$/,(m,a)=>'Last: '+a],
  [/^Istirahat · (.+)$/,(m,a)=>'Rest · '+a],
  [/^Latihan · (.+)$/,(m,a)=>'Workout · '+a],
  [/^Aktifkan pengingat (.+)$/,(m,a)=>'Turn on reminder '+a],
  [/^(\d+) sesi selesai · (\d+) dilewati$/,(m,a,b)=>a+' sessions done · '+b+' skipped'],
  [/^(\d+) sesi$/,(m,a)=>a+(a==='1'?' session':' sessions')],
  [/^(\d+) mnt$/,(m,a)=>a+' min'],
  [/^([\d.,]+) mnt$/,(m,a)=>a+' min'],
  [/^([\d.,]+) sesi$/,(m,a)=>a+' sessions'],
  [/^([\d.,]+) latihan$/,(m,a)=>a+(a==='1'?' workout':' workouts')],
  [/^dari (.+) sesi$/,(m,a)=>'of '+a+' sessions'],
  [/^dari (.+) km$/,(m,a)=>'of '+a+' km'],
  [/^dari (.+) menit$/,(m,a)=>'of '+a+' min'],
  [/^dari (.+)$/,(m,a)=>'of '+a],
  [/^(.+) dari minggu lalu$/,(m,a)=>a+' vs last week'],
  [/^Minggu ini baru berjalan (\d+) dari 7 hari, jadi angkanya masih bertambah\.$/,(m,a)=>'This week is '+a+' of 7 days in, so the numbers are still growing.'],
  [/^Lari minggu ini: (.+) km$/,(m,a)=>'Running this week: '+a+' km'],
  [/^Target tercapai: (.+)$/,(m,a)=>'Goal reached: '+a],
  [/^Jarak terpanjang untuk (.+)$/,(m,a)=>'Longest distance for '+(trStr(a.charAt(0).toUpperCase()+a.slice(1))||a).toLowerCase()],
  [/^(.+), latihan selesai$/,(m,a)=>a+', workout done'],
  [/^Level (\d+)$/,(m,a)=>'Level '+a],
  [/^(\d+) hari aktif$/,(m,a)=>a+' active days'],
  [/^Hari ini · (.+)$/,(m,a)=>'Today · '+a],
  [/^(.+) menit$/,(m,a)=>a+' min'],
  [/^(.+) jam$/,(m,a)=>a+' h'],
  [/^Hapus (.+)\?$/,(m,a)=>'Delete '+a+'?'],
  [/^Menuju level (.+)$/,(m,a)=>'Next level: '+a],
  [/^(.+) km lagi$/,(m,a)=>a+' km to go'],
  [/^(.+) km lagi menuju (.+)$/,(m,a,b)=>a+' km to '+trStr(b)],
  [/^Naik level: (.+)$/,(m,a)=>'Level up: '+trStr(a)],
  [/^(.+) \(dihitung\)$/,(m,a)=>a+' (computed)'],
  [/^(.+) km\/jam$/,(m,a)=>a+' km/h'],
  [/^(.+) kkal$/,(m,a)=>a+' kcal'],
  [/^mis\. (.+)$/,(m,a)=>'e.g. '+(trStr(a)||a)],
  [/^(\d+) j (\d+) mnt$/,(m,a,b)=>a+' h '+b+' min']
];
/* potongan teks di dalam kalimat (dipakai bila kalimat penuh tak ada di kamus) */
const EN_F=[
  [', ada rencana latihan',', workout planned'],[', latihan selesai',', workout done'],[', hari istirahat',', rest day'],['per minggu','per week'],['minggu ini','this week'],[' hari lagi',' days to go'],['hari ini','today'],[' menit',' min'],[' mnt',' min'],[' dtk',' s'],[' sesi',' sessions'],[' latihan',' workouts'],
  ['Minggu ini','This week'],['minggu lalu','last week'],['Senin','Monday'],['Selasa','Tuesday'],['Rabu','Wednesday'],['Kamis','Thursday'],['Jumat','Friday'],['Sabtu','Saturday']
];
const SKIPTAG={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,CANVAS:1,NOSCRIPT:0};
const ATTRS=['placeholder','aria-label','title','alt'];
const _tn=new WeakMap(),_ta=new WeakMap();
function trStr(s){
  if(Object.prototype.hasOwnProperty.call(EN_D,s))return EN_D[s];
  for(let i=0;i<EN_P.length;i++){const m=s.match(EN_P[i][0]);if(m)return EN_P[i][1].apply(null,m);}
  if(s.indexOf('·')>-1){
    const ps=s.split(/\s*·\s*/);let any=false;
    const out=ps.map(p=>{if(!p)return p;const t=trStr(p);if(t!=null){any=true;return t;}return p;});
    if(any){const tail=ps[ps.length-1]===''&&ps.length>1;const j=(tail?out.slice(0,-1):out).join(' · ');return tail?j+' ·':j;}
  }
  /* kalimat gabungan: terjemahkan bagian yang dikenal */
  let r=s,hit=false;
  for(let i=0;i<EN_F.length;i++){if(r.indexOf(EN_F[i][0])>-1){r=r.split(EN_F[i][0]).join(EN_F[i][1]);hit=true;}}
  return hit?r:null;
}
function userText(n){const p=n.nodeType===1?n:n.parentNode;return !!(p&&p.closest&&p.closest('[data-u]'));}
function trTextNode(n){
  if(LANG!=='en')return;
  const p=n.parentNode;if(!p||SKIPTAG[p.nodeName]||userText(n))return;
  const v=n.nodeValue,rec=_tn.get(n);
  if(rec&&rec.out===v)return;
  const m=v.match(/^(\s*)([\s\S]*?)(\s*)$/);if(!m[2])return;
  const t=trStr(m[2]);
  if(t==null){_tn.set(n,{src:v,out:v});return;}
  const out=m[1]+t+m[3];_tn.set(n,{src:v,out});n.nodeValue=out;
}
function trAttrs(el){
  if(LANG!=='en'||el.nodeType!==1||userText(el))return;
  let rec=_ta.get(el);
  for(let i=0;i<ATTRS.length;i++){
    const a=ATTRS[i];if(!el.hasAttribute(a))continue;
    const v=el.getAttribute(a);
    if(rec&&rec[a]&&rec[a].out===v)continue;
    const t=trStr(v.trim());
    if(!rec){rec={};_ta.set(el,rec);}
    if(t==null){rec[a]={src:v,out:v};continue;}
    rec[a]={src:v,out:t};el.setAttribute(a,t);
  }
}
function trTree(root){
  if(LANG!=='en'||!root)return;
  if(root.nodeType===3){trTextNode(root);return;}
  if(root.nodeType!==1||userText(root))return;
  trAttrs(root);
  if(SKIPTAG[root.nodeName])return;
  for(let c=root.firstChild;c;c=c.nextSibling)trTree(c);
}
function untranslateAll(){
  const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
  let n;while((n=w.nextNode())){
    if(n.nodeType===3){const r=_tn.get(n);if(r&&r.out===n.nodeValue&&r.src!==r.out){n.nodeValue=r.src;}_tn.delete(n);}
    else{const r=_ta.get(n);if(r){for(const a in r){if(n.getAttribute(a)===r[a].out&&r[a].src!==r[a].out)n.setAttribute(a,r[a].src);}_ta.delete(n);}}
  }
}
let _mo=null;
function startI18n(){
  if(_mo||typeof MutationObserver==='undefined')return;
  _mo=new MutationObserver(list=>{
    if(LANG!=='en')return;
    for(const r of list){
      if(r.type==='childList'){r.addedNodes.forEach(n=>trTree(n));}
      else if(r.type==='characterData'){trTextNode(r.target);}
      else if(r.type==='attributes'){trAttrs(r.target);}
    }
  });
  _mo.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
}
function applyLangToDocument(){
  document.documentElement.lang=LANG;
  document.title='PacePath';
  const L=LOC[LANG];
  const swap=(a,b)=>{a.splice(0,a.length,...b);};
  swap(DAYS,L.d);swap(DAYS_LONG,L.dl);swap(MONTHS,L.m);swap(MONTHS_S,L.ms);
  if(LANG==='en')trTree(document.body);
}
