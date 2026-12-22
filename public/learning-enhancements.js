(function (root) {
  "use strict";
  const h = (value) => String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const L = (title, summary, points, example, mistakes, practice, keywords, detail) => ({
    title, summary, points, example, mistakes, practice, keywords: keywords || [], detail: detail || ""
  });
  const Q = (q, options, answer, explanation) => ({ q, options, answer, explanation });
  const makeSubject = (id, title, icon, desc, overview, branches, quiz, sources) => ({
    id, title, icon, desc, overview, branches, quiz, sources: sources || []
  });
  const sourceCP = {
    label: "CP Dasar-dasar Teknik Elektronika — Kemendikdasmen",
    url: "https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/smk/dasar-dasar-teknik-elektronika/"
  };
  const sourceMap = [
    { label: "Referensi Capaian Pembelajaran — Kemendikdasmen", url: "https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/" },
    { label: "Buku dan sumber belajar SIBI", url: "https://buku.kemdikbud.go.id/" }
  ];

  const semesterCategory = {
    id: "semester2",
    title: "Penguatan Semester 2",
    subtitle: "Materi lanjutan Kelas X SMK — Fase E. Susunan final tetap mengikuti ATP sekolah.",
    subjects: []
  };
  const S2 = [
    makeSubject("s2-ppkn", "Pendidikan Pancasila • Semester 2", "fa-scale-balanced",
      "Konstitusi, hak warga negara, demokrasi, dan praktik kebinekaan dalam kehidupan nyata.",
      ["Materi ini menghubungkan nilai Pancasila dengan cara kerja negara, hukum, dan kehidupan demokratis.", "Fokusnya bukan menghafal pasal, melainkan memahami alasan aturan dibuat dan bagaimana warga menyikapi persoalan secara bertanggung jawab."],
      [
        L("Konstitusi dan UUD NRI Tahun 1945", "Konstitusi memberi batas dan arah bagi kekuasaan negara serta melindungi hak warga.", ["Konstitusi adalah aturan dasar penyelenggaraan negara.", "UUD NRI Tahun 1945 menjadi hukum dasar tertulis Indonesia.", "Pembagian kekuasaan, lembaga negara, dan mekanisme pengawasan mencegah kekuasaan terpusat.", "Perubahan konstitusi harus dipahami bersama tujuan dan prinsip negara hukum."], "Saat membahas kebijakan sekolah, bedakan aturan tertulis, pihak yang berwenang, dan hak siswa yang terdampak.", ["Menganggap semua aturan setingkat.", "Mengutip pasal tanpa memahami konteks.", "Mengira konstitusi hanya urusan pejabat."], "Jelaskan mengapa kekuasaan negara perlu dibatasi oleh konstitusi.", ["konstitusi", "UUD", "lembaga negara", "negara hukum"], "Analisis konstitusi dapat dimulai dari tiga pertanyaan: siapa yang berwenang, apa batas kewenangannya, dan bagaimana keputusan dapat diawasi."),
        L("Hak, Kewajiban, dan Tanggung Jawab Warga", "Hak dan kewajiban harus berjalan seimbang serta menghormati hak orang lain.", ["Hak adalah kepentingan yang dilindungi dan dapat dituntut sesuai aturan.", "Kewajiban merupakan tindakan yang harus dilaksanakan.", "Tanggung jawab berarti siap menjelaskan dan memperbaiki akibat tindakan.", "Hak seseorang tidak boleh digunakan untuk merampas hak orang lain."], "Kebebasan berpendapat di kelas perlu disertai bahasa yang tidak merendahkan teman.", ["Menyamakan kebebasan dengan bebas tanpa batas.", "Menuntut hak sambil mengabaikan kewajiban.", "Menyebarkan informasi pribadi orang lain atas nama kebebasan."], "Berikan satu contoh hak, kewajiban, dan tanggung jawab siswa dalam diskusi kelas.", ["hak", "kewajiban", "tanggung jawab", "warga negara"], "Gunakan prinsip proporsionalitas: kebebasan dijalankan, hak orang lain dihormati, dan aturan yang sah tetap dipatuhi."),
        L("Demokrasi, Musyawarah, dan Partisipasi", "Demokrasi mengutamakan partisipasi, kesetaraan suara, dan pengawasan keputusan.", ["Partisipasi bisa berupa diskusi, pemilihan, memberi masukan, dan mengawasi kebijakan.", "Musyawarah mencari keputusan yang dapat dipertanggungjawabkan.", "Mayoritas tidak boleh menghapus perlindungan hak kelompok kecil.", "Informasi yang benar penting agar pilihan publik tidak dimanipulasi."], "Dalam pemilihan ketua kelas, semua calon mendapat kesempatan menjelaskan program dan siswa menilai gagasan, bukan ejekan.", ["Menganggap suara terbanyak selalu benar.", "Menyebarkan hoaks tentang calon.", "Tidak mau menerima hasil yang sudah disepakati secara adil."], "Susun tiga aturan diskusi agar semua anggota kelompok mendapat kesempatan bicara.", ["demokrasi", "musyawarah", "partisipasi", "kebinekaan"], "Demokrasi yang sehat memerlukan kebebasan berpendapat, kesetaraan, transparansi, dan mekanisme koreksi.")
      ],
      [
        Q("Fungsi utama konstitusi adalah...", ["Mengatur dasar penyelenggaraan negara dan membatasi kekuasaan", "Menggantikan semua keputusan pengadilan", "Mengatur selera pribadi warga", "Menghapus hak warga"], 0, "Konstitusi menjadi aturan dasar serta pembatas kekuasaan."),
        Q("Contoh tanggung jawab dalam kebebasan berpendapat adalah...", ["Menyampaikan kritik dengan alasan dan tidak memfitnah", "Menyebarkan data pribadi", "Menghina orang yang berbeda", "Memaksa semua orang setuju"], 0, "Kritik bertanggung jawab menghormati hak orang lain."),
        Q("Dalam demokrasi, suara mayoritas harus tetap...", ["Menghormati hak dasar kelompok lain", "Bebas melanggar hukum", "Menutup semua kritik", "Menghapus musyawarah"], 0, "Hak dasar tidak boleh dihilangkan hanya karena jumlah kelompok lebih kecil.")
      ], sourceMap
    ),
    makeSubject("s2-bindo", "Bahasa Indonesia • Semester 2", "fa-pen-nib",
      "Teks negosiasi, biografi, dan pembacaan kritis puisi dengan alasan dan bukti.",
      ["Bahasa Indonesia melatih kemampuan membaca maksud, menilai bukti, serta menyusun gagasan yang runtut.", "Teks dipelajari sebagai alat berpikir dan berkomunikasi, bukan hanya sebagai bahan menghafal definisi."],
      [
        L("Teks Negosiasi", "Negosiasi adalah komunikasi untuk mencari kesepakatan ketika pihak memiliki kebutuhan atau posisi berbeda.", ["Pahami kepentingan masing-masing pihak sebelum menawarkan solusi.", "Struktur umum meliputi orientasi, pengajuan, penawaran, persetujuan, dan penutup.", "Bahasa persuasif harus santun dan menyampaikan alasan.", "Kesepakatan perlu jelas: siapa melakukan apa dan kapan."], "Kelompok siswa meminta perubahan jadwal latihan dengan menawarkan waktu pengganti yang tidak mengganggu pelajaran.", ["Menganggap negosiasi sebagai adu menang.", "Menawarkan tanpa memahami kebutuhan lawan bicara.", "Membiarkan kesepakatan terlalu samar."], "Buat dialog negosiasi singkat untuk membagi jadwal penggunaan laboratorium.", ["negosiasi", "penawaran", "persetujuan", "kepentingan"], "Nilai negosiasi yang baik dari kejelasan kepentingan, alasan, pilihan solusi, dan kesepakatan yang dapat dilaksanakan."),
        L("Teks Biografi dan Keteladanan", "Biografi mengisahkan perjalanan hidup tokoh berdasarkan informasi yang dapat diperiksa.", ["Identifikasi identitas, latar, peristiwa penting, kontribusi, dan tantangan tokoh.", "Kronologi membantu pembaca melihat hubungan sebab dan akibat.", "Fakta biografi perlu dibedakan dari penilaian penulis.", "Keteladanan harus dibuktikan melalui tindakan, bukan pemujaan tokoh."], "Saat membahas tokoh ilmuwan, hubungkan penemuan dengan masalah yang ingin dipecahkan dan proses yang dilalui.", ["Menyimpulkan karakter hanya dari satu peristiwa.", "Menganggap semua cerita inspiratif otomatis faktual.", "Menyalin biografi tanpa menyebut sumber."], "Pilih satu tokoh Indonesia dan tulis tiga peristiwa yang menunjukkan kontribusinya.", ["biografi", "kronologi", "fakta", "keteladanan"], "Gunakan sumber yang berbeda untuk memverifikasi tanggal, peran, dan kontribusi tokoh."),
        L("Analisis Puisi: Diksi, Citraan, dan Makna", "Puisi membangun makna melalui pilihan kata, bunyi, citraan, dan susunan larik.", ["Diksi adalah pilihan kata yang membentuk nuansa dan makna.", "Citraan membangkitkan pengalaman indrawi pembaca.", "Majas dan simbol dapat memperluas makna literal.", "Interpretasi harus ditopang bukti kata atau larik dalam puisi."], "Kata 'gelap' dapat menggambarkan keadaan tanpa cahaya atau suasana batin; konteks puisi menentukan tafsir.", ["Menganggap satu tafsir pasti benar tanpa bukti.", "Menyebut majas tanpa menjelaskan efeknya.", "Mengabaikan hubungan antarlarik."], "Pilih satu larik puisi, jelaskan diksi yang menonjol dan efeknya bagi suasana.", ["puisi", "diksi", "citraan", "majas", "rima"], "Pembacaan puisi yang kuat menyatukan bentuk, bunyi, suasana, dan konteks.")
      ],
      [
        Q("Tujuan utama negosiasi adalah...", ["Mencapai kesepakatan yang dapat diterima pihak terkait", "Membuat satu pihak selalu kalah", "Menghindari komunikasi", "Memaksakan keputusan sepihak"], 0, "Negosiasi mencari solusi yang dapat diterima pihak-pihak."),
        Q("Informasi dalam biografi sebaiknya...", ["Diperiksa melalui sumber yang dapat dipercaya", "Diubah agar lebih dramatis", "Dibuat tanpa bukti", "Selalu dianggap opini"], 0, "Biografi yang baik menyajikan fakta dan sumber."),
        Q("Tafsir puisi yang kuat harus...", ["Didukung bukti dari kata atau larik", "Hanya berdasarkan judul", "Tidak perlu konteks", "Selalu sama untuk semua pembaca"], 0, "Bukti tekstual membuat interpretasi dapat dipertanggungjawabkan.")
      ], sourceMap
    ),
    makeSubject("s2-binggris", "Bahasa Inggris • Semester 2", "fa-language",
      "Procedure text, recount text, dan asking–giving opinion dalam konteks sekolah dan keseharian.",
      ["Fokus belajar adalah memahami tujuan komunikasi dan memilih bentuk bahasa sesuai konteks.", "Latihan mencakup membaca, menulis, berbicara, dan menyimak dengan kalimat yang jelas."],
      [
        L("Procedure Text: Instructions and Sequence", "Procedure text menjelaskan cara melakukan sesuatu melalui langkah yang terurut.", ["Tujuan biasanya dinyatakan pada bagian goal.", "Materials atau ingredients menjelaskan hal yang dibutuhkan jika relevan.", "Steps memakai kata kerja perintah dan penanda urutan.", "Gunakan kata first, next, then, finally secara tepat."], "First, switch off the power. Next, check the cable. Finally, record the result.", ["Mencampur langkah tanpa urutan.", "Memakai kalimat terlalu ambigu.", "Mengabaikan peringatan keselamatan."], "Tuliskan procedure text lima langkah untuk menyimpan alat ukur setelah praktik.", ["procedure text", "imperative", "sequence", "instructions"], "Instruksi teknis harus spesifik, berurutan, dan memberi peringatan pada langkah berisiko."),
        L("Recount Text: Past Events", "Recount text menceritakan kembali pengalaman atau peristiwa yang telah terjadi.", ["Orientation memberi informasi siapa, kapan, dan di mana.", "Events disusun secara kronologis.", "Reorientation dapat menyampaikan kesan atau penutup.", "Simple Past digunakan untuk kejadian yang selesai di masa lalu."], "Yesterday, our group visited the electronics laboratory. We observed the measuring instruments.", ["Menggunakan Simple Present untuk semua kejadian lampau.", "Mengacak urutan peristiwa.", "Tidak memberi detail waktu dan tempat."], "Ceritakan pengalaman praktik sekolah dalam 6–8 kalimat menggunakan past tense.", ["recount", "simple past", "orientation", "events"], "Perhatikan regular verbs (-ed) dan irregular verbs, serta konsistensi sudut pandang."),
        L("Asking and Giving Opinions", "Ungkapan pendapat membantu berdiskusi secara sopan dan berbasis alasan.", ["Asking: What do you think about...?", "Giving: I think..., In my opinion..., From my perspective...", "Agreeing: I agree because...; disagreeing politely: I see your point, but...", "Tambahkan alasan dan contoh agar pendapat tidak kosong."], "I think the workshop needs clearer safety signs because they help students notice risks.", ["Menyatakan tidak setuju dengan menghina.", "Mengulang 'I think' tanpa alasan.", "Menyamakan fakta dengan opini."], "Tulis dua pendapat tentang aturan keselamatan bengkel, masing-masing dengan satu alasan.", ["opinion", "agree", "disagree", "because"], "Dalam diskusi, pisahkan claim, reason, dan evidence.")
      ],
      [
        Q("Kata yang umum dipakai untuk mengurutkan langkah adalah...", ["First, next, finally", "Although, however, unless", "Yesterday, last year, ago", "Because, therefore, despite"], 0, "Penanda urutan membantu pembaca mengikuti langkah."),
        Q("Recount text biasanya menceritakan...", ["Peristiwa yang sudah terjadi", "Langkah membuat sesuatu", "Deskripsi umum tanpa kejadian", "Daftar kata"], 0, "Recount menceritakan peristiwa lampau secara kronologis."),
        Q("Ungkapan tidak setuju yang lebih sopan adalah...", ["I see your point, but...", "You are stupid", "Be quiet forever", "You must obey me"], 0, "Ungkapan ini mengakui pendapat orang lain sebelum memberi sanggahan.")
      ], sourceMap
    ),
    makeSubject("s2-mtk", "Matematika • Semester 2", "fa-square-root-variable",
      "Persamaan dan pertidaksamaan, fungsi linear, serta statistik dan peluang untuk pemecahan masalah.",
      ["Matematika dipakai untuk membangun model, menghitung, dan memeriksa apakah jawaban masuk akal.", "Kerjakan bertahap: pahami informasi, tentukan model, hitung dengan satuan, lalu interpretasikan."],
      [
        L("Persamaan Linear dan Pertidaksamaan", "Persamaan mencari nilai yang membuat dua ruas sama; pertidaksamaan membandingkan nilai dengan batas.", ["Operasi yang sama pada kedua ruas menjaga kesetaraan persamaan.", "Tanda <, >, ≤, dan ≥ menyatakan hubungan nilai.", "Saat mengalikan atau membagi pertidaksamaan dengan bilangan negatif, arah tanda dibalik.", "Periksa jawaban dengan substitusi atau garis bilangan."], "2x + 3 = 11 menghasilkan x = 4. Untuk -2x < 6, hasilnya x > -3.", ["Membagi satu ruas saja.", "Lupa membalik tanda saat dikali bilangan negatif.", "Tidak memeriksa nilai hasil."], "Selesaikan 3x - 5 ≥ 10 dan tuliskan alasan setiap langkah.", ["persamaan", "pertidaksamaan", "linear"], "Gunakan notasi yang rapi; jangan menghilangkan tanda negatif saat memindahkan suku."),
        L("Fungsi Linear dan Grafik", "Fungsi linear menggambarkan hubungan dengan laju perubahan tetap.", ["Bentuk umum y = mx + c.", "m adalah gradien atau laju perubahan.", "c adalah titik potong sumbu-y.", "Dua titik cukup untuk menggambar garis lurus dan memeriksa model."], "Jika y = 2x + 1, setiap x bertambah 1 maka y bertambah 2.", ["Menganggap gradien sebagai titik potong.", "Salah membaca skala grafik.", "Tidak menjelaskan arti variabel dalam masalah."], "Buat tabel nilai untuk y = 3x - 2 pada x = -1, 0, 1, 2.", ["fungsi linear", "gradien", "grafik", "sumbu"], "Dalam masalah nyata, jelaskan satuan x dan y agar gradien memiliki arti."),
        L("Statistika dan Peluang Dasar", "Data diringkas dengan ukuran pemusatan dan peluang menggambarkan kemungkinan kejadian.", ["Mean adalah jumlah data dibagi banyak data.", "Median adalah nilai tengah setelah data diurutkan.", "Modus adalah nilai yang paling sering muncul.", "Peluang kejadian = banyak hasil yang mendukung / banyak hasil sama mungkin."], "Data 4, 5, 5, 6, 10 memiliki median 5 dan modus 5.", ["Menghitung median sebelum mengurutkan data.", "Menganggap mean selalu mewakili data ekstrem.", "Menghitung peluang tanpa menentukan ruang sampel."], "Data waktu belajar 20, 25, 25, 30, 50 menit: hitung mean, median, dan modus.", ["statistika", "mean", "median", "modus", "peluang"], "Pilih ukuran statistik sesuai bentuk data dan pertanyaan yang ingin dijawab.")
      ],
      [
        Q("Jika pertidaksamaan dikalikan bilangan negatif, maka...", ["Arah tanda pertidaksamaan dibalik", "Arah tanda selalu sama", "Semua variabel hilang", "Jawaban pasti nol"], 0, "Perkalian bilangan negatif membalik urutan pada garis bilangan."),
        Q("Pada y = 4x + 2, gradiennya adalah...", ["4", "2", "6", "-2"], 0, "Koefisien x adalah gradien."),
        Q("Median dari 2, 4, 7, 9, 10 adalah...", ["7", "4", "9", "10"], 0, "Median adalah data tengah setelah diurutkan.")
      ], sourceMap
    ),
    makeSubject("s2-sejarah", "Sejarah • Semester 2", "fa-landmark",
      "Kritik sumber, kolonialisme, perlawanan, dan perubahan masyarakat dengan sudut pandang sebab-akibat.",
      ["Sejarah bukan sekadar urutan tanggal; sejarah menilai bukti dan menjelaskan perubahan.", "Setiap kesimpulan perlu ditopang sumber, konteks, dan perbandingan sudut pandang."],
      [
        L("Kritik dan Interpretasi Sumber Sejarah", "Sumber sejarah harus diuji sebelum dipakai sebagai bukti.", ["Sumber primer berasal dari masa/peristiwa yang diteliti atau pelaku langsung.", "Sumber sekunder dibuat kemudian dengan mengolah sumber lain.", "Kritik eksternal memeriksa asal dan keaslian sumber.", "Kritik internal menilai isi, kepentingan, dan konsistensi informasi."], "Surat kabar sezaman dapat menjadi sumber primer untuk melihat berita dan opini pada masa itu, tetapi tetap perlu dibandingkan.", ["Menganggap satu sumber pasti objektif.", "Menyamakan sumber primer dengan sumber yang selalu benar.", "Tidak memeriksa penulis dan konteks."], "Pilih sebuah foto sejarah dan tulis tiga pertanyaan untuk menilai keandalannya.", ["sumber primer", "sekunder", "kritik eksternal", "kritik internal"], "Bandingkan sumber dari pihak berbeda untuk mengidentifikasi bias dan bagian yang disepakati."),
        L("Kolonialisme dan Perubahan Masyarakat", "Kolonialisme mengubah struktur ekonomi, politik, dan sosial wilayah yang dikuasai.", ["Kepentingan ekonomi dan kontrol politik sering berjalan bersama.", "Kebijakan kolonial berdampak berbeda pada kelompok masyarakat.", "Infrastruktur dapat dibangun untuk kepentingan penguasa, bukan semata kesejahteraan penduduk.", "Gunakan bukti lokal untuk memahami dampak di daerah."], "Perubahan pola tanam dan perdagangan dapat memengaruhi tanah, kerja, dan pendapatan penduduk.", ["Menjelaskan kolonialisme hanya dengan satu sebab.", "Menyamakan dampak di semua daerah.", "Tidak membedakan kebijakan dan pelaksanaan."], "Jelaskan satu kebijakan kolonial dan dua dampak berbeda yang mungkin ditimbulkannya.", ["kolonialisme", "ekonomi", "kebijakan", "masyarakat"], "Analisis sebab-akibat perlu melihat aktor, kebijakan, kepentingan, dan kelompok yang terkena dampak."),
        L("Perlawanan dan Kebangkitan Nasional", "Perlawanan berkembang dari gerakan lokal menuju organisasi dan kesadaran kebangsaan.", ["Gerakan lokal memiliki konteks dan pemimpin yang beragam.", "Pendidikan, pers, dan organisasi memperluas komunikasi antardaerah.", "Organisasi modern mengembangkan strategi sosial, politik, dan pendidikan.", "Perubahan strategi tidak menghapus peran perlawanan sebelumnya."], "Surat kabar dan organisasi pemuda membantu menyebarkan gagasan kebangsaan melampaui daerah asal.", ["Menganggap semua gerakan memiliki tujuan sama sejak awal.", "Mengabaikan peran masyarakat biasa.", "Menyederhanakan perubahan menjadi satu tokoh."], "Bandingkan strategi satu perlawanan lokal dengan organisasi pergerakan modern.", ["perlawanan", "organisasi", "nasionalisme", "pers"], "Gunakan kronologi dan sumber untuk membandingkan strategi, tujuan, dan hasil gerakan.")
      ],
      [
        Q("Sumber primer adalah...", ["Sumber yang berasal dari masa peristiwa atau pelaku langsung", "Buku ringkasan modern saja", "Opini tanpa konteks", "Cerita fiksi"], 0, "Sumber primer dekat dengan peristiwa yang diteliti."),
        Q("Kritik internal menilai...", ["Isi, konsistensi, dan kredibilitas informasi", "Warna sampul saja", "Ukuran kertas", "Harga buku"], 0, "Kritik internal berfokus pada isi sumber."),
        Q("Pers dan organisasi pergerakan membantu...", ["Menyebarkan gagasan dan memperluas komunikasi", "Menghapus seluruh perbedaan daerah", "Menghentikan pendidikan", "Mencegah diskusi"], 0, "Komunikasi membantu menyebarkan kesadaran kebangsaan.")
      ], sourceMap
    ),
    makeSubject("s2-pabp", "Pendidikan Agama dan Budi Pekerti • Semester 2", "fa-heart",
      "Etika sosial, tanggung jawab, toleransi, amanah, dan kebiasaan baik dalam kehidupan pelajar.",
      ["Pembelajaran agama harus tampak pada sikap dan keputusan sehari-hari.", "Materi ini menekankan hubungan antara keyakinan, pengetahuan, perilaku, dan tanggung jawab sosial."],
      [
        L("Amanah, Jujur, dan Tanggung Jawab", "Amanah berarti menjaga kepercayaan; kejujuran menjaga kesesuaian ucapan dan tindakan.", ["Amanah berlaku pada tugas, barang, informasi, dan janji.", "Jujur bukan hanya tidak berbohong, tetapi juga tidak memanipulasi data.", "Tanggung jawab mencakup mengakui kesalahan dan memperbaikinya.", "Kepercayaan dibangun melalui konsistensi."], "Mencatat hasil pengukuran sesuai angka sebenarnya, bukan menyesuaikan agar terlihat bagus.", ["Mengubah hasil praktik agar mendapat nilai tinggi.", "Menutupi kesalahan yang membahayakan orang lain.", "Menganggap janji kecil tidak penting."], "Beri contoh amanah saat mengerjakan laporan praktikum.", ["amanah", "jujur", "tanggung jawab"], "Kejujuran akademik membuat hasil belajar dapat dipercaya dan aman digunakan."),
        L("Toleransi dan Adab Perbedaan", "Toleransi menghormati martabat orang lain tanpa harus menghapus keyakinan pribadi.", ["Dengarkan sebelum menilai.", "Hindari paksaan dan penghinaan.", "Perbedaan pendapat dapat dikelola dengan adab dan aturan yang adil.", "Kerja sama dapat dilakukan pada urusan sosial dan kemanusiaan."], "Dalam kelompok, semua anggota mendapat peran tanpa mengejek latar belakang atau cara ibadah.", ["Menyebarkan stereotip.", "Menganggap toleransi berarti menyetujui semua hal.", "Menggunakan perbedaan sebagai alasan perundungan."], "Tulis tiga aturan diskusi yang menghormati teman berbeda pendapat.", ["toleransi", "adab", "perbedaan", "martabat"], "Hormati orang, uji gagasan, dan hindari generalisasi terhadap kelompok."),
        L("Etika Digital dan Tabayyun", "Tabayyun mendorong pemeriksaan informasi sebelum dipercaya atau disebarkan.", ["Periksa sumber asli, tanggal, konteks, dan bukti.", "Bedakan berita, opini, satire, dan iklan.", "Jangan menyebarkan fitnah, data pribadi, atau konten yang merugikan.", "Koreksi informasi yang salah secara bertanggung jawab."], "Sebelum membagikan kabar sekolah, periksa pengumuman dari kanal resmi.", ["Meneruskan pesan karena viral.", "Memotong video sehingga konteks hilang.", "Membuka identitas korban atau teman."], "Buat checklist empat langkah sebelum membagikan berita.", ["tabayyun", "etika digital", "privasi", "informasi"], "Literasi digital memerlukan kehati-hatian, empati, dan tanggung jawab.")
      ],
      [
        Q("Contoh amanah dalam pembelajaran adalah...", ["Menulis hasil pengukuran sesuai data sebenarnya", "Mengubah hasil agar tampak sempurna", "Menyalin tugas teman", "Menyembunyikan kerusakan alat"], 0, "Amanah termasuk menjaga kejujuran data."),
        Q("Tabayyun berarti...", ["Memeriksa informasi sebelum mempercayai atau menyebarkannya", "Menyebarkan pesan secepat mungkin", "Menghapus semua pendapat", "Menghindari sumber"], 0, "Tabayyun mengutamakan verifikasi."),
        Q("Toleransi dalam diskusi berarti...", ["Menghormati orang yang berbeda dan berdialog secara adil", "Memaksa teman setuju", "Menghina pendapat lawan", "Menghindari kerja sama"], 0, "Toleransi menghormati martabat orang lain.")
      ], sourceMap
    ),
    makeSubject("s2-pjok", "PJOK • Semester 2", "fa-person-running",
      "Kebugaran jasmani, aktivitas fisik aman, permainan, dan keputusan sehat yang dapat diterapkan sehari-hari.",
      ["PJOK mengembangkan keterampilan gerak, kebugaran, pengetahuan kesehatan, serta sikap sportif dan bertanggung jawab.", "Pilih aktivitas sesuai kondisi tubuh, lakukan pemanasan dan pendinginan, serta tingkatkan beban bertahap."],
      [
        L("Kebugaran Jasmani dan Prinsip Latihan", "Kebugaran jasmani membantu tubuh menjalankan aktivitas harian dengan lebih efektif.", ["Komponen kebugaran meliputi daya tahan kardiorespirasi, kekuatan, daya tahan otot, fleksibilitas, dan komposisi tubuh.", "Prinsip FITT berarti frequency, intensity, time, dan type.", "Mulai dari intensitas ringan-sedang, tingkatkan bertahap, dan beri waktu pemulihan.", "Tes kebugaran perlu dilakukan dengan prosedur aman serta tidak digunakan untuk mempermalukan siswa."], "Rencana berjalan cepat 20 menit tiga kali seminggu dapat disesuaikan dari kemampuan awal.", ["Berlatih terlalu berat secara mendadak.", "Mengabaikan rasa nyeri atau pusing.", "Menganggap satu ukuran kebugaran mewakili seluruh kesehatan."], "Buat rencana aktivitas 1 minggu memakai prinsip FITT dan jelaskan cara meningkatkan intensitas secara aman.", ["kebugaran", "FITT", "daya tahan", "pemulihan"], "Kebugaran dipengaruhi latihan, tidur, asupan, kondisi kesehatan, dan konsistensi."),
        L("Permainan, Strategi, dan Sportivitas", "Permainan olahraga melatih keterampilan, kerja sama, strategi, dan pengambilan keputusan.", ["Pahami aturan dan tujuan permainan sebelum berlatih.", "Pilih strategi berdasarkan ruang, posisi rekan, lawan, dan situasi permainan.", "Komunikasi dan peran tim membantu koordinasi.", "Sportivitas berarti jujur, menghormati lawan, dan menerima keputusan wasit."], "Dalam permainan bola, pemain tanpa bola harus bergerak membuka ruang, bukan hanya menunggu umpan.", ["Mengutamakan menang dengan melanggar aturan.", "Menyalahkan rekan saat gagal.", "Tidak melakukan pemanasan atau menggunakan alat yang aman."], "Jelaskan satu strategi sederhana untuk membuat ruang saat bermain dalam tim.", ["permainan", "strategi", "kerja sama", "sportivitas"], "Keberhasilan permainan tidak hanya dilihat dari skor, tetapi juga kerja sama dan kepatuhan terhadap aturan."),
        L("Kesehatan, Aktivitas Fisik, dan Pencegahan Cedera", "Kebiasaan sehat menggabungkan aktivitas fisik, pemulihan, kebersihan, dan pencegahan risiko.", ["Lakukan pemanasan dinamis sebelum aktivitas dan pendinginan setelah aktivitas.", "Penuhi kebutuhan cairan secara wajar dan kenali tanda dehidrasi.", "Gunakan perlengkapan sesuai jenis olahraga dan kondisi lapangan.", "Hentikan aktivitas dan cari bantuan bila muncul nyeri tajam, sesak tidak biasa, pusing berat, atau cedera."], "Sebelum latihan di lapangan, periksa permukaan, sepatu, cuaca, dan ketersediaan air.", ["Memaksakan latihan saat sakit atau cedera.", "Mengabaikan kondisi lingkungan.", "Menganggap minuman energi menggantikan tidur dan pola hidup sehat."], "Buat daftar pemeriksaan keselamatan sebelum melakukan aktivitas olahraga di sekolah.", ["kesehatan", "hidrasi", "pemanasan", "cedera", "keselamatan"], "Latihan yang aman harus disesuaikan dengan kemampuan individu dan arahan guru PJOK.")
      ],
      [
        Q("FITT dalam prinsip latihan berarti...", ["Frequency, Intensity, Time, Type", "Fast, Instant, Track, Train", "Force, Interval, Target, Test", "Flexibility, Injury, Tempo, Timing"], 0, "FITT membantu merencanakan frekuensi, intensitas, durasi, dan jenis latihan."),
        Q("Sebelum melakukan aktivitas olahraga, sebaiknya...", ["Melakukan pemanasan dan memeriksa keamanan area", "Langsung memaksakan intensitas tinggi", "Mengabaikan kondisi tubuh", "Tidak perlu memahami aturan"], 0, "Pemanasan dan pemeriksaan risiko membantu menyiapkan tubuh."),
        Q("Sikap sportif ditunjukkan dengan...", ["Jujur dan menghormati lawan serta aturan", "Menyalahkan rekan", "Melanggar aturan demi menang", "Mengejek lawan"], 0, "Sportivitas menekankan kejujuran dan rasa hormat.")
      ],
      [
        { label: "CP/ATP PJOK Fase E Kelas X — Kemendikdasmen", url: "https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/sd-sma/pendidikan-jasmani-olahraga-dan-kesehatan-pjok/fase-e/" },
        ...sourceMap
      ]
    ),
    makeSubject("s2-informatika", "Informatika • Semester 2", "fa-laptop-code",
      "Literasi data, keamanan digital, algoritma, dan pengenalan kecerdasan artifisial secara kritis.",
      ["Informatika mengembangkan cara berpikir komputasional dan tanggung jawab menggunakan teknologi.", "Teknologi adalah alat; hasilnya tetap perlu diperiksa, diuji, dan dipahami batasnya."],
      [
        L("Data, Tabel, dan Visualisasi", "Data menjadi informasi ketika dibersihkan, dikelompokkan, dan ditafsirkan.", ["Bedakan data numerik, kategorikal, dan teks.", "Periksa data kosong, duplikat, dan satuan.", "Gunakan tabel dan grafik yang sesuai tujuan.", "Jangan menyimpulkan sebab-akibat hanya dari korelasi."], "Grafik durasi belajar per hari membantu melihat pola, tetapi tidak otomatis membuktikan kualitas belajar.", ["Memilih grafik yang menyesatkan.", "Mencampur satuan.", "Menghapus nilai ekstrem tanpa alasan."], "Buat tabel tiga kolom: hari, menit belajar, dan materi yang dipelajari.", ["data", "tabel", "grafik", "visualisasi"], "Visualisasi yang baik memiliki judul, label, skala, sumber, dan satuan yang jelas."),
        L("Keamanan Akun dan Jejak Digital", "Keamanan digital melindungi akun, perangkat, dan informasi pribadi.", ["Gunakan kata sandi unik dan panjang.", "Aktifkan autentikasi berlapis jika tersedia.", "Waspadai tautan phishing dan permintaan OTP.", "Atur privasi, izin aplikasi, dan informasi yang dibagikan."], "Pesan yang mengaku sebagai admin dan meminta kode OTP merupakan tanda bahaya.", ["Membagikan OTP.", "Menggunakan kata sandi sama di semua layanan.", "Mengunggah alamat atau jadwal pribadi."], "Sebutkan lima tanda pesan phishing dan tindakan aman yang tepat.", ["phishing", "kata sandi", "OTP", "privasi", "jejak digital"], "Jangan pernah mengirim OTP atau kata sandi kepada orang lain, termasuk yang mengaku petugas."),
        L("Algoritma dan Kecerdasan Artifisial", "Algoritma adalah langkah terstruktur; AI dapat membantu pola dan prediksi tetapi dapat keliru.", ["Algoritma harus memiliki input, proses, dan output.", "Pseudocode menjelaskan logika sebelum diterjemahkan menjadi kode.", "Model AI dipengaruhi data latihan dan dapat menghasilkan jawaban salah.", "Periksa sumber dan jangan masukkan data rahasia ke alat AI."], "Sebelum memakai ringkasan AI untuk tugas, cocokkan fakta dan kutipan dengan sumber asli.", ["Menganggap AI selalu benar.", "Memasukkan data pribadi tanpa izin.", "Menyalin keluaran AI tanpa memahami."], "Tuliskan pseudocode untuk memeriksa apakah nilai siswa lulus atau perlu remedial.", ["algoritma", "pseudocode", "AI", "verifikasi"], "Gunakan AI sebagai asisten berpikir, bukan pengganti penilaian dan tanggung jawab manusia.")
      ],
      [
        Q("Sebelum membuat grafik, hal pertama yang perlu diperiksa adalah...", ["Kualitas data dan satuannya", "Warna latar saja", "Ukuran layar", "Jumlah ikon"], 0, "Data dan satuan menentukan apakah visualisasi valid."),
        Q("Kode OTP seharusnya...", ["Tidak dibagikan kepada siapa pun", "Dikirim ke admin yang tidak dikenal", "Ditulis di profil publik", "Digunakan sebagai nama pengguna"], 0, "OTP adalah rahasia autentikasi."),
        Q("Keluaran AI perlu...", ["Diperiksa dengan sumber dan penalaran", "Selalu dipercaya", "Disalin tanpa membaca", "Dianggap sebagai bukti final"], 0, "AI dapat keliru dan perlu diverifikasi.")
      ], sourceMap
    ),
    makeSubject("s2-pipas", "Projek IPAS • Semester 2", "fa-leaf",
      "Projek berbasis masalah: observasi, data, analisis, solusi lingkungan, dan evaluasi dampak.",
      ["Projek IPAS menghubungkan konsep sains dengan masalah nyata dan bukti lapangan.", "Kualitas projek dilihat dari proses pengumpulan data, keselamatan, analisis, dan evaluasi solusi."],
      [
        L("Merumuskan Masalah dan Hipotesis", "Projek yang baik berawal dari masalah terukur, bukan kesimpulan yang sudah dipaksakan.", ["Amati fenomena dan tentukan batas masalah.", "Buat pertanyaan yang bisa diuji.", "Hipotesis adalah dugaan sementara yang dapat diperiksa.", "Tentukan variabel yang diamati dan faktor yang dikendalikan."], "Mengukur suhu ruang kelas di beberapa waktu dapat membantu menguji dugaan tentang ventilasi.", ["Pertanyaan terlalu luas.", "Mengubah hipotesis menjadi fakta.", "Tidak menentukan cara ukur."], "Buat satu pertanyaan projek tentang sampah sekolah dan tulis hipotesis yang dapat diuji.", ["masalah", "hipotesis", "variabel", "observasi"], "Pertanyaan terukur membuat data dan metode dapat dirancang."),
        L("Mengumpulkan dan Membaca Data", "Data perlu dikumpulkan dengan metode konsisten agar dapat dibandingkan.", ["Tentukan alat, satuan, waktu, dan jumlah sampel.", "Catat data mentah sebelum mengolahnya.", "Gunakan tabel dan grafik untuk melihat pola.", "Jelaskan keterbatasan sampel dan sumber kesalahan."], "Menghitung jumlah sampah per kategori selama lima hari memberi gambaran jenis sampah yang dominan.", ["Mengubah catatan setelah melihat hasil.", "Mengambil sampel tidak konsisten.", "Melupakan satuan dan waktu pengukuran."], "Rancang tabel pengamatan sampah organik, plastik, kertas, dan lainnya.", ["data", "sampel", "pengukuran", "grafik"], "Metode yang transparan memungkinkan orang lain mengulang pengamatan."),
        L("Solusi, Dampak, dan Evaluasi", "Solusi harus realistis, aman, dan dinilai berdasarkan perubahan yang terukur.", ["Bandingkan beberapa alternatif solusi.", "Pertimbangkan biaya, keselamatan, dan dampak lingkungan.", "Tetapkan indikator sebelum dan sesudah tindakan.", "Evaluasi hasil dan perbaiki rencana bila tidak efektif."], "Program pemilahan sampah dapat dinilai dari perubahan jumlah sampah tercampur per minggu.", ["Memilih solusi hanya karena terlihat menarik.", "Tidak mengukur hasil.", "Mengabaikan keselamatan dan keberlanjutan."], "Tentukan dua indikator untuk mengevaluasi program pengurangan sampah sekolah.", ["solusi", "dampak", "evaluasi", "indikator"], "Projek yang kuat mencatat hasil positif maupun kegagalan dan menjelaskan penyebabnya.")
      ],
      [
        Q("Hipotesis adalah...", ["Dugaan sementara yang dapat diuji", "Kesimpulan final tanpa data", "Pendapat yang tidak bisa diperiksa", "Daftar alat"], 0, "Hipotesis harus dapat diperiksa melalui pengamatan atau eksperimen."),
        Q("Data yang baik perlu mencantumkan...", ["Satuan, waktu, dan metode pengukuran", "Warna sampul", "Nama panggilan", "Kesimpulan saja"], 0, "Konteks pengukuran penting untuk interpretasi."),
        Q("Keberhasilan solusi projek dinilai melalui...", ["Indikator dan evaluasi dampak", "Banyaknya hiasan poster", "Panjang laporan saja", "Pendapat satu orang"], 0, "Evaluasi menggunakan indikator yang ditentukan.")
      ], [
        { label: "CP Projek IPAS Fase E — Kemendikdasmen", url: "https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/smk/projek-ilmu-pengetahuan-alam-dan-sosial/" },
        ...sourceMap
      ]
    )
  ];
  S2.forEach(s => semesterCategory.subjects.push(s));

  const tavSemester2 = makeSubject("tav-s2-fase-e", "Dasar-dasar Teknik Elektronika • Penguatan Semester 2", "fa-microchip",
    "Materi Fase E yang relevan untuk jalur TAV: proses manufaktur, penyolderan, pengukuran, dan karakteristik analog/digital.",
    ["Kelas X membangun fondasi umum Teknik Elektronika. Materi konsentrasi Teknik Audio Video yang lebih khusus berada pada Fase F.", "Gunakan materi ini sebagai penguatan dan cocokkan urutan praktikum dengan modul serta SOP sekolah."],
    [
      L("Proses Produksi dan Perakitan Elektronika", "Produk elektronika dibuat melalui tahapan desain, pemilihan bahan, perakitan, pemeriksaan, dan dokumentasi.", ["Baca gambar kerja, skema, dan daftar komponen sebelum perakitan.", "Periksa nilai komponen, polaritas, footprint, dan kondisi fisik.", "Perakitan harus mengikuti SOP serta urutan kerja.", "Pemeriksaan visual dan pengukuran dilakukan sebelum produk diberi daya."], "Sebelum menyalakan rangkaian catu daya, periksa jalur pendek, polaritas elektrolit, dan sambungan solder.", ["Merakit tanpa membaca skema.", "Mengabaikan polaritas.", "Memberi daya sebelum inspeksi."], "Susun urutan kerja perakitan rangkaian LED sederhana dari pemeriksaan bahan sampai uji fungsi.", ["manufaktur", "perakitan", "PCB", "inspeksi", "SOP"], "Dokumentasi proses membantu melacak kesalahan dan menjaga konsistensi produk."),
      L("Penyolderan dan Desoldering", "Solder menghubungkan terminal komponen dengan pad PCB menggunakan timah dan panas terkontrol.", ["Pilih ujung solder dan suhu sesuai komponen serta bahan.", "Bersihkan permukaan dan gunakan flux sesuai kebutuhan.", "Panaskan pad dan kaki komponen bersama, lalu alirkan timah secukupnya.", "Sambungan baik terlihat menyatu, tidak retak, dan tidak menjembatani pad tetangga.", "Desoldering memakai alat yang tepat dan menghindari kerusakan pad."], "Sambungan solder yang retak dapat menyebabkan rangkaian intermiten.", ["Menempelkan timah ke ujung solder saja.", "Memanaskan terlalu lama hingga pad terangkat.", "Menghirup asap solder secara langsung."], "Jelaskan ciri sambungan solder yang baik dan tiga risiko proses desoldering.", ["solder", "flux", "desoldering", "PCB", "K3"], "Praktik harus menggunakan ventilasi yang baik, dudukan solder, kacamata, dan pengelolaan limbah sesuai SOP."),
      L("Pengukuran dan Instrumentasi", "Alat ukur mengubah kondisi listrik menjadi nilai yang dapat dianalisis.", ["Multimeter mengukur tegangan, arus, dan hambatan dengan mode serta terminal yang tepat.", "Osiloskop menampilkan bentuk gelombang terhadap waktu.", "Generator fungsi menyediakan sinyal uji dengan bentuk dan frekuensi tertentu.", "Catat nilai, satuan, rentang ukur, dan kondisi pengukuran.", "Jangan mengukur resistansi pada rangkaian yang masih bertegangan."], "Untuk mengukur tegangan DC baterai, pilih mode DCV dan mulai dari rentang aman.", ["Salah memilih terminal arus saat mengukur tegangan.", "Mengukur resistansi ketika rangkaian aktif.", "Tidak mengatur ground dan probe osiloskop."], "Tuliskan prosedur aman mengukur tegangan DC dan arus pada rangkaian sederhana.", ["multimeter", "osiloskop", "generator fungsi", "instrumentasi"], "Hasil ukur harus dibandingkan dengan nilai nominal dan toleransi komponen."),
      L("Karakteristik Analog dan Digital", "Sinyal analog berubah kontinu; sinyal digital direpresentasikan oleh level diskrit.", ["Sinyal analog dapat berubah secara kontinu terhadap waktu.", "Sinyal digital menggunakan level logika yang ditentukan sistem.", "Konversi analog-digital melibatkan sampling dan kuantisasi.", "Noise, resolusi, dan frekuensi sampling memengaruhi hasil pembacaan."], "Sensor suhu analog menghasilkan tegangan yang berubah sesuai suhu, sedangkan mikrokontroler membaca nilai digital setelah ADC.", ["Menganggap semua sinyal digital bebas noise.", "Mencampur frekuensi sampling dengan frekuensi sinyal.", "Tidak memperhatikan rentang input ADC."], "Bandingkan cara sensor analog dan tombol digital dibaca oleh sistem kontrol.", ["analog", "digital", "ADC", "sampling", "noise"], "Kualitas data digital bergantung pada sensor, rangkaian pengondisi sinyal, ADC, dan pengaturan sampling.")
    ],
    [
      Q("Sebelum rangkaian dinyalakan setelah perakitan, langkah yang tepat adalah...", ["Inspeksi visual dan cek hubungan pendek/polaritas", "Langsung memasang tegangan maksimum", "Menyentuh kaki komponen saat aktif", "Mengabaikan skema"], 0, "Pemeriksaan sebelum daya diberikan mencegah kerusakan dan kecelakaan."),
      Q("Sambungan solder yang baik umumnya...", ["Menyatu rapi tanpa retak atau jembatan timah", "Berbentuk bola lepas", "Menyentuh pad tetangga", "Menutupi seluruh jalur PCB"], 0, "Sambungan baik memiliki kontak mekanis dan elektris yang baik."),
      Q("Mode multimeter untuk mengukur tegangan baterai adalah...", ["DCV", "ACV", "Ohm pada rangkaian aktif", "Dioda"], 0, "Baterai menghasilkan tegangan DC."),
      Q("Sinyal analog berbeda dari digital karena analog...", ["Berubah kontinu", "Hanya memiliki dua level", "Selalu bernilai nol", "Tidak dapat dipengaruhi noise"], 0, "Analog merepresentasikan perubahan kontinu.")
    ],
    [sourceCP, { label: "Panduan Keselamatan Kerja — OSHA", url: "https://www.osha.gov/electrical" }, { label: "Electronics Tutorials", url: "https://www.electronics-tutorials.ws/" }]
  );

  const components = [
    ["Resistor", "Menghambat arus dan membagi tegangan.", "Nilai ohm (Ω), toleransi, daya, dan jenis film/komposisi.", "Kode gelang warna atau kode SMD.", "Ukur dengan multimeter pada rangkaian mati; angkat salah satu kaki bila pembacaan dipengaruhi jalur paralel.", "Batasi arus LED dan pembagi tegangan.", "Jangan melampaui daya disipasi; resistor panas bisa menunjukkan kesalahan desain."],
    ["Potensiometer dan Trimpot", "Resistor variabel dengan terminal wiper untuk mengatur tegangan atau resistansi.", "Nilai total, jumlah putaran, taper, dan tipe mekanis.", "Biasanya memiliki tiga terminal: dua ujung track dan wiper.", "Ukur resistansi antar ujung dan perubahan resistansi wiper saat diputar.", "Pengatur volume, set-point sensor, dan kalibrasi.", "Pastikan kaki wiper tidak terputus dan jangan memaksakan putaran."],
    ["Kapasitor Keramik", "Menyimpan energi dalam medan listrik dan sering dipakai untuk bypass serta filtering.", "Kapasitansi, tegangan kerja, toleransi, dan jenis dielektrik.", "Kode angka pada bodi atau ukuran SMD.", "Gunakan capacitance meter/LCR meter atau uji rangkaian sesuai prosedur.", "Decoupling dekat pin catu IC dan filter frekuensi.", "Perhatikan perubahan kapasitansi terhadap tegangan dan suhu pada tipe tertentu."],
    ["Kapasitor Elektrolit", "Kapasitor berkapasitansi relatif besar dan umumnya berpolaritas.", "Kapasitansi (µF), tegangan kerja, ESR, dan suhu.", "Tanda garis biasanya menunjukkan terminal negatif pada tipe aluminium.", "Periksa polaritas, kebocoran fisik, serta ESR/kapasitansi dengan alat yang sesuai.", "Perata ripple catu daya dan penyimpanan energi sesaat.", "Salah polaritas atau tegangan berlebih dapat menyebabkan kerusakan serius."],
    ["Induktor", "Menyimpan energi dalam medan magnet saat dialiri arus.", "Induktansi (H), arus saturasi, DCR, dan frekuensi kerja.", "Bentuk kumparan, ferrite core, atau komponen SMD.", "Ukur kontinuitas dan induktansi dengan LCR meter; pengujian in-circuit bisa terpengaruh.", "Filter switching regulator dan rangkaian resonansi.", "Arus berlebih dapat membuat inti saturasi dan menurunkan kinerja."],
    ["Dioda Penyearah", "Melewatkan arus terutama satu arah dan digunakan untuk penyearahan.", "Arus maksimum, tegangan balik, drop tegangan, dan kecepatan recovery.", "Garis pada bodi umumnya menandai katoda.", "Mode diode test memeriksa forward drop dan kondisi reverse.", "Penyearah AC ke DC dan proteksi polaritas.", "Periksa arus dan disipasi panas; dioda bukan pengganti sekering."],
    ["LED", "Dioda yang memancarkan cahaya ketika forward-biased.", "Warna/panjang gelombang, arus nominal, dan forward voltage.", "Kaki panjang umumnya anoda pada LED through-hole baru; sisi datar biasanya katoda.", "Uji menggunakan mode diode atau sumber rendah dengan resistor pembatas.", "Indikator status, pencahayaan, dan display.", "Jangan hubungkan langsung ke sumber tegangan tanpa pembatas arus."],
    ["Dioda Zener", "Bekerja pada daerah breakdown terkontrol untuk referensi atau pembatas tegangan.", "Tegangan Zener, daya, toleransi, dan impedansi dinamis.", "Serupa dioda biasa; identifikasi melalui kode komponen.", "Uji tegangan breakdown dengan rangkaian pembatas arus yang sesuai.", "Referensi tegangan sederhana dan clamp.", "Wajib ada pembatas arus; panas berlebih merusak komponen."],
    ["Transistor BJT", "Komponen aktif yang dapat menguatkan sinyal atau bertindak sebagai saklar.", "Tipe NPN/PNP, gain, arus kolektor, dan tegangan maksimum.", "Tiga terminal: base, collector, emitter; urutan kaki berbeda antar tipe.", "Gunakan datasheet untuk pinout; diode test memeriksa junction base.", "Driver LED/relay dan tahap penguat.", "Jangan menebak urutan kaki dari bentuk kemasan saja."],
    ["MOSFET", "Transistor efek medan yang dikendalikan tegangan pada gate.", "N/P-channel, RDS(on), gate threshold, tegangan, dan arus.", "Terminal umum: gate, drain, source; cek datasheet.", "Gunakan datasheet dan prosedur ESD; periksa kemungkinan gate charge.", "Switching beban dan pengendali motor.", "Gate sensitif terhadap listrik statis; gunakan proteksi yang sesuai."],
    ["IC Regulator Tegangan", "IC yang menjaga tegangan keluaran pada nilai tertentu.", "Tegangan input/output, arus, dropout, dan disipasi.", "Kode seri serta package menentukan pinout.", "Verifikasi pin input-ground-output dan ukur tegangan tanpa melampaui spesifikasi.", "Catu daya stabil untuk rangkaian.", "Perhatikan heatsink dan kebutuhan kapasitor stabilisasi pada datasheet."],
    ["Op-Amp", "Penguat diferensial yang dipakai pada pengondisian sinyal analog.", "Gain-bandwidth, slew rate, input range, offset, dan catu.", "Umumnya memiliki input inverting/non-inverting dan output.", "Uji pada rangkaian dasar dengan sumber dan konfigurasi sesuai datasheet.", "Buffer sensor, penguat, komparator sederhana jika sesuai tipe.", "Tidak semua op-amp rail-to-rail; periksa batas common-mode dan output swing."],
    ["Relay", "Sakelar elektromagnetik yang memisahkan rangkaian kendali dan beban.", "Tegangan coil, rating kontak, jenis kontak NO/NC, dan isolasi.", "Terminal coil dan kontak harus dikenali dari diagram.", "Ukur resistansi coil dan kontinuitas kontak saat diberi kendali yang sesuai.", "Mengendalikan beban melalui rangkaian kontrol.", "Gunakan driver dan diode flyback untuk coil DC jika diperlukan."],
    ["LDR dan Thermistor", "Sensor resistif yang berubah sesuai cahaya atau suhu.", "LDR berubah terhadap intensitas cahaya; NTC turun resistansi ketika suhu naik.", "Biasanya berupa sensor dua kaki; karakteristik mengikuti datasheet.", "Ukur resistansi pada kondisi cahaya/suhu berbeda secara terkontrol.", "Lampu otomatis dan pemantauan suhu.", "Kalibrasi dan respons sensor berbeda; jangan menyamakan LDR dengan termistor."],
    ["Sekering (Fuse)", "Pengaman yang memutus rangkaian ketika arus melampaui kondisi yang ditentukan.", "Arus nominal, tegangan kerja, karakteristik cepat/lambat, breaking capacity, dan I²t.", "Periksa label atau kode pada badan fuse serta ukuran fisiknya.", "Ukur kontinuitas pada fuse yang dilepas dari rangkaian dan pastikan sumber sudah terputus.", "Proteksi input catu daya dan jalur beban.", "Jangan pernah menjumper fuse atau mengganti dengan rating lebih besar tanpa analisis penyebab putus."],
    ["Transformator", "Memindahkan energi listrik melalui induksi elektromagnetik dan dapat menaikkan atau menurunkan tegangan AC.", "Tegangan primer/sekunder, rasio lilitan, frekuensi, VA, isolasi, dan temperatur.", "Kenali label primer-sekunder serta diagram pin dari pabrikan.", "Periksa kontinuitas lilitan dalam kondisi tidak terhubung sumber; pengujian bertegangan hanya oleh orang kompeten.", "Catu daya linear, isolasi, dan kopling sinyal.", "Bagian primer dapat terhubung ke listrik PLN; jangan melakukan pengujian hidup tanpa prosedur dan kompetensi."],
    ["Kristal dan Resonator", "Elemen piezoelektrik yang membantu menghasilkan frekuensi referensi stabil pada osilator.", "Frekuensi nominal, toleransi, load capacitance, ESR, dan stabilitas suhu.", "Sering berbentuk tabung logam kecil atau resonator keramik dengan kode frekuensi.", "Periksa nomor komponen dan ukur keluaran osilator dengan osiloskop atau frequency counter pada rangkaian yang benar.", "Clock mikrokontroler, jam digital, dan sistem komunikasi.", "Kristal bukan sumber sinyal aktif; ia memerlukan rangkaian osilator yang sesuai."],
    ["Speaker", "Transduser yang mengubah sinyal listrik menjadi gelombang suara.", "Impedansi nominal, daya, sensitivitas, rentang frekuensi, dan ukuran.", "Perhatikan terminal, polaritas relatif, dan label impedansi pada bodi.", "Ukur resistansi DC untuk pemeriksaan awal; nilainya biasanya tidak sama dengan impedansi nominal.", "Sistem audio, televisi, dan perangkat komunikasi.", "Jangan memberi daya melebihi rating; sinyal DC atau clipping dapat merusak voice coil."],
    ["Mikrofon", "Transduser yang mengubah tekanan suara menjadi sinyal listrik.", "Jenis dinamik/elektret/kondensor, sensitivitas, pola arah, impedansi, dan kebutuhan bias.", "Identifikasi tipe dan terminal melalui label serta datasheet.", "Uji dengan preamp dan sumber yang sesuai; mikrofon elektret memerlukan bias yang benar.", "Input mixer, perekam, interkom, dan perangkat audio.", "Jangan menghubungkan tegangan phantom atau bias sembarangan ke mikrofon yang tidak mendukung."],
    ["Saklar (Switch)", "Komponen mekanis untuk membuka, menutup, atau memilih jalur rangkaian.", "Jumlah pole/throw, rating arus-tegangan, jenis momentary/latching, dan umur mekanis.", "Jenis umum: SPST, SPDT, DPST, DPDT; periksa diagram terminal.", "Ukur kontinuitas pada setiap posisi saat rangkaian tidak bertegangan.", "Tombol kontrol, pemilih mode, dan pemutus rangkaian.", "Pastikan rating sesuai jenis beban; beban induktif dapat menimbulkan lonjakan saat switching."],
    ["Konektor", "Antarmuka yang menyambungkan kabel, PCB, atau modul agar dapat dilepas-pasang.", "Pitch, jumlah pin, arus per kontak, tegangan, keying, dan ketahanan siklus.", "Cocokkan bentuk, jumlah pin, key, serta nomor seri konektor.", "Uji kontinuitas pin-ke-pin dan periksa tidak ada pin bengkok atau short.", "Kabel daya, sinyal audio-video, sensor, dan antarmodul.", "Jangan memaksa konektor yang tampak mirip; polaritas atau susunan pin dapat berbeda."],
    ["Fotodioda", "Sensor semikonduktor yang menghasilkan arus sesuai cahaya yang diterima.", "Respons spektral, responsivitas, arus gelap, kapasitansi, dan mode bias.", "Periksa simbol dan penandaan paket; beberapa fotodioda memiliki lensa transparan.", "Gunakan sumber cahaya terkontrol dan ukur arus/tegangan dengan rangkaian pengondisi yang tepat.", "Penerima optik, sensor cahaya cepat, dan pengukur intensitas.", "Perhatikan polaritas serta arus sangat kecil; rangkaian perlu penguat transimpedansi pada aplikasi tertentu."],
    ["Optokopler", "Mengirim sinyal menggunakan cahaya untuk memberikan isolasi listrik antara input dan output.", "Tegangan isolasi, CTR, arus LED input, rating output, dan waktu switching.", "Biasanya memiliki LED di sisi input dan fototransistor/elemen optik di sisi output.", "Uji sisi LED dengan mode diode dan sisi output memakai rangkaian pembatas yang sesuai.", "Isolasi sinyal kontrol, switching catu daya, dan antarmuka mikrokontroler.", "Jangan menganggap semua optokopler memiliki CTR atau pinout yang sama; cek datasheet."],
    ["IC Logika Digital", "IC yang memproses sinyal berdasarkan level logika dan gerbang seperti AND, OR, NOT, NAND, dan XOR.", "Keluarga logika, tegangan catu, VIH/VIL, arus output, fan-out, dan package.", "Baca nomor seri IC dan pin-1 marker; cari datasheet resmi.", "Uji dengan catu sesuai batas, decoupling capacitor, input yang tidak mengambang, dan indikator output.", "Gerbang logika, flip-flop, counter, decoder, dan rangkaian kendali.", "Input CMOS yang dibiarkan floating dapat menghasilkan perilaku tak terduga; gunakan level logika yang jelas."]
  ];
  tavSemester2.branches.push(
    L("Besaran Listrik, Hukum Ohm, dan Daya", "Menganalisis tegangan, arus, hambatan, dan daya untuk rangkaian dasar.", ["Tegangan V dalam volt, arus I dalam ampere, hambatan R dalam ohm, dan daya P dalam watt.", "Hukum Ohm: V=I×R; bentuk lain I=V/R dan R=V/I.", "Daya DC pada elemen resistif: P=V×I=I²R=V²/R.", "Selalu cek satuan, rating daya, dan batas tegangan/arus komponen."], "Sumber 9 V dan resistor 1 kΩ memberi arus ideal 9 mA; daya resistor sekitar 81 mW.", ["Lupa mengubah kΩ menjadi Ω.", "Memakai resistor dengan rating daya terlalu rendah.", "Menghitung arus tanpa memeriksa kondisi rangkaian."], "Hitung arus dan daya resistor 2.2 kΩ pada 5 V, lalu bandingkan dengan rating komponen.", ["hukum ohm", "daya", "arus", "tegangan"], "Perhitungan ideal harus dilengkapi toleransi komponen dan kondisi suhu."),
    L("Rangkaian Seri, Paralel, dan Pembacaan Skema", "Mengidentifikasi node dan menghitung nilai ekuivalen rangkaian sederhana.", ["Resistor seri: Rtotal=R1+R2+…; arus ideal sama pada setiap elemen seri.", "Resistor paralel: 1/Rtotal=1/R1+1/R2+…; tegangan tiap cabang sama.", "Node adalah titik koneksi elektrik; garis silang tidak selalu berarti tersambung jika simbol tidak menunjukkan junction.", "Baca sumber, ground, input, output, dan polaritas sebelum merakit."], "Dua resistor 1 kΩ paralel memiliki hambatan ekuivalen 500 Ω.", ["Menyamakan gambar layout PCB dengan skema.", "Salah membaca node atau ground.", "Menggunakan rumus seri untuk paralel."], "Gambar rangkaian dua resistor seri dan paralel, lalu hitung R ekuivalen masing-masing.", ["seri", "paralel", "node", "skema"], "Analisis rangkaian dimulai dengan mengenali koneksi, bukan sekadar menghafal bentuk rumus."),
    L("Datasheet, Identifikasi, dan ESD", "Membaca datasheet agar komponen dipasang dan diuji sesuai spesifikasi.", ["Datasheet memuat pinout, absolute maximum ratings, recommended operating conditions, electrical characteristics, dan package.", "Nomor part dan suffix package harus cocok dengan komponen fisik.", "ESD dapat merusak komponen sensitif meski kerusakan tidak langsung terlihat.", "Gunakan wrist strap/mat ESD bila tersedia dan tangani komponen melalui bagian yang aman."], "Sebelum mengganti MOSFET, cocokkan tegangan drain-source, gate rating, RDS(on), pinout, package, dan kondisi switching.", ["Menganggap komponen dengan nama mirip selalu pin-compatible.", "Menggunakan absolute maximum sebagai kondisi operasi normal.", "Mengabaikan ESD dan orientasi pin."], "Cari datasheet satu IC atau transistor dan tandai pinout, supply range, dan batas maksimum.", ["datasheet", "pinout", "ESD", "rating"], "Data pabrikan adalah sumber utama untuk parameter, pinout, dan batas aman komponen.")
  );
  tavSemester2.quiz.push(
    Q("Jika sumber 5 V memberi tegangan pada resistor 1 kΩ, arus ideal adalah...", ["5 mA", "50 mA", "0.5 A", "5 A"],0,"I=V/R=5/1000 A=5 mA."),
    Q("Dua resistor 1 kΩ dipasang paralel memiliki R ekuivalen...", ["500 Ω", "1 kΩ", "2 kΩ", "100 Ω"],0,"Dua resistor sama dalam paralel menghasilkan setengah nilai."),
    Q("Saat mencari pinout IC, rujukan yang tepat adalah...", ["Datasheet untuk nomor komponen dan package yang persis", "Tebakan dari ukuran", "Warna PCB", "Pinout IC lain yang mirip"],0,"Pinout dapat berbeda antar model dan package.")
  );
  tavSemester2.lessonDeck = tavSemester2.branches.map((branch,index)=>({...branch,id:branch.id||"tav-s2-expand-"+index,keywords:branch.keywords||[],modelAnswer:branch.modelAnswer||branch.summary||branch.example||branch.practice}));
  tavSemester2.quizDeck = tavSemester2.quiz.slice(0,15);

  tavSemester2.branches.push(
    L("Wawasan Industri Elektronika, Industri 4.0, dan Siklus Produk", "Mengenal proses manufaktur elektronika, quality control, digitalisasi, dan dampak lingkungan.", ["Proses produk meliputi perancangan, supply chain, produksi, quality control, pengemasan, distribusi, dan akhir masa pakai.", "Industri 4.0 menghubungkan otomasi, sensor, data, dan sistem digital untuk memantau proses.", "Waste control dan pengelolaan limbah B3 harus menjadi bagian desain proses, bukan sekadar urusan akhir.", "Teknopreneur mengembangkan solusi teknologi berdasarkan kebutuhan pengguna, biaya, kelayakan, dan dampak."], "Proyek perakitan alat indikator sederhana perlu memperhitungkan BOM, waktu kerja, uji fungsi, kemasan, dan penanganan komponen rusak.", ["Menganggap QC hanya dilakukan setelah produk selesai.", "Mengabaikan limbah elektronik dan solder.", "Membuat produk tanpa menguji kebutuhan pengguna."], "Gambarkan alur produk elektronika dari ide sampai pemeriksaan akhir dan sebutkan dua titik QC.", ["industri 4.0", "quality control", "product life cycle", "waste control", "technopreneur"], "CP Fase E menekankan wawasan industri, proses produksi, digitalisasi, siklus produk, dan pengendalian limbah."),
    L("Perkakas Tangan, Pembuatan PCB, dan Budaya 5R", "Menggunakan perkakas dasar serta menjaga area kerja aman, rapi, dan terdokumentasi.", ["Kenali obeng, tang potong, tang kupas, pinset, cutter, solder, desolder pump, dan alat bantu gambar.", "Gunakan perkakas sesuai fungsi, periksa kondisi, dan simpan kembali setelah dipakai.", "Budaya 5R: Ringkas, Rapi, Resik, Rawat, Rajin.", "PCB dibuat melalui desain layout, pemilihan bahan, proses pembuatan, inspeksi jalur, dan uji kontinuitas."], "Sebelum membuat PCB, cek clearance, lebar jalur, lubang, orientasi komponen, dan kemungkinan short.", ["Menggunakan alat rusak atau tidak sesuai.", "Membuat jalur terlalu dekat tanpa mempertimbangkan tegangan/arus.", "Tidak membersihkan limbah dan serpihan."], "Buat checklist 5R sebelum dan sesudah praktik serta daftar inspeksi PCB sederhana.", ["perkakas tangan", "PCB", "5R", "budaya kerja"], "Pembuatan PCB dan perkakas harus mengikuti SOP, keselamatan, dan kemampuan fasilitas sekolah."),
    L("Dasar Teknik Digital dan Sistem Bilangan", "Memahami representasi biner dan level logika sebagai dasar rangkaian digital.", ["Sistem desimal memakai basis 10; biner memakai basis 2; setiap digit biner disebut bit.", "Konversi bilangan kecil dapat dilakukan dengan pembagian berulang atau penjumlahan bobot 2 pangkat.", "Level HIGH/LOW ditentukan oleh rentang tegangan input/output pada keluarga logika.", "Tabel kebenaran menunjukkan keluaran untuk semua kombinasi input."], "Biner 1011₂ = 8+0+2+1 = 11₁₀.", ["Membaca biner dari kanan tanpa bobot posisi.", "Menganggap HIGH selalu tepat 5 V.", "Mengabaikan batas VIH/VIL pada datasheet."], "Konversikan 13 desimal ke biner dan buat tabel kebenaran untuk dua input.", ["biner", "sistem bilangan", "logic level", "truth table"], "Level logika bukan nilai universal; selalu cocokkan dengan datasheet dan sistem supply."),
    L("Gerbang Logika, Aljabar Boolean, dan Karnaugh Map", "Menganalisis fungsi digital dan menyederhanakan logika sebelum implementasi.", ["AND menghasilkan 1 jika semua input 1; OR menghasilkan 1 jika minimal satu input 1; NOT membalik input.", "NAND dan NOR merupakan gerbang universal; XOR menghasilkan 1 jika input berbeda.", "Boolean memakai variabel 0/1 dan operasi AND, OR, NOT.", "Karnaugh Map mengelompokkan minterm berdekatan untuk menyederhanakan persamaan logika."], "Fungsi Y=A·B bernilai 1 hanya saat A=1 dan B=1.", ["Menyamakan operasi Boolean dengan aritmetika biasa.", "Mengelompokkan sel K-map yang tidak berdekatan secara valid.", "Mengabaikan urutan Gray code."], "Buat tabel kebenaran AND, OR, NOT, dan sederhanakan fungsi dua variabel dari tabelnya.", ["gerbang logika", "Boolean", "Karnaugh Map", "K-map"], "Mulai dari tabel kebenaran, turunkan persamaan, lalu cek ulang semua kombinasi input."),
    L("Flip-Flop, Diagram Waktu, dan Mesin Listrik Dasar", "Mengenal penyimpanan satu bit, perubahan keadaan, dan prinsip kerja mesin listrik.", ["Flip-flop menyimpan keadaan logika dan dapat dipicu level/edge sesuai jenisnya.", "Diagram waktu menunjukkan hubungan input, clock, dan output terhadap waktu.", "Motor listrik mengubah energi listrik menjadi mekanik; generator mengubah mekanik menjadi listrik.", "Peralatan listrik harus dioperasikan sesuai rating, pengaman, dan SOP."], "D flip-flop mengambil nilai D pada tepi clock aktif lalu mempertahankannya sampai pembaruan berikutnya.", ["Menganggap flip-flop sama dengan gerbang kombinasional.", "Menyambungkan motor langsung tanpa proteksi atau driver.", "Melakukan praktik listrik tegangan tinggi tanpa supervisi."], "Gambarkan diagram waktu sederhana untuk D flip-flop dan jelaskan fungsi motor DC.", ["flip-flop", "clock", "diagram waktu", "motor listrik"], "Praktik mesin listrik harus menggunakan tegangan aman dan supervisi guru; konsep dasar tidak menggantikan SOP.")
  );
  tavSemester2.quiz.push(
    Q("Tahap quality control sebaiknya dilakukan...", ["Di beberapa tahap proses, termasuk sebelum produk diberi daya", "Hanya setelah produk dikirim", "Tidak perlu jika rangkaian menyala", "Hanya dengan melihat warna PCB"],0,"QC mencakup pemeriksaan proses dan hasil."),
    Q("Bilangan biner 1011₂ bernilai desimal...", ["11", "10", "13", "15"],0,"8+0+2+1=11."),
    Q("Gerbang AND menghasilkan output 1 jika...", ["Semua input bernilai 1", "Semua input bernilai 0", "Input selalu berbeda", "Salah satu input 0"],0,"AND hanya menghasilkan 1 jika seluruh input HIGH."),
    Q("Karnaugh Map digunakan untuk...", ["Menyederhanakan fungsi logika dari tabel kebenaran", "Mengukur tegangan PLN", "Mencari nilai resistor dari gelang warna", "Membuat grafik suhu"],0,"K-map menyederhanakan persamaan Boolean."),
    Q("Flip-flop merupakan rangkaian yang dapat...", ["Menyimpan keadaan logika", "Mengubah semua AC menjadi DC", "Membatasi arus LED saja", "Mengukur kapasitansi"],0,"Flip-flop merupakan elemen penyimpan satu bit.")
  );
  tavSemester2.lessonDeck = tavSemester2.branches.map((branch,index)=>({...branch,id:branch.id||"tav-s2-expand-"+index,keywords:branch.keywords||[],modelAnswer:branch.modelAnswer||branch.summary||branch.example||branch.practice}));
  tavSemester2.quizDeck = tavSemester2.quiz.slice(0,15);

  components.push(
    ["Breadboard (Papan Rakit)", "Media prototyping untuk menghubungkan komponen tanpa solder melalui kontak internal.", "Jumlah baris/kolom, rel daya, ukuran pitch, serta rating arus kontak.", "Baris terminal dan rel daya; rel panjang kadang terputus di tengah.", "Periksa continuity antar lubang yang seharusnya satu node; pastikan sumber mati saat mengubah koneksi.", "Eksperimen rangkaian dasar dan prototipe cepat.", "Jangan mengalirkan arus besar atau tegangan berbahaya; kontak breadboard memiliki batas."],
    ["PCB (Printed Circuit Board)", "Papan yang menyediakan jalur tembaga dan dudukan untuk komponen.", "Jumlah layer, ketebalan tembaga, clearance, track width, dan material.", "Periksa silkscreen, pad, jalur, via, serta orientasi komponen.", "Inspeksi visual, continuity, dan pemeriksaan short sebelum memberi daya.", "Produksi rangkaian elektronik dan modul.", "Desain jalur harus sesuai arus, tegangan, isolasi, dan proses manufaktur."],
    ["Buzzer", "Transduser untuk menghasilkan bunyi sebagai indikator atau alarm.", "Tipe aktif/pasif, tegangan, arus, frekuensi resonansi, dan tingkat suara.", "Label, bentuk paket, atau datasheet membedakan buzzer aktif dan transduser pasif.", "Uji dengan sinyal dan tegangan sesuai tipe; jangan memberi sinyal berlebih.", "Alarm, indikator, dan feedback perangkat.", "Buzzer aktif menghasilkan nada dengan catu; tipe pasif memerlukan sinyal penggerak."],
    ["Motor DC", "Mengubah energi listrik menjadi gerak putar.", "Tegangan nominal, arus stall, kecepatan, torsi, dan polaritas.", "Bentuk terminal dan label; tipe gear motor memiliki gearbox.", "Uji menggunakan catu berarus terbatas, driver, dan pengamanan beban mekanis.", "Robot sederhana, kipas, aktuator, dan mekanisme.", "Arus stall dapat jauh lebih tinggi dari arus normal; gunakan driver dan proteksi."],
    ["Motor Servo", "Aktuator yang mengatur posisi sudut berdasarkan sinyal kendali dan feedback internal.", "Rentang gerak, tegangan, torsi, arus puncak, dan jenis sinyal kontrol.", "Umumnya tiga kabel: catu, ground, dan signal; urutan warna berbeda antar produsen.", "Gunakan supply yang sesuai dan ground bersama untuk sinyal; cek datasheet.", "Robotika, kendali posisi, dan mekanisme kecil.", "Jangan mengambil arus servo besar dari pin regulator mikrokontroler tanpa analisis."],
    ["Sensor Ultrasonik", "Mengukur jarak dengan memancarkan dan menerima gelombang ultrasonik.", "Jarak ukur, sudut deteksi, frekuensi, waktu respons, dan tegangan.", "Modul biasanya memiliki pemancar dan penerima ultrasonik serta pin trigger/echo.", "Uji dengan target pada jarak berbeda; perhatikan level tegangan output.", "Pengukur jarak dan sistem deteksi objek.", "Permukaan miring, lunak, atau kondisi lingkungan dapat mengurangi akurasi."],
    ["Sensor Hall", "Mendeteksi medan magnet dan mengubahnya menjadi sinyal listrik.", "Tipe linear/switch, sensitivitas, polaritas magnet, dan tegangan supply.", "Tentukan tipe analog atau digital melalui kode/datasheet.", "Uji dengan magnet pada orientasi dan jarak yang terkendali.", "Pengukur putaran, posisi magnet, dan arus pada sensor tertentu.", "Sensitivitas dan arah kutub magnet berbeda menurut tipe sensor."],
    ["Sensor Suhu Digital", "Mengubah suhu menjadi data digital melalui antarmuka tertentu.", "Rentang suhu, akurasi, resolusi, waktu respons, dan protokol.", "Kenali nomor IC, pinout, serta I²C/1-Wire/SPI jika digunakan.", "Bandingkan pembacaan dengan sumber suhu terkontrol dan perhatikan alamat bus.", "Pemantauan suhu dan sistem kontrol.", "Akurasi bukan sama dengan resolusi; gunakan datasheet dan kalibrasi."],
    ["Mikrokontroler", "IC komputer kecil dengan CPU, memori, GPIO, timer, dan periferal pada satu chip.", "Tegangan supply, clock, memori, jumlah GPIO, ADC, PWM, dan protokol.", "Identifikasi nomor chip, package, dan pin-1; board development dapat berbeda.", "Gunakan pinout resmi, supply stabil, dan prosedur pemrograman sesuai board.", "Kontrol sensor, aktuator, dan sistem embedded.", "Jangan menganggap semua GPIO toleran 5 V; cek batas input tiap chip."],
    ["IC Timer 555", "IC timer serbaguna untuk menghasilkan delay, osilasi, atau pulsa.", "Tegangan supply, arus output, frekuensi, duty cycle, dan tipe bipolar/CMOS.", "DIP-8/SOIC-8 dengan orientasi pin ditentukan notch atau dot.", "Gunakan skema referensi dan cek pin 1; ukur output pada rangkaian aman.", "Astable oscillator, monostable pulse, dan timer sederhana.", "Perhitungan ideal dipengaruhi toleransi R/C dan variasi tipe IC."],
    ["Regulator Switching (Buck/Boost)", "Konverter daya yang mengatur tegangan dengan switching dan komponen penyimpan energi.", "Input/output range, arus, efisiensi, ripple, switching frequency, dan thermal.", "Modul sering memiliki terminal IN/OUT; jangan mengandalkan label saja tanpa verifikasi.", "Uji dengan beban terkontrol, current limit, dan ukur ripple serta suhu.", "Catu daya DC efisien untuk perangkat portable dan embedded.", "Induktor, layout, dan kompensasi memengaruhi stabilitas; tegangan output dapat berbahaya."],
    ["Baterai dan Sel", "Menyimpan energi kimia dan menyediakan sumber DC.", "Kimia sel, tegangan nominal, kapasitas, C-rate, proteksi, dan suhu.", "Label kimia, polaritas, tipe ukuran, dan modul BMS.", "Ukur tegangan dengan alat yang sesuai dan periksa kondisi fisik; jangan membuka sel.", "Catu portable, backup, dan perangkat elektronik.", "Jangan short, overcharge, menusuk, atau membuang baterai sembarangan; ikuti SOP."],
    ["Sekering Resettable PTC", "Komponen proteksi yang resistansinya meningkat saat arus berlebih/panas.", "Hold current, trip current, tegangan maksimum, waktu trip, dan suhu lingkungan.", "Kode part dan ukuran paket; sering tampak seperti disk atau SMD.", "Ukur resistansi awal dan periksa perilaku hanya pada rangkaian uji terkontrol.", "Proteksi port, catu, dan beban dari kondisi overcurrent.", "PTC bukan pengganti universal fuse; pemulihan dan rating harus sesuai datasheet."],
    ["Varistor (MOV)", "Komponen proteksi yang resistansinya turun tajam pada tegangan tertentu untuk membatasi lonjakan.", "Tegangan varistor, energi surge, arus puncak, dan degradasi.", "Bentuk cakram dengan kode nominal; cocokkan nomor komponen.", "Pemeriksaan visual dan uji khusus oleh teknisi; jangan menguji surge secara improvisasi.", "Proteksi lonjakan pada input dan jalur daya.", "MOV dapat menua dan gagal; perlu desain fuse/thermal protection yang benar."],
    ["Termistor NTC/PTC", "Resistor yang karakteristiknya berubah kuat terhadap temperatur.", "Koefisien suhu, nilai nominal, toleransi, disipasi, dan konstanta waktu.", "Kode atau bentuk sensor; NTC umumnya turun R saat suhu naik, PTC dapat naik R.", "Ukur resistansi saat suhu berubah perlahan dan terkontrol.", "Sensor suhu atau pembatas arus masuk.", "Karakteristik dan batas suhu spesifik harus dilihat dari datasheet."],
    ["Potensiometer Audio", "Pengatur level sinyal dengan resistansi variabel dan taper yang dirancang untuk kontrol audio.", "Nilai, taper log/linear, jumlah gang, dan rating daya.", "Biasanya tiga terminal per gang; penomoran pin bergantung arah pandang.", "Ukur perubahan resistansi wiper sambil memutar pada rangkaian mati.", "Volume, balance, dan kontrol level.", "Taper logaritmik sering dipakai untuk volume, tetapi desain tertentu memakai taper lain."],
    ["Jack Audio TRS/TRRS", "Konektor untuk membawa sinyal audio dan pada tipe tertentu mikrofon atau kanal tambahan.", "Jumlah kontak, diameter, wiring standard, dan impedansi/level sinyal.", "TRS memiliki tip-ring-sleeve; TRRS memiliki satu ring tambahan.", "Gunakan pinout sesuai standar perangkat; continuity test kabel dilakukan saat tidak tersambung.", "Headphone, microphone, line input/output.", "TRRS memiliki beberapa susunan standar; jangan mengasumsikan pin mic selalu sama."],
    ["Antena", "Struktur konduktif yang mengirim atau menerima gelombang elektromagnetik.", "Frekuensi, bandwidth, gain, impedansi, polarisasi, dan ukuran.", "Bentuk dapat berupa whip, PCB trace, patch, atau dipole; identifikasi band.", "Uji dengan alat RF yang sesuai; hindari transmitter tanpa beban atau antena yang tepat.", "Radio, Wi-Fi, Bluetooth, dan sistem video nirkabel.", "RF dapat mengganggu sistem; gunakan batas daya dan aturan spektrum setempat."],
    ["Kamera/Modul Image Sensor", "Mengubah cahaya menjadi data gambar melalui sensor dan optik.", "Resolusi, ukuran pixel, frame rate, interface, dan sensitivitas.", "Kenali konektor FPC, orientasi, dan model modul.", "Uji dengan board serta kabel sesuai; periksa tegangan dan interface.", "Sistem visi, dokumentasi, dan perangkat multimedia.", "Konektor fleksibel mudah rusak; jangan pasang saat supply aktif."]
  );
  const encyclopediaLessons = components.map((c) => L(
    c[0],
    c[1],
    ["Karakteristik utama: " + c[2], "Cara mengenali: " + c[3], "Cara uji dasar: " + c[4], "Contoh penggunaan: " + c[5]],
    c[6],
    ["Tidak memeriksa datasheet.", "Mengukur pada rangkaian aktif tanpa prosedur.", "Mengabaikan rating tegangan, arus, daya, atau polaritas."],
    "Tuliskan simbol atau bentuk komponen, parameter penting, dan satu prosedur pemeriksaan yang aman.",
    [c[0].toLowerCase(), "komponen", "elektronika", "datasheet"],
    "Entri ensiklopedia ini adalah pengenalan dasar. Nilai dan pinout spesifik harus selalu diverifikasi melalui datasheet pabrikan."
  ));
  const encyclopedia = makeSubject("ensiklopedia-komponen", "Ensiklopedia Komponen Elektronika", "fa-microchip",
    "Referensi komponen pasif, aktif, sensor, dan pengendali: fungsi, ciri, parameter, pengujian, dan keselamatan.",
    ["Gunakan ensiklopedia sebagai tempat mengenali komponen sebelum membaca skema atau melakukan praktik.", "Setiap komponen memiliki variasi tipe dan batas kerja; datasheet pabrikan tetap menjadi rujukan utama."],
    encyclopediaLessons,
    [
      Q("Satuan hambatan resistor adalah...", ["Ohm", "Farad", "Henry", "Watt-hour"], 0, "Hambatan listrik dinyatakan dalam ohm."),
      Q("Pada kapasitor elektrolit, hal yang wajib diperhatikan adalah...", ["Polaritas", "Warna meja", "Nomor kelas", "Arah cahaya"], 0, "Kapasitor elektrolit umumnya berpolaritas."),
      Q("Garis pada bodi dioda penyearah umumnya menandai...", ["Katoda", "Anoda", "Gate", "Base"], 0, "Garis pada bodi umumnya menandai katoda."),
      Q("LED harus dipasang dengan...", ["Pembatas arus yang sesuai", "Hubungan langsung ke sumber tanpa resistor/driver", "Kaki yang dihubung singkat", "Tegangan tak terbatas"], 0, "LED memerlukan pembatas arus."),
      Q("Transistor BJT memiliki terminal...", ["Base, collector, emitter", "Gate, drain, source", "Anoda, katoda", "Input, output, ground saja"], 0, "BJT memiliki base, collector, dan emitter."),
      Q("MOSFET dikendalikan terutama melalui...", ["Tegangan gate", "Arus pada lampu", "Putaran poros", "Suhu meja"], 0, "MOSFET adalah komponen yang dikendalikan oleh medan listrik di gate."),
      Q("Sebelum mengidentifikasi pin IC, rujukan terbaik adalah...", ["Datasheet sesuai nomor komponen", "Menebak dari ukuran", "Mengikuti warna kabel", "Menganggap semua package sama"], 0, "Pinout berbeda menurut seri dan package."),
      Q("Saat menguji resistansi, rangkaian sebaiknya...", ["Tidak diberi tegangan", "Diberi tegangan maksimum", "Dipegang pada kaki terbuka", "Disambungkan ke ground langsung"], 0, "Pengukuran resistansi dilakukan pada rangkaian mati dan aman.")
    ],
    [sourceCP, { label: "Datasheet Texas Instruments", url: "https://www.ti.com/" }, { label: "Datasheet onsemi", url: "https://www.onsemi.com/" }, { label: "Datasheet Microchip", url: "https://www.microchip.com/" }]
  );

  // Semester 2 expansion: add breadth to every existing pack without overwriting the original modules.
  const semester2Expansion = {
    "s2-ppkn":[
      L("Negara Kesatuan Republik Indonesia dan Desentralisasi","Memahami hubungan pusat-daerah dan pentingnya menjaga persatuan dalam tata kelola negara.",["NKRI memiliki satu kedaulatan negara dengan pembagian urusan pemerintahan sesuai konstitusi dan aturan.","Otonomi daerah memberi ruang mengelola kebutuhan lokal, tetapi tetap dalam kerangka NKRI.","Persatuan tidak berarti menghapus identitas daerah atau keberagaman."],"Kebijakan kebersihan lingkungan sekolah dapat diputuskan bersama dengan aturan umum, lalu pelaksanaan dibagi sesuai kebutuhan kelas.",["Menganggap otonomi berarti daerah berdiri sendiri.","Menyamakan persatuan dengan keseragaman."],"Jelaskan dua manfaat dan satu batas otonomi daerah.",["NKRI","otonomi","desentralisasi"]),
      L("Hak Asasi Manusia dan Perlindungan Martabat","Menilai kasus hak manusia dengan prinsip martabat, keadilan, dan aturan.",["HAM melekat pada manusia dan perlu dihormati serta dilindungi.","Hak dapat memiliki batas yang sah untuk melindungi hak orang lain dan kepentingan umum.","Penyelesaian pelanggaran perlu bukti, prosedur, dan pemulihan."],"Perundungan digital melanggar martabat; simpan bukti, laporkan melalui kanal aman, dan hindari menyebarkan ulang konten korban.",["Menyebarkan ulang konten yang melanggar privasi.","Menganggap hukuman sosial tanpa proses sebagai keadilan."],"Analisis kasus sederhana: hak siapa terdampak dan solusi apa yang aman serta adil?",["HAM","martabat","perlindungan"])
    ],
    "s2-bindo":[
      L("Teks Eksposisi dan Argumentasi Berbasis Bukti","Menyampaikan pendapat dengan tesis, alasan, data, dan simpulan yang logis.",["Tesis menyatakan posisi penulis.","Argumen menjelaskan alasan dan didukung bukti yang relevan.","Simpulan merangkum posisi tanpa menambahkan klaim baru yang belum dibahas.","Bedakan fakta, opini, dan inferensi."],"Tulisan tentang keselamatan bengkel harus memakai SOP atau data kecelakaan sebagai bukti, bukan hanya pendapat pribadi.",["Mengutip data tanpa sumber.","Menggunakan serangan pribadi sebagai argumen.","Menganggap korelasi pasti sebab-akibat."],"Tulis paragraf argumentasi tentang pentingnya APD dengan satu bukti dan satu penjelasan.",["argumentasi","tesis","bukti"]),
      L("Presentasi dan Diskusi Kritis","Menyusun presentasi yang ringkas, terstruktur, dan responsif terhadap audiens.",["Tentukan tujuan, audiens, dan satu pesan utama.","Gunakan struktur pembuka, isi, simpulan, serta sumber visual.","Saat diskusi, tanggapi gagasan dengan alasan dan ajukan pertanyaan klarifikasi.","Cantumkan sumber kutipan, gambar, dan data."],"Presentasi proyek elektronika menjelaskan masalah, rancangan, hasil pengukuran, keterbatasan, dan langkah berikutnya.",["Slide terlalu penuh teks.","Menyembunyikan keterbatasan data.","Membaca slide tanpa berinteraksi."],"Buat kerangka presentasi 5 slide untuk hasil proyek kelompok.",["presentasi","diskusi","literasi"])
    ],
    "s2-binggris":[
      L("Giving Instructions and Safety Advice","Memberi instruksi dan saran keselamatan dengan bahasa Inggris yang jelas.",["Imperatives digunakan untuk instruksi: Connect the probe, Turn off the supply.","Should/shouldn't digunakan untuk saran: You should wear safety glasses.","Sequence markers: first, next, then, finally.","Gunakan kata kerja tindakan yang spesifik."],"First, switch off the power. Next, check the polarity. Finally, test the circuit.",["Menggunakan kalimat ambigu.","Mencampur instruksi dengan saran tanpa konteks."],"Tuliskan 5 instruksi keselamatan laboratorium dalam bahasa Inggris.",["imperative","should","procedure"]),
      L("Recount: Reporting a Past Activity","Menceritakan kegiatan lampau secara kronologis dan reflektif.",["Recount menjelaskan pengalaman/peristiwa yang telah terjadi.","Orientation memberi siapa, kapan, dan di mana; events disusun kronologis; reorientation/reflection dapat menutup teks.","Simple Past dipakai untuk peristiwa lampau; time connectors menjaga urutan."],"Last Friday, our group assembled a simple LED circuit. We checked the resistor value before testing it.",["Menggunakan present tense untuk semua peristiwa lampau.","Urutan peristiwa tidak jelas."],"Buat recount 6 kalimat tentang kegiatan praktik atau belajar.",["recount","simple past","sequence"])
    ],
    "s2-mtk":[
      L("Barisan dan Deret Aritmetika","Menentukan pola beda tetap, suku ke-n, dan jumlah beberapa suku.",["Barisan aritmetika memiliki beda tetap d.","U_n=a+(n−1)d.","S_n=n/2(a+U_n).","Periksa apakah pola benar-benar memiliki beda konstan."],"5, 8, 11, 14 memiliki d=3; suku ke-10 adalah 5+9×3=32.",["Menggunakan n×d tanpa suku awal.","Mengira semua pola linear adalah barisan aritmetika."],"Tentukan suku ke-15 dari 4, 7, 10, 13, ...",["barisan","beda","deret"]),
      L("Trigonometri pada Segitiga Siku-siku","Menghubungkan sudut dengan perbandingan sisi untuk menghitung tinggi dan jarak.",["sin θ = sisi depan/miring; cos θ = sisi samping/miring; tan θ = depan/samping.","Tentukan sudut acuan dan sisi yang berhadapan/berdekatan dengan benar.","Gunakan kalkulator sesuai mode derajat/radian soal."],"Jika tan θ=tinggi/jarak mendatar, tinggi dapat dihitung saat jarak dan sudut diketahui.",["Menukar sisi depan dan samping.","Mode kalkulator salah.","Menggunakan rumus tanpa menggambar segitiga."],"Gambar segitiga siku-siku dan tandai sisi sin, cos, tan untuk satu sudut.",["trigonometri","sin","cos","tan"])
    ],
    "s2-sejarah":[
      L("Pergerakan Nasional dan Perubahan Strategi","Menganalisis perubahan bentuk perjuangan melalui organisasi, pendidikan, pers, dan politik.",["Pergerakan nasional berkembang melalui organisasi dan jaringan gagasan.","Strategi berubah sesuai kondisi sosial-politik dan peluang yang tersedia.","Hindari menjelaskan sejarah dengan satu sebab tunggal."],"Bandingkan peran pendidikan, organisasi, dan pers dalam membangun kesadaran nasional.",["Menganggap semua organisasi memiliki tujuan dan strategi identik.","Menilai masa lalu hanya dengan standar masa kini tanpa konteks."],"Pilih dua organisasi pergerakan dan bandingkan tujuan serta strategi mereka.",["pergerakan nasional","organisasi","kolonialisme"]),
      L("Proklamasi dan Pembentukan Negara","Memahami proklamasi sebagai peristiwa, proses, dan awal pembentukan institusi negara.",["Proklamasi menyatakan kemerdekaan, tetapi pembentukan negara membutuhkan keputusan dan institusi lanjutan.","Analisis peran tokoh, kondisi, sumber, dan urutan peristiwa.","Pisahkan fakta yang terdokumentasi dari cerita populer yang belum terverifikasi."],"Pembacaan sumber tentang 17 Agustus 1945 perlu membedakan teks proklamasi, kesaksian, dan interpretasi sejarawan.",["Menganggap satu narasi populer sebagai satu-satunya sumber.","Mengabaikan proses setelah proklamasi."],"Susun kronologi 4 peristiwa penting sekitar proklamasi dengan sumber.",["proklamasi","kemerdekaan","kronologi"])
    ],
    "s2-pabp":[
      L("Amanah, Adil, dan Tanggung Jawab dalam Kehidupan","Menghubungkan nilai akhlak dengan keputusan dan tindakan sehari-hari.",["Amanah berarti menjaga kepercayaan dan melaksanakan tugas dengan benar.","Adil berarti memberi hak secara proporsional dan tidak berat sebelah.","Tanggung jawab mencakup pengakuan kesalahan dan usaha memperbaiki dampak."],"Saat meminjam alat praktik, amanah berarti menggunakan sesuai SOP, mengembalikan, dan melaporkan jika rusak.",["Menganggap amanah hanya berkaitan dengan barang.","Menyamakan adil dengan memperlakukan semua kasus tanpa mempertimbangkan keadaan."],"Berikan contoh amanah dan adil dalam kerja kelompok.",["amanah","adil","tanggung jawab"]),
      L("Tabayyun dan Etika Informasi","Memeriksa informasi sebelum mempercayai atau menyebarkannya.",["Periksa sumber asli, tanggal, konteks, dan bukti.","Jangan menyebarkan kabar yang belum jelas karena dapat merugikan orang.","Kritik isi informasi tanpa menyerang pribadi."],"Jika beredar pesan tentang perubahan jadwal ujian, konfirmasi pada guru atau kanal sekolah sebelum meneruskan.",["Meneruskan pesan karena banyak orang membagikannya.","Menganggap tangkapan layar selalu asli."],"Buat checklist 4 langkah untuk memeriksa kabar di grup kelas.",["tabayyun","informasi","etika digital"])
    ],
    "s2-pjok":[
      L("Perencanaan Kebugaran dan Prinsip FITT","Merancang aktivitas kebugaran dengan frekuensi, intensitas, waktu, dan jenis yang sesuai.",["FITT: Frequency, Intensity, Time, Type.","Tingkatkan beban bertahap dan beri waktu pemulihan.","Sesuaikan dengan kemampuan, kondisi, dan keselamatan; bukan mengejar target ekstrem."],"Rencana pemula dapat mengatur beberapa sesi aktivitas ringan-sedang per minggu lalu menilai kenyamanan dan pemulihan.",["Menaikkan intensitas terlalu cepat.","Mengabaikan rasa sakit atau tanda bahaya."],"Buat rencana kebugaran satu minggu yang realistis dengan prinsip FITT.",["FITT","kebugaran","pemulihan"]),
      L("Sportivitas, Kerja Sama, dan Strategi Permainan","Mengembangkan keterampilan gerak sambil menghormati aturan dan rekan.",["Strategi permainan menyesuaikan ruang, kemampuan tim, dan aturan.","Komunikasi membantu koordinasi dan pengambilan keputusan.","Sportivitas mencakup jujur, menghormati lawan, dan menerima keputusan yang adil."],"Dalam permainan beregu, komunikasi posisi dan passing yang tepat lebih berguna daripada hanya mengejar skor individu.",["Mengabaikan keselamatan demi menang.","Menyalahkan anggota tim setelah kesalahan."],"Tulis tiga aturan kerja sama yang akan diterapkan tim saat latihan.",["sportivitas","strategi","kerja sama"])
    ],
    "s2-informatika":[
      L("Data, Representasi, dan Kualitas Informasi","Mengolah data agar dapat dipakai untuk keputusan yang masuk akal.",["Data mentah perlu dibersihkan, diberi konteks, dan diperiksa satuannya.","Bedakan data numerik, kategorikal, dan teks.","Sampel yang bias dapat menghasilkan kesimpulan yang salah.","Grafik harus memiliki label dan skala yang tidak menyesatkan."],"Nilai quiz perlu dicatat dengan jumlah peserta dan waktu, bukan hanya menampilkan persentase tanpa konteks.",["Menghapus nilai yang berbeda tanpa alasan.","Menganggap data kecil selalu mewakili semua orang."],"Sebutkan dua potensi bias dalam survei kebiasaan belajar.",["data","bias","representasi"]),
      L("Keamanan Akun dan Privasi Digital","Melindungi identitas, akun, dan informasi dari akses yang tidak sah.",["Gunakan kata sandi panjang dan unik; gunakan pengelola kata sandi jika tersedia.","Aktifkan MFA bila disediakan dan jangan membagikan OTP.","Periksa domain, izin aplikasi, dan tautan login sebelum memasukkan kredensial.","Minimalkan data pribadi yang dibagikan."],"Tag komunitas sebaiknya dibagikan hanya ke orang yang memang ingin ditambahkan; email dan data sekolah tidak perlu dipajang.",["Membagikan kode pemulihan.","Menggunakan kata sandi sama di semua layanan.","Menganggap situs HTTPS pasti aman."],"Buat checklist keamanan akun untuk pelajar.",["privasi","phishing","MFA"])
    ],
    "s2-pipas":[
      L("Perubahan Lingkungan dan Pencemaran","Menjelaskan sumber, dampak, dan upaya mengurangi pencemaran secara berbasis bukti.",["Pencemaran dapat terjadi pada udara, air, tanah, dan kebisingan.","Bedakan sumber pencemar, jalur paparan, dampak, dan pihak terdampak.","Pengamatan dan pengukuran perlu metode serta satuan yang jelas.","Pencegahan dan pengurangan limbah sering lebih efektif daripada penanganan setelah terjadi."],"Limbah solder dan baterai bekas harus dipisahkan sesuai SOP, tidak dibuang sembarangan ke saluran air.",["Menganggap semua limbah memiliki risiko sama.","Menarik kesimpulan dari satu pengamatan tanpa pembanding."],"Petakan satu sumber pencemaran di sekitar sekolah dan usulkan langkah yang dapat diuji.",["pencemaran","lingkungan","limbah"]),
      L("Energi, Teknologi, dan Dampak Sosial","Menilai teknologi berdasarkan manfaat, risiko, sumber daya, dan dampaknya pada manusia.",["Teknologi memecahkan masalah tetapi dapat menimbulkan dampak samping.","Analisis siklus hidup meliputi bahan, produksi, pemakaian, dan akhir masa pakai.","Keputusan berkelanjutan mempertimbangkan ekonomi, lingkungan, dan sosial."],"Perangkat elektronik hemat energi tetap perlu pengelolaan baterai dan e-waste saat rusak.",["Menilai teknologi hanya dari harga atau kecepatan.","Mengabaikan dampak limbah dan akses masyarakat."],"Bandingkan dua solusi teknologi dengan kriteria manfaat, biaya, risiko, dan dampak lingkungan.",["energi","teknologi","keberlanjutan"])
    ]
  };
  S2.forEach(subject => {
    const additions = semester2Expansion[subject.id] || [];
    const existing = new Set((subject.branches || []).map(branch => branch.title));
    additions.forEach(branch => { if (!existing.has(branch.title)) subject.branches.push(branch); });
    subject.lessonDeck = subject.branches.map((branch,index) => ({...branch,id:branch.id||subject.id+"-s2-expand-"+index,keywords:branch.keywords||[],modelAnswer:branch.modelAnswer||branch.summary||branch.example||branch.practice}));
    subject.quizDeck = subject.quiz.slice(0,15);
  });

  function addNav(app) {
    const desktop = document.querySelector("#desktopSidebar nav");
    if (desktop && !desktop.querySelector('[data-view="semester2"]')) {
      const group = document.createElement("div");
      group.innerHTML = '<div class="nav-section-label">Semester berikutnya</div><div class="navBtn-wrap relative"><button class="navBtn w-full flex items-center gap-3 text-left rounded-2xl px-4 py-3 text-sm text-slate-300 hover:bg-white/5 transition relative" data-view="semester2"><i class="fa-solid fa-graduation-cap w-6 text-center"></i><span class="nav-label">Semester 2 • Fase E</span><span class="nav-indicator"></span></button><span class="sidebar-tooltip">Semester 2 • Fase E</span></div>';
      desktop.appendChild(group);
    }
    const mobile = document.getElementById("mobileMoreMenu");
    if (mobile && !mobile.querySelector('[data-view="semester2"]')) {
      const button = document.createElement("button");
      button.className = "navBtn w-full flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-slate-200";
      button.dataset.view = "semester2";
      button.innerHTML = '<i class="fa-solid fa-graduation-cap w-5"></i>Semester 2 • Fase E';
      mobile.appendChild(button);
      const community = document.createElement("a");
      community.href = "/community.html";
      community.className = "flex items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-slate-200 hover:bg-white/5";
      community.innerHTML = '<i class="fa-solid fa-users w-5"></i>Komunitas Beta';
      mobile.appendChild(community);
    }
    if (desktop && !desktop.querySelector('a[href="/community.html"]')) {
      const link = document.createElement("a");
      link.href = "/community.html";
      link.className = "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm text-slate-300 hover:bg-white/5";
      link.innerHTML = '<i class="fa-solid fa-users w-6 text-center"></i><span class="nav-label">Komunitas Beta</span>';
      desktop.appendChild(link);
    }
  }

  function addStyles() {
    if (document.getElementById("nexa-learning-enhancements-style")) return;
    const style = document.createElement("style");
    style.id = "nexa-learning-enhancements-style";
    style.textContent = [
      ".nexa-dashboard{display:grid;gap:18px}",
      ".nexa-hero{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(240px,.6fr);gap:20px;align-items:center;padding:clamp(20px,4vw,34px);border:1px solid rgba(96,165,250,.17);border-radius:30px;background:radial-gradient(480px 220px at 85% 8%,rgba(59,130,246,.19),transparent 60%),linear-gradient(135deg,rgba(17,31,54,.98),rgba(7,13,25,.98))}",
      ".nexa-kicker{font-size:10px;font-weight:800;letter-spacing:.18em;text-transform:uppercase;color:#7dd3fc}",
      ".nexa-hero h2{font-family:Outfit,sans-serif;font-size:clamp(28px,4vw,42px);font-weight:800;line-height:1.08;color:#fff;margin-top:10px}",
      ".nexa-hero p{color:#a9bad0;line-height:1.7;margin-top:12px;max-width:680px;font-size:13px}",
      ".nexa-action-row{display:flex;flex-wrap:wrap;gap:9px;margin-top:20px}",
      ".nexa-action{border:1px solid rgba(148,163,184,.15);background:rgba(255,255,255,.055);border-radius:13px;padding:11px 14px;font-size:12px;font-weight:700;color:#e2e8f0}",
      ".nexa-action.primary{background:#2563eb;border-color:#3b82f6;color:white}",
      ".nexa-panel{border:1px solid rgba(148,163,184,.12);background:linear-gradient(180deg,rgba(15,27,45,.95),rgba(7,14,26,.96));border-radius:24px;padding:18px;min-width:0}",
      ".nexa-panel h3{font-family:Outfit,sans-serif;font-weight:700;color:#f8fafc;font-size:17px}",
      ".nexa-panel-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px}",
      ".nexa-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:11px}",
      ".nexa-metric{border:1px solid rgba(148,163,184,.1);background:rgba(255,255,255,.035);border-radius:18px;padding:15px;min-width:0}",
      ".nexa-metric strong{display:block;color:#fff;font-size:clamp(20px,3vw,27px);font-weight:800;margin-top:7px}",
      ".nexa-metric span{color:#94a3b8;font-size:11px}",
      ".nexa-grid-two{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(280px,.85fr);gap:16px}",
      ".nexa-progress{height:8px;border-radius:99px;background:#1e293b;overflow:hidden;margin-top:9px}",
      ".nexa-progress>i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#38bdf8,#6366f1)}",
      ".nexa-course-row{display:grid;grid-template-columns:42px minmax(0,1fr) auto;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid rgba(148,163,184,.1)}",
      ".nexa-course-row:last-child{border-bottom:0}",
      ".nexa-course-icon{width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:rgba(59,130,246,.12);color:#93c5fd}",
      ".nexa-muted{color:#94a3b8;font-size:11px;line-height:1.6}",
      ".nexa-profile-hero{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:20px}",
      ".nexa-avatar{width:112px;height:112px;border-radius:28px;overflow:hidden;border:2px solid rgba(96,165,250,.3);background:#091425;display:grid;place-items:center;position:relative}",
      ".nexa-avatar img{width:100%;height:100%;object-fit:cover}",
      ".nexa-avatar label{position:absolute;inset:auto 0 0;background:rgba(0,0,0,.68);padding:7px;text-align:center;font-size:10px;color:#fff;cursor:pointer}",
      ".nexa-profile-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}",
      ".nexa-profile-actions button{font-size:11px}",
      ".nexa-subject-link{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid rgba(148,163,184,.08)}",
      ".nexa-subject-link:last-child{border:0}",
      ".nexa-subject-link button{border:1px solid rgba(96,165,250,.2);border-radius:10px;padding:8px 10px;color:#bfdbfe;font-size:11px}",
      ".nexa-notice{border:1px solid rgba(245,158,11,.22);background:rgba(120,53,15,.13);color:#fcd9a1;border-radius:16px;padding:13px 15px;font-size:11px;line-height:1.65}",
      ".nexa-section-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}",
      ".nexa-mini-card{border:1px solid rgba(148,163,184,.1);background:rgba(255,255,255,.025);border-radius:18px;padding:15px}",
      ".nexa-mini-card h4{color:#fff;font-weight:700;font-size:13px}",
      ".nexa-mini-card p{color:#94a3b8;font-size:11px;line-height:1.6;margin-top:7px}",
      ".nexa-song-status{font-size:10px;color:#93c5fd;margin-top:6px}",
      "@media(max-width:900px){.nexa-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.nexa-grid-two{grid-template-columns:1fr}.nexa-section-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}",
      "@media(max-width:640px){.nexa-hero{grid-template-columns:1fr}.nexa-profile-hero{grid-template-columns:auto 1fr}.nexa-profile-hero .nexa-profile-score{grid-column:1/-1}.nexa-avatar{width:84px;height:84px;border-radius:22px}.nexa-section-grid{grid-template-columns:1fr}.nexa-course-row{grid-template-columns:38px minmax(0,1fr) auto}.nexa-panel{padding:15px}.nexa-metric{padding:12px}}"
    ].join("");
    document.head.appendChild(style);
    const betaStyle = document.createElement("style");
    betaStyle.id = "nexa-beta-ui-overrides";
    betaStyle.textContent = `
      :root{--nexa-font-body:"Manrope","Inter",system-ui,sans-serif;--nexa-font-display:"Space Grotesk","Manrope",sans-serif}
      html,body,button,input,textarea,select{font-family:var(--nexa-font-body)!important}
      h1,h2,h3,h4,.title-font,.nexa-hero h2,.nexa-panel h3{font-family:var(--nexa-font-display)!important;letter-spacing:-.035em}
      #content.content-inner{padding-top:clamp(12px,1.8vw,22px)!important}
      .nexa-dashboard{width:100%;max-width:1460px;margin-inline:auto;gap:16px}
      .nexa-dashboard>section{min-width:0;animation:nexaSectionIn .42s ease both}
      .nexa-dashboard>section:nth-child(2){animation-delay:.04s}
      .nexa-dashboard>section:nth-child(3){animation-delay:.08s}
      .nexa-dashboard>section:nth-child(4){animation-delay:.12s}
      .nexa-dashboard>section:nth-child(5){animation-delay:.16s}
      .nexa-hero{grid-template-columns:minmax(0,1.3fr) minmax(250px,.7fr);gap:18px;padding:clamp(20px,3vw,30px);border-radius:26px;min-height:218px}
      .nexa-hero h2{font-size:clamp(28px,3.6vw,42px);line-height:1.08}
      .nexa-hero p{font-size:13px;line-height:1.75;max-width:650px}
      .nexa-action-row{gap:8px;margin-top:16px}
      .nexa-action{border-radius:12px;transition:transform .18s ease,border-color .18s ease,background .18s ease}
      .nexa-action:hover{transform:translateY(-2px);border-color:rgba(96,165,250,.36)}
      .nexa-panel{border-radius:22px;padding:18px}
      .nexa-panel-head{margin-bottom:12px}
      .nexa-metrics{grid-template-columns:repeat(5,minmax(0,1fr));gap:9px}
      .nexa-metric{border-radius:17px;padding:13px}
      .nexa-metric strong{font-size:clamp(18px,2.2vw,25px)}
      .nexa-grid-two{gap:14px}
      .nexa-section-grid{gap:10px}
      .nexa-mini-card{transition:transform .2s ease,border-color .2s ease,background .2s ease;cursor:pointer}
      .nexa-mini-card:hover{transform:translateY(-3px);border-color:rgba(96,165,250,.28);background:rgba(255,255,255,.045)}
      .nexa-notice{border-radius:15px}
      #content .nexa-dashboard .nexa-kicker{letter-spacing:.16em}
      #content .nexa-dashboard .nexa-panel h3{font-size:17px}
      #content .nexa-dashboard .nexa-course-row{gap:10px}
      #content .nexa-dashboard [data-enhance-view="developer"]{border-color:rgba(244,114,182,.22)}
      @keyframes nexaSectionIn{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}
      @media(max-width:1100px){.nexa-metrics{grid-template-columns:repeat(3,minmax(0,1fr))}}
      @media(max-width:900px){.nexa-hero{grid-template-columns:1fr;min-height:0}.nexa-grid-two{grid-template-columns:1fr}.nexa-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}}
      @media(max-width:640px){
        #content.content-inner{padding:12px 12px 104px!important}
        .nexa-dashboard{gap:12px}
        .nexa-hero{padding:20px 17px;border-radius:22px;gap:14px}
        .nexa-hero h2{font-size:29px}
        .nexa-hero p{font-size:12px;line-height:1.65}
        .nexa-action-row{gap:7px}
        .nexa-action{padding:10px 11px;font-size:11px}
        .nexa-panel{padding:15px;border-radius:19px}
        .nexa-metric{padding:11px;border-radius:15px}
        .nexa-metric span{font-size:10px}
        .nexa-metric strong{font-size:19px}
        .nexa-course-row{grid-template-columns:36px minmax(0,1fr) auto;gap:8px}
        .nexa-course-icon{width:36px;height:36px;border-radius:12px}
        .nexa-mini-card{padding:12px}
        .nexa-section-grid{grid-template-columns:1fr}
        .nexa-profile-hero{grid-template-columns:auto minmax(0,1fr);gap:12px}
        .nexa-profile-score{grid-column:1/-1}
      }
      @media(prefers-reduced-motion:reduce){.nexa-dashboard>section,.nexa-action,.nexa-mini-card{animation:none!important;transition:none!important}}
    `;
    document.head.appendChild(betaStyle);
  }

  function install(app, ambient) {
    if (!app || app.__nexaLearningEnhancementsInstalled) return;
    app.__nexaLearningEnhancementsInstalled = true;
    addStyles();
    addNav(app);

    const baseGetAll = app.getAllSubjects.bind(app);
    const baseRender = app.render.bind(app);
    const baseNavigate = app.navigate.bind(app);
    const betaDashboardRender = app.renderDashboard.bind(app);
    const generalSubjects = S2;
    const initialSubjects = baseGetAll();
    const tavCategory = initialSubjects.map(s => s.category).find(c => c && c.id === "tav");
    const officialBase = "https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/";
    const phaseESources = {
      ppkn: { label: "Pendidikan Pancasila — Fase E (CP/ATP)", url: officialBase + "sd-sma/pendidikan-pancasila/fase-e/" },
      bindo: { label: "Bahasa Indonesia — Fase E (CP/ATP)", url: officialBase + "sd-sma/bahasa-indonesia/fase-e/" },
      binggris: { label: "Bahasa Inggris — Fase E (CP/ATP)", url: officialBase + "sd-sma/bahasa-inggris/fase-e/" },
      mtk: { label: "Matematika — Fase E (CP/ATP)", url: officialBase + "sd-sma/matematika/fase-e/" },
      sejarah: { label: "Sejarah — Fase E (CP/ATP)", url: officialBase + "sd-sma/sejarah/fase-e/" },
      informatika: { label: "Informatika — Fase E (CP/ATP)", url: officialBase + "sd-sma/informatika/fase-e/" },
      pipas: { label: "Projek IPAS SMK — Fase E", url: officialBase + "smk/projek-ilmu-pengetahuan-alam-dan-sosial/" },
      k3lh: { label: "Dasar-dasar Teknik Elektronika SMK — Fase E", url: officialBase + "smk/dasar-dasar-teknik-elektronika/" },
      dle: { label: "Dasar-dasar Teknik Elektronika SMK — Fase E", url: officialBase + "smk/dasar-dasar-teknik-elektronika/" },
      alatukur: { label: "Dasar-dasar Teknik Elektronika SMK — Fase E", url: officialBase + "smk/dasar-dasar-teknik-elektronika/" },
      psav: { label: "Teknik Audio Video SMK — Fase F, kelas XI–XII", url: officialBase + "smk/teknik-audio-video/" },
      mikro: { label: "Teknik Audio Video SMK — Fase F, kelas XI–XII", url: officialBase + "smk/teknik-audio-video/" }
    };
    initialSubjects.forEach((viewSubject) => {
      const subject = viewSubject.category?.subjects?.find(item => item.id === viewSubject.id) || viewSubject;
      const source = phaseESources[subject.id];
      if (!source) return;
      const kept = (subject.sources || []).filter(item => !/Fase F/i.test(item.label || ""));
      subject.sources = [source, ...kept.filter(item => item.url !== source.url)].slice(0, 6);
      if (["psav","mikro"].includes(subject.id)) {
        subject.curriculumMeta = {
          ...(subject.curriculumMeta || {}),
          phaseLabel: "Fase F • Konsentrasi Teknik Audio Video • XI–XII",
          phaseNotice: "Materi lanjutan konsentrasi; bukan fondasi Fase E kelas X."
        };
      } else {
        subject.curriculumMeta = {
          ...(subject.curriculumMeta || {}),
          phaseLabel: "Fase E • Kelas X SMK",
          phaseNotice: "Urutan materi Semester 1/2 mengikuti ATP sekolah."
        };
      }
    });
    const specificSemesterSources = {
      "s2-ppkn": phaseESources.ppkn,
      "s2-bindo": phaseESources.bindo,
      "s2-binggris": phaseESources.binggris,
      "s2-mtk": phaseESources.mtk,
      "s2-sejarah": phaseESources.sejarah,
      "s2-informatika": phaseESources.informatika,
      "s2-pjok": { label: "PJOK Fase E Kelas X", url: "https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/sd-sma/pendidikan-jasmani-olahraga-dan-kesehatan-pjok/fase-e/" },
      "s2-pipas": phaseESources.pipas,
      "tav-s2-fase-e": phaseESources.dle
    };
    generalSubjects.forEach((subject) => {
      const source = specificSemesterSources[subject.id];
      if (source) subject.sources = [source, ...sourceMap.filter(item => item.url !== source.url)];
      subject.curriculumMeta = {
        ...(subject.curriculumMeta || {}),
        phaseLabel: "Fase E • Kelas X SMK",
        phaseNotice: "Materi penguatan Semester 2; sesuaikan urutan dan kedalaman dengan ATP guru/sekolah."
      };
    });
    tavSemester2.curriculumMeta = {
      phaseLabel: "Fase E • Dasar-dasar Teknik Elektronika",
      phaseNotice: "Materi fondasi kelas X, relevan sebagai dasar jalur Teknik Audio Video."
    };
    encyclopedia.curriculumMeta = {
      phaseLabel: "Fase E • Referensi dasar komponen",
      phaseNotice: "Entri ini bersifat pengenalan. Pinout dan rating wajib diperiksa melalui datasheet komponen yang tepat."
    };
    const pabp = generalSubjects.find(subject => subject.id === "s2-pabp");
    if (pabp) pabp.sources = [
      { label: "Portal CP & ATP Pendidikan Agama dan Budi Pekerti — pilih mata pelajaran sesuai agama", url: officialBase },
      { label: "Buku dan sumber belajar SIBI", url: "https://buku.kemdikbud.go.id/" }
    ];
    encyclopedia.sources = [
      phaseESources.dle,
      { label: "Texas Instruments — Datasheet dan referensi komponen", url: "https://www.ti.com/" },
      { label: "onsemi — Datasheet dan referensi komponen", url: "https://www.onsemi.com/" },
      { label: "Microchip — Datasheet dan dokumentasi", url: "https://www.microchip.com/" }
    ];
    tavSemester2.sources = [
      phaseESources.dle,
      { label: "Teknik Audio Video SMK — Fase F kelas XI–XII", url: phaseESources.psav.url },
      { label: "Keselamatan listrik — OSHA", url: "https://www.osha.gov/electrical" }
    ];
    const addOnce = (category, item) => {
      if (category && !category.subjects.some(s => s.id === item.id)) category.subjects.push(item);
    };
    if (tavCategory) {
      addOnce(tavCategory, tavSemester2);
      addOnce(tavCategory, encyclopedia);
    }
    app.semester2Category = semesterCategory;
    app.semester2Subjects = generalSubjects;
    app.getAllSubjects = function () {
      const base = baseGetAll();
      return base.concat(generalSubjects.map(s => ({ ...s, category: semesterCategory })));
    };
    app.getSubject = function (id) {
      return this.getAllSubjects().find(s => s.id === id);
    };

    const baseAchievements = app.getAchievements.bind(app);
    app.getVerifiedQuizStreak = function () {
      const dayKey = value => {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";
        const parts = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit"
        }).formatToParts(date);
        const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
        return values.year + "-" + values.month + "-" + values.day;
      };
      const days = new Set((this.state.studyLog || [])
        .filter(item => item?.action === "quiz_finished" && /diverifikasi server/i.test(String(item.detail || "")))
        .map(item => dayKey(item.date))
        .filter(Boolean));
      const today = dayKey(Date.now());
      const yesterdayDate = new Date(today + "T00:00:00Z");
      yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
      const yesterday = yesterdayDate.toISOString().slice(0, 10);
      let cursor = days.has(today) ? today : days.has(yesterday) ? yesterday : "";
      let streak = 0;
      while (cursor && days.has(cursor)) {
        streak++;
        const date = new Date(cursor + "T00:00:00Z");
        date.setUTCDate(date.getUTCDate() - 1);
        cursor = date.toISOString().slice(0, 10);
      }
      return streak;
    };
    app.getAchievements = function () {
      const streak = this.getVerifiedQuizStreak();
      const achievements = baseAchievements().filter(item => item.title !== "Streak Belajar");
      if (streak >= 3) {
        achievements.unshift({
          icon: "fa-fire",
          title: "Konsistensi Kuis",
          desc: "Memiliki catatan kuis yang ditandai terverifikasi server selama " + streak + " hari berturut-turut.",
          tone: "rose",
          earned: true,
          rank: 1,
          rarity: "epic"
        });
      }
      return achievements.slice(0, 10).map((item, index) => ({ ...item, rank: index + 1 }));
    };

    app.renderDashboard = function () {
      const user = this.state.user || {};
      const subjects = this.getAllSubjects();
      const study = Number(this.state.stats.totalStudySeconds || 0);
      const today = Number(this.state.stats.todayStudySeconds || 0);
      const target = Math.max(5, Number(this.state.stats.goalMinutes || 30));
      const targetPercent = Math.min(100, Math.round(today / (target * 60) * 100));
      const achievements = this.getAchievements();
      const verifiedStreak = this.getVerifiedQuizStreak();
      const best = this.getBestSubject();
      const weak = this.getWeakSubjects().slice(0, 4);
      const recent = subjects.filter(s => this.state.progress[s.id] && this.state.progress[s.id].lastOpen)
        .sort((a,b) => new Date(this.state.progress[b.id].lastOpen) - new Date(this.state.progress[a.id].lastOpen)).slice(0,4);
      const s2Count = generalSubjects.length;
      return '<div class="nexa-dashboard fade-in">' +
        '<section class="nexa-hero">' +
          '<div><div class="nexa-kicker">Pusat belajar • Pembelajaran AI</div>' +
            '<h2>Halo, ' + h(user.name || "Pelajar") + '.</h2>' +
            '<p>Mulai dari konsep yang belum kuat, lanjutkan modul yang tertunda, atau gunakan sesi fokus. Progres belajarmu tetap disimpan pada ruang belajar yang sudah ada.</p>' +
            '<div class="nexa-action-row"><button class="nexa-action primary" id="startFocusFromDashboard"><i class="fa-solid fa-bullseye mr-2"></i>Mulai fokus</button><button class="nexa-action" id="enhanceMusicOpen"><i class="fa-solid fa-headphones mr-2"></i>Music Studio</button><button class="nexa-action" id="enhanceAmbientToggle"><i class="fa-solid fa-wave-square mr-2"></i>Musik ambient</button><button class="nexa-action" data-enhance-view="semester2"><i class="fa-solid fa-graduation-cap mr-2"></i>Semester 2</button></div>' +
            '<div class="nexa-song-status" id="enhanceAmbientStatus">Musik ambient mati • tekan tombol untuk mulai</div>' +
          '</div>' +
          '<div class="nexa-panel"><div class="nexa-kicker">Target hari ini</div><div class="flex items-end justify-between gap-3 mt-2"><strong class="text-3xl text-white">' + Math.floor(today/60) + '<span class="text-sm text-slate-400"> / ' + target + ' menit</span></strong><button id="editDailyGoal" class="text-xs text-sky-300">Ubah target</button></div><div class="nexa-progress"><i style="width:' + targetPercent + '%"></i></div><p class="nexa-muted mt-3">' + targetPercent + '% tercapai. ' + (targetPercent >= 100 ? "Target harian tercapai." : "Sesi pendek yang konsisten lebih berguna daripada mengejar angka saja.") + '</p><div class="nexa-muted mt-3">Kelas ' + h(user.kelas || "—") + ' • Profil belajar lokal/cloud</div></div>' +
        '</section>' +
        '<section class="nexa-metrics">' +
          '<div class="nexa-metric"><span><i class="fa-regular fa-clock mr-1"></i> Total belajar</span><strong>' + this.fmtTime(study) + '</strong></div>' +
          '<div class="nexa-metric"><span><i class="fa-solid fa-circle-question mr-1"></i> Quiz selesai</span><strong>' + Number(this.state.stats.quizAttempts || 0) + '</strong></div>' +
          '<div class="nexa-metric"><span><i class="fa-solid fa-medal mr-1"></i> Pencapaian</span><strong>' + achievements.length + '</strong></div>' +
          '<div class="nexa-metric"><span><i class="fa-solid fa-book-open mr-1"></i> Mata pelajaran</span><strong>' + subjects.length + '</strong></div>' +
          '<div class="nexa-metric"><span><i class="fa-solid fa-fire mr-1"></i> Streak kuis tercatat</span><strong>' + verifiedStreak + ' hari</strong><span>Zona waktu Asia/Jakarta</span></div>' +
        '</section>' +
        '<section class="nexa-grid-two">' +
          '<div class="nexa-panel"><div class="nexa-panel-head"><div><div class="nexa-kicker">Rekomendasi</div><h3 class="mt-1">Lanjutkan belajar</h3></div><button class="nexa-action" data-enhance-view="semester2">Materi terbaru</button></div>' +
          (weak.length ? weak.map(s => '<div class="nexa-course-row"><div class="nexa-course-icon"><i class="fa-solid ' + h(s.icon || "fa-book") + '"></i></div><div class="min-w-0"><div class="font-bold text-sm text-white">' + h(s.title) + '</div><div class="nexa-muted">Skor terbaik ' + Number(this.state.progress[s.id]?.bestScore || 0) + '% • ' + h(s.category?.title || "Materi") + '</div></div><button class="nexa-action" data-open-subject="' + h(s.id) + '">Buka</button></div>').join("") : '<p class="nexa-muted">Belum ada riwayat. Pilih satu materi untuk memulai.</p>') +
          '</div>' +
          '<div class="nexa-panel"><div class="nexa-panel-head"><div><div class="nexa-kicker">Jalur belajar</div><h3 class="mt-1">Area utama</h3></div></div>' +
            '<div class="nexa-section-grid">' +
              '<button class="nexa-mini-card text-left" data-enhance-view="semester2"><h4><i class="fa-solid fa-graduation-cap text-sky-300 mr-2"></i>Semester 2</h4><p>' + s2Count + ' paket penguatan untuk materi Fase E.</p></button>' +
              '<button class="nexa-mini-card text-left" data-enhance-view="tav"><h4><i class="fa-solid fa-microchip text-sky-300 mr-2"></i>Jalur TAV</h4><p>Fondasi elektronika, alat ukur, sistem audio-video, dan komponen.</p></button>' +
              '<button class="nexa-mini-card text-left" data-enhance-view="profile"><h4><i class="fa-solid fa-user text-sky-300 mr-2"></i>Profil belajar</h4><p>Periksa progres, catatan, pencapaian, serta cadangan data.</p></button>' +
            '</div>' +
          '</div>' +
        '</section>' +
        '<section class="nexa-panel"><div class="nexa-panel-head"><div><div class="nexa-kicker">Aktivitas</div><h3 class="mt-1">Terakhir dibuka</h3></div></div>' +
          (recent.length ? '<div class="nexa-section-grid">' + recent.map(s => '<div class="nexa-mini-card"><h4>' + h(s.title) + '</h4><p>' + h(s.desc || "") + '</p><button class="nexa-action mt-3" data-open-subject="' + h(s.id) + '">Lanjutkan</button></div>').join("") + '</div>' : '<p class="nexa-muted">Belum ada aktivitas. Mulai dari materi Semester 2 atau pilih mapel di menu belajar.</p>') +
        '</section>' +
        '<section class="nexa-notice">Catatan kurikulum: materi Semester 2 di sini adalah rekomendasi penguatan Fase E. Urutan pembelajaran dan asesmen akhir tetap mengikuti ATP serta kebijakan guru/sekolah.</section>' +
      '</div>';
    };

      const extraShortcuts = '<section class="nexa-panel"><div class="nexa-panel-head"><div><div class="nexa-kicker">Akses cepat</div><h3 class="mt-1">Ruang belajar dan komunitas</h3><p class="nexa-muted mt-1">Menu penting dibuat lebih mudah dijangkau dari dashboard.</p></div></div><div class="nexa-section-grid"><button class="nexa-mini-card text-left" data-enhance-view="profile"><h4><i class="fa-solid fa-user-astronaut text-sky-300 mr-2"></i>Profil & progres</h4><p>Ubah profil, lihat pencapaian, ekspor cadangan, dan kelola data belajar.</p></button><a class="nexa-mini-card text-left" href="/community.html"><h4><i class="fa-solid fa-users text-sky-300 mr-2"></i>Teman belajar</h4><p>Tambah teman dan buka chat privat. Fitur komunitas masih beta.</p></a><button class="nexa-mini-card text-left" id="enhanceMusicOpen"><h4><i class="fa-solid fa-headphones text-sky-300 mr-2"></i>Music Studio</h4><p>Pilih file lokal, URL audio, atau musik ambient untuk sesi fokus.</p></button><button class="nexa-mini-card text-left" data-enhance-view="developer"><h4><i class="fa-solid fa-heart text-rose-300 mr-2"></i>Apresiasi Developer</h4><p>Kenali pengembang, transparansi penggunaan AI, prinsip, dan cara memberi masukan beta.</p></button></div></section>';
      const oldDashboardRender = betaDashboardRender;
      app.renderDashboard = function () {
        const html = oldDashboardRender.call(this);
        const close = html.lastIndexOf("</div>");
        return close >= 0 ? html.slice(0, close) + extraShortcuts + html.slice(close) : html + extraShortcuts;
      };
    app.renderProfile = function () {
      const html = baseProfileRender.call(this);
      const summary = this.state.stats?.verifiedQuizSummary || null;
      const close = html.lastIndexOf("</div>");
      const panel = '<section class="nexa-panel"><div class="nexa-panel-head"><div><div class="nexa-kicker">Konsistensi tervalidasi</div><h3 class="mt-1">Streak belajar dari server</h3></div><span class="source-badge">Rekap akun</span></div><p class="nexa-muted">Streak dihitung dari quiz yang benar-benar selesai dan tercatat di backend, bukan kunjungan halaman atau timer. Rekap membutuhkan koneksi akun.</p><div class="nexa-metrics mt-4"><div class="nexa-metric"><span>Streak saat ini</span><strong>' + Number(summary?.streakDays ?? this.state.stats?.serverVerifiedStreak ?? 0) + ' hari</strong></div><div class="nexa-metric"><span>Hari belajar terverifikasi (30 hari)</span><strong>' + Number(summary?.verifiedStudyDays30 || 0) + '</strong></div><div class="nexa-metric"><span>Quiz terverifikasi selesai</span><strong>' + Number(summary?.completedVerifiedAttempts || 0) + '</strong></div></div><div class="nexa-action-row"><button class="nexa-action primary" data-verified-summary><i class="fa-solid fa-cloud-arrow-down mr-2"></i>Perbarui rekap dari server</button><span class="nexa-muted">' + (summary?.latestVerifiedAt ? 'Terakhir diverifikasi: ' + h(new Date(summary.latestVerifiedAt).toLocaleString("id-ID")) : 'Belum mengambil rekap server di perangkat ini.') + '</span></div></section>';
      return close >= 0 ? html.slice(0, close) + panel + html.slice(close) : html + panel;
    };
    app.renderProfile = function () {
      const user = this.state.user || {};
      const total = Number(this.state.stats.totalStudySeconds || 0);
      const today = Number(this.state.stats.todayStudySeconds || 0);
      const target = Math.max(5, Number(this.state.stats.goalMinutes || 30));
      const pct = Math.min(100, Math.round(today/(target*60)*100));
      const subjects = this.getAllSubjects();
      const ranked = subjects.map(s => ({
        subject:s,
        score:Number(this.state.progress[s.id]?.bestScore || 0),
        progress:Number(this.courseProgress(s) || 0)
      })).sort((a,b) => Math.max(b.score,b.progress)-Math.max(a.score,a.progress));
      const achievements = this.getAchievements();
      const verifiedStreak = this.getVerifiedQuizStreak();
      const notes = Object.values(this.state.notes || {}).filter(v => String(v || "").trim()).length;
      const name = user.name || "Pelajar";
      const avatar = this.state.profile.photo
        ? '<img src="' + h(this.state.profile.photo) + '" alt="Foto profil">'
        : '<span class="text-4xl font-extrabold text-white">' + h(name.charAt(0).toUpperCase()) + '</span>';
      return '<div class="nexa-dashboard fade-in">' +
        '<section class="nexa-panel nexa-profile-hero">' +
          '<div class="nexa-avatar">' + avatar + '<label for="profilePhotoEdit"><i class="fa-solid fa-camera mr-1"></i>Ganti foto<input type="file" id="profilePhotoEdit" accept="image/*" class="hidden"></label></div>' +
          '<div class="min-w-0"><div class="nexa-kicker">Profil belajar</div><h2 class="title-font text-3xl font-extrabold text-white mt-2 break-words">' + h(name) + '</h2><p class="text-sm text-slate-400 mt-2">' + h(user.kelas || "Kelas belum diisi") + ' • Absen ' + h(user.absen || "—") + '</p><div class="nexa-profile-actions"><button class="nexa-action" data-edit-profile="name">Edit nama</button><button class="nexa-action" data-edit-profile="kelas">Edit kelas</button><button class="nexa-action" data-edit-profile="absen">Edit absen</button></div></div>' +
          '<div class="nexa-profile-score nexa-panel"><div class="nexa-kicker">Progres materi</div><strong class="block text-4xl text-white mt-2">' + (ranked.length ? Math.round(ranked.reduce((n,x)=>n+x.progress,0)/ranked.length) : 0) + '%</strong><div class="nexa-progress"><i style="width:' + (ranked.length ? Math.round(ranked.reduce((n,x)=>n+x.progress,0)/ranked.length) : 0) + '%"></i></div><p class="nexa-muted mt-2">Rata-rata progres modul yang tercatat.</p></div>' +
        '</section>' +
        '<section class="nexa-metrics">' +
          '<div class="nexa-metric"><span>Total belajar</span><strong>' + h(this.fmtTime(total)) + '</strong></div>' +
          '<div class="nexa-metric"><span>Quiz selesai</span><strong>' + Number(this.state.stats.quizAttempts || 0) + '</strong></div>' +
          '<div class="nexa-metric"><span>Sesi fokus</span><strong>' + Number(this.state.stats.focusSessions || 0) + '</strong></div>' +
          '<div class="nexa-metric"><span>Catatan</span><strong>' + notes + '</strong></div>' +
          '<div class="nexa-metric"><span>Streak kuis tercatat</span><strong>' + verifiedStreak + ' hari</strong></div>' +
        '</section>' +
        '<section class="nexa-grid-two">' +
          '<div class="nexa-panel"><div class="nexa-panel-head"><div><div class="nexa-kicker">Kebiasaan belajar</div><h3 class="mt-1">Target hari ini</h3></div><span class="text-sky-300 font-bold text-sm">' + pct + '%</span></div><div class="nexa-progress"><i style="width:' + pct + '%"></i></div><p class="nexa-muted mt-3">' + Math.floor(today/60) + ' dari ' + target + ' menit.</p><div class="nexa-action-row"><button class="nexa-action" id="editDailyGoal">Ubah target</button><button class="nexa-action" id="startFocusFromDashboard">Mulai fokus</button></div></div>' +
          '<div class="nexa-panel"><div class="nexa-panel-head"><div><div class="nexa-kicker">Data milikmu</div><h3 class="mt-1">Cadangan & akun</h3></div></div><p class="nexa-muted">Ekspor cadangan secara berkala. Foto dan file musik tetap tersimpan di perangkat ini dan tidak selalu ikut tersinkron ke cloud.</p><div class="space-y-2 mt-4"><button data-export-profile class="nexa-action primary w-full"><i class="fa-solid fa-download mr-2"></i>Ekspor cadangan</button><label class="nexa-action block text-center cursor-pointer">Pulihkan dari cadangan JSON<input id="backupImportInput" type="file" accept="application/json,.json" class="hidden"></label><button id="rawRecoveryExport" class="nexa-action w-full">Ekspor data mentah</button><button id="profileLogoutBtn" class="nexa-action w-full">Keluar dari profil</button><button id="resetLearningDataBtn" class="nexa-action w-full" style="border-color:rgba(245,158,11,.25);color:#fbbf24">Reset semua data</button></div></div>' +
        '</section>' +
        '<section class="nexa-panel"><div class="nexa-panel-head"><div><div class="nexa-kicker">Peta kemampuan</div><h3 class="mt-1">Materi dan progres</h3></div><button class="nexa-action" data-enhance-view="semester2">Buka Semester 2</button></div>' +
          ranked.slice(0,10).map(x => '<div class="nexa-subject-link"><div class="nexa-course-icon"><i class="fa-solid ' + h(x.subject.icon || "fa-book") + '"></i></div><div class="min-w-0 flex-1"><div class="text-xs font-bold text-white">' + h(x.subject.title) + '</div><div class="nexa-muted">Skor ' + x.score + '% • Progres ' + x.progress + '%</div><div class="nexa-progress"><i style="width:' + Math.max(x.score,x.progress) + '%"></i></div></div><button data-open-subject="' + h(x.subject.id) + '">Buka</button></div>').join("") +
        '</section>' +
        '<section class="nexa-panel"><div class="nexa-panel-head"><div><div class="nexa-kicker">Penghargaan</div><h3 class="mt-1">Achievement</h3></div><span class="nexa-muted">' + achievements.length + ' capaian</span></div>' +
          (achievements.length ? '<div class="nexa-section-grid">' + achievements.slice(0,9).map(a => '<div class="nexa-mini-card">' + this.achievementVisual(a,a.rank-1) + '<h4>' + h(a.title) + '</h4><p>' + h(a.desc) + '</p></div>').join("") + '</div>' : '<p class="nexa-muted">Achievement akan muncul setelah kamu berlatih, menyelesaikan quiz, dan mengeksplorasi materi.</p>') +
        '</section>' +
      '</div>';
    };

    const baseProfileRender = app.renderProfile.bind(app);
    const oldRenderSubject = app.renderSubject.bind(app);
    app.renderSubject = function (subject) {
      const html = oldRenderSubject(subject);
      const label = subject?.curriculumMeta?.phaseLabel;
      if (!label) return html;
      const titleMarkup = '<h2 class="title-font text-3xl md:text-5xl font-extrabold tracking-tight text-white mt-3">' + this.escapeHtml(subject.title) + '</h2>';
      const badge = '<div class="inline-flex items-center gap-2 mt-4 rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1.5 text-[10px] font-bold tracking-wide text-sky-200"><i class="fa-solid fa-graduation-cap"></i>' + h(label) + '</div>';
      const notice = '<div class="nexa-notice mt-3">' + h(subject.curriculumMeta.phaseNotice || "Sesuaikan materi dengan ATP sekolah.") + '</div>';
      return html.includes(titleMarkup) ? html.replace(titleMarkup, badge + titleMarkup.replace('</h2>', '</h2>') + notice) : html;
    };

    const oldRenderCategory = app.renderCategory.bind(app);
    app.renderCategory = function (catId) {
      if (catId !== "tav") return oldRenderCategory(catId);
      const category = tavCategory;
      if (!category) return oldRenderCategory(catId);
      const searchEl = document.getElementById("subjectSearch");
      const query = String(searchEl?.value || "").trim().toLowerCase();
      const filtered = category.subjects.filter(s => !query || [s.title,s.desc,(s.overview||[]).join(" "),(s.branches||[]).map(b=>[b.title,b.summary,(b.points||[]).join(" ")].join(" ")).join(" ")].join(" ").toLowerCase().includes(query));
      return '<div class="space-y-6 pb-24">' +
        '<section class="nexa-hero"><div><div class="nexa-kicker">Program keahlian elektronika</div><h2>Jalur Dasar Elektronika dan TAV</h2><p>Semua materi dasar, pengukuran, audio-video, mikrokontroler, dan ensiklopedia komponen tersedia di sini. Kelas X membangun fondasi Fase E; konsentrasi Teknik Audio Video berlanjut pada Fase F.</p></div><div class="nexa-notice">Fase E: Dasar-dasar Teknik Elektronika. Fase F: konsentrasi Teknik Audio Video kelas XI–XII. Ikuti ATP dan SOP praktik sekolah.</div></section>' +
        '<section class="nexa-panel"><div class="flex items-center justify-between gap-3 flex-wrap"><div><div class="nexa-kicker">Cari materi</div><h3 class="mt-1">Pilih modul TAV</h3></div><input id="subjectSearch" data-category="tav" value="' + h(query) + '" class="rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-sm text-white w-full md:w-64" placeholder="Cari komponen, alat ukur..."></section>' +
        '<section class="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">' + (filtered.length ? filtered.map(s => this.subjectCard(s)).join("") : '<div class="nexa-panel col-span-full">Materi tidak ditemukan.</div>') + '</section>' +
        '<section class="nexa-notice">Catatan: materi audio-video, penguatan power amplifier, dan sistem transmisi dapat menjadi pengantar, tetapi pembelajaran konsentrasi TAV yang mendalam mengikuti CP Fase F.</section>' +
      '</div>';
    };

    app.renderSemester2 = function () {
      const groups = [
        { title:"Mapel umum", desc:"Penguatan literasi, numerasi, kewarganegaraan, agama, sejarah, sains, dan teknologi.", list:generalSubjects },
        { title:"Elektronika untuk jalur TAV", desc:"Dasar-dasar Teknik Elektronika Fase E sebagai fondasi konsentrasi.", list:[tavSemester2] },
        { title:"Referensi praktik", desc:"Gunakan ensiklopedia saat membaca komponen atau menyiapkan praktikum.", list:[encyclopedia] }
      ];
      return '<div class="space-y-6 pb-24 fade-in"><section class="nexa-hero"><div><div class="nexa-kicker">Kelas X SMK • Fase E</div><h2>Penguatan Semester 2</h2><p>Modul lanjutan untuk memperluas konsep, latihan, dan aplikasi. Materi ini merupakan peta belajar rekomendasi, bukan pengganti ATP resmi sekolah.</p></div><div class="nexa-notice">Gunakan sesuai urutan guru. Jika suatu bab sudah dipelajari di semester 1, jadikan modulnya sebagai pendalaman atau remedial.</div></section>' +
        groups.map(g => '<section class="nexa-panel"><div class="nexa-panel-head"><div><div class="nexa-kicker">Koleksi materi</div><h3 class="mt-1">' + h(g.title) + '</h3><p class="nexa-muted mt-1">' + h(g.desc) + '</p></div><span class="source-badge">' + g.list.length + ' mapel</span></div><div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">' + g.list.map(s => this.subjectCard(s)).join("") + '</div></section>').join("") +
        '<section class="nexa-panel"><div class="nexa-kicker">Sumber dan penyesuaian</div><h3 class="mt-1">Pemeriksaan kurikulum</h3><p class="nexa-muted mt-2">CP menetapkan kompetensi fase; pembagian semester dan urutan bab ditetapkan melalui ATP sekolah. Periksa kembali kesesuaian materi dengan guru dan dokumen ajar yang digunakan.</p><div class="nexa-action-row"><a class="nexa-action" href="https://guru.kemendikdasmen.go.id/kurikulum/referensi-penerapan/capaian-pembelajaran/" target="_blank" rel="noopener">CP & ATP Kemendikdasmen</a><a class="nexa-action" href="https://buku.kemdikbud.go.id/" target="_blank" rel="noopener">Buku SIBI</a></div></section>' +
      '</div>';
    };

    const originalNavigate = app.navigate;
    app.navigate = function (view, silent, subjectId) {
      if (view === "semester2") {
        this.quizState = null;
        this.view = "semester2";
        this.subjectId = null;
        document.querySelectorAll(".navBtn").forEach(btn => btn.classList.toggle("tab-active", btn.dataset.view === "semester2"));
        const title = document.getElementById("pageTitle");
        const subtitle = document.getElementById("pageSubtitle");
        if (title) title.textContent = "Semester 2 • Fase E";
        if (subtitle) subtitle.textContent = "Materi lanjutan dan penguatan Kelas X SMK";
        this.render();
        if (!silent) this.save();
        return;
      }
      return originalNavigate.call(this, view, silent, subjectId);
    };
    app.render = function () {
      if (this.view !== "semester2") return baseRender();
      this.flushStudyTime();
      this.updateProfileQuick();
      this.updateMusicButton();
      const host = document.getElementById("content");
      if (host) host.innerHTML = this.renderSemester2();
      this.bindDynamic();
    };

    const content = document.getElementById("content");
    if (content && !content.dataset.nexaActionsBound) {
      content.dataset.nexaActionsBound = "1";
      content.addEventListener("click", async (event) => {
        const view = event.target.closest("[data-enhance-view]");
        if (view) {
          event.preventDefault();
          app.navigate(view.dataset.enhanceView);
          return;
        }
        if (event.target.closest("[data-verified-summary]")) {
          const requestId = crypto.randomUUID();
          app._verifiedSummaryRequestId = requestId;
          app.toast("Meminta rekap quiz terverifikasi dari server…", "info");
          window.parent.postMessage({ type: "nexus-tav:verified-quiz-summary", requestId }, window.location.origin);
          return;
        }
        if (event.target.closest("#enhanceMusicOpen")) {
          app.openMusicStudio();
          return;
        }
        if (event.target.closest("#enhanceAmbientToggle")) {
          const button = event.target.closest("#enhanceAmbientToggle");
          try {
            if (!ambient) throw new Error("Audio Web API tidak tersedia di browser ini.");
            await ambient.toggle();
            const active = ambient.playing;
            button.innerHTML = active ? '<i class="fa-solid fa-pause mr-2"></i>Matikan ambient' : '<i class="fa-solid fa-wave-square mr-2"></i>Musik ambient';
            const status = document.getElementById("enhanceAmbientStatus");
            if (status) status.textContent = active ? "Musik ambient sedang diputar pada volume rendah." : "Musik ambient mati.";
          } catch (e) {
            app.toast(e.message || "Musik ambient tidak dapat dijalankan.", "warn");
          }
        }
      });
    }

    // Beberapa file audio Android/WebView tidak mengisi MIME type. Ekstensi tetap dapat
    // dikenali, tetapi pemutaran baru dimulai setelah tindakan pengguna.
    // Restore the last local library selection after a refresh without autoplay.
    // Browsers intentionally revoke object URLs across page loads; rebuild them from IndexedDB.
    app.restoreSavedMusicIfAvailable = async function () {
      const id = this.state?.musicLibraryId;
      if (!id || this._nexaRestoredMusicId === id) return;
      this._nexaRestoredMusicId = id;
      try {
        const item = await this.getMusicFromLibrary(id);
        if (!item) {
          this._nexaRestoredMusicId = null;
          return;
        }
        const dock = this.ensurePersistentMusicDock();
        const audio = document.getElementById("persistentLocalAudio");
        const track = document.getElementById("musicDockTrack");
        const external = document.getElementById("musicDockExternal");
        if (item.blob && audio) {
          if (this.state.musicObjectUrl) {
            try { URL.revokeObjectURL(this.state.musicObjectUrl); } catch (_) {}
          }
          const url = URL.createObjectURL(item.blob);
          this.state.musicObjectUrl = url;
          this.state.musicFileName = item.name || "Audio lokal";
          this.state.musicMode = "local-file";
          audio.pause();
          audio.src = url;
          audio.load();
          if (track) track.textContent = this.state.musicFileName + " • library";
          if (external) external.classList.add("hidden");
          dock.classList.remove("hidden");
        } else if (item.kind === "url" && item.url) {
          this.state.musicFileName = item.name || item.url;
          if (this.getYouTubeId?.(item.url)) {
            this.state.musicMode = "youtube";
            if (track) track.textContent = this.state.musicFileName + " • YouTube";
            if (external) { external.href = item.url; external.classList.remove("hidden"); }
          } else if (audio) {
            this.state.musicMode = "url";
            audio.pause();
            audio.src = item.url;
            audio.load();
            if (track) track.textContent = this.state.musicFileName + " • URL";
            if (external) { external.href = item.url; external.classList.remove("hidden"); }
          }
          dock.classList.remove("hidden");
        }
        const play = document.getElementById("musicDockPlay");
        if (play) play.innerHTML = '<i class="fa-solid fa-play"></i>';
      } catch (error) {
        this._nexaRestoredMusicId = null;
        console.warn("Could not restore local music:", error);
      }
    };

    const baseShowApp = app.showApp.bind(app);
    app.showApp = function () {
      const result = baseShowApp();
      void this.restoreSavedMusicIfAvailable();
      return result;
    };

    if (!document.documentElement.dataset.nexaMusicInputReset) {
      document.documentElement.dataset.nexaMusicInputReset = "1";
      document.addEventListener("change", event => {
        if (event.target?.id === "localMusicFile") event.target.value = "";
      });
    }

    app.setPersistentLocalMusic = function (file) {
      const name = String(file?.name || "");
      const ext = (name.split(".").pop() || "").toLowerCase();
      const mimeByExt = {
        mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac",
        wav: "audio/wav", ogg: "audio/ogg", oga: "audio/ogg",
        opus: "audio/ogg", flac: "audio/flac", webm: "audio/webm"
      };
      const allowed = Boolean(mimeByExt[ext]);
      if (!file || !(String(file.type || "").startsWith("audio/") || allowed)) {
        this.toast("Pilih file audio MP3, M4A, AAC, WAV, OGG, Opus, FLAC, atau WebM.", "warn");
        return;
      }
      if (Number(file.size || 0) > 40 * 1024 * 1024) {
        this.toast("Batas file musik lokal 40 MB agar penyimpanan perangkat tidak cepat penuh.", "warn");
        return;
      }
      try {
        const normalizedFile = !file.type && allowed && typeof File === "function"
          ? new File([file], name, { type: mimeByExt[ext] })
          : file;
        const dock = this.ensurePersistentMusicDock();
        const audio = document.getElementById("persistentLocalAudio");
        if (!audio) throw new Error("Pemutar audio tidak ditemukan.");
        if (this.state.musicObjectUrl) {
          try { URL.revokeObjectURL(this.state.musicObjectUrl); } catch (_) {}
        }
        const url = URL.createObjectURL(normalizedFile);
        this.state.musicObjectUrl = url;
        this.state.musicFileName = name || "Audio lokal";
        this.state.musicLibraryId = null;
        this.state.musicMode = "local-file";
        this.state.musicYoutubePlaying = false;
        audio.pause();
        audio.src = url;
        audio.load();
        const track = document.getElementById("musicDockTrack");
        if (track) track.textContent = (name || "Audio lokal") + " • perangkat";
        const external = document.getElementById("musicDockExternal");
        if (external) external.classList.add("hidden");
        dock.classList.remove("hidden");
        audio.onerror = () => this.toast("Browser tidak mendukung format audio ini atau file rusak.", "warn");
        audio.play().then(() => this.save()).catch(() => {
          this.toast("File sudah siap. Tekan tombol putar pada mini-player.", "info");
        });
        this.saveMusicToLibrary(normalizedFile).then(id => {
          this.state.musicLibraryId = id;
          this.save();
          void this.refreshMusicLibraryUI();
        }).catch(error => console.warn("Could not save music to local library:", error));
      } catch (e) {
        this.toast(e.message || "File audio tidak dapat dimuat.", "warn");
      }
    };

    // The browser can reject autoplay when reopening a saved URL. Keep it visible
    // in the mini-player and let the user explicitly resume from the play control.
    app.resumePersistentMusic = async function () {
      const audio = document.getElementById("persistentLocalAudio");
      if (!audio || !audio.src) {
        this.toast("Pilih lagu dari library atau Music Studio terlebih dahulu.", "info");
        this.openMusicStudio();
        return false;
      }
      try {
        await audio.play();
        return true;
      } catch (_) {
        this.toast("Browser menahan autoplay. Tekan putar sekali lagi setelah interaksi pengguna.", "info");
        return false;
      }
    };


    // Compress profile images before storing in LocalStorage so phone uploads
    // are less likely to exceed the browser quota.
    const originalFileToDataURL = app.fileToDataURL.bind(app);
    app.fileToDataURL = async function (file) {
      if (!file || !String(file.type || "").startsWith("image/") || typeof createImageBitmap !== "function") {
        return originalFileToDataURL(file);
      }
      try {
        const bitmap = await createImageBitmap(file);
        const maxEdge = 512;
        const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
        const width = Math.max(1, Math.round(bitmap.width * scale));
        const height = Math.max(1, Math.round(bitmap.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Canvas tidak tersedia.");
        context.drawImage(bitmap, 0, 0, width, height);
        bitmap.close?.();
        const blob = await new Promise((resolve, reject) => {
          canvas.toBlob(result => result ? resolve(result) : reject(new Error("Kompresi foto gagal.")), "image/jpeg", 0.82);
        });
        return await originalFileToDataURL(blob);
      } catch (error) {
        console.warn("Avatar compression fallback:", error);
        return originalFileToDataURL(file);
      }
    };

    // Replace prompt-based profile edits with a small accessible form.
    app.editProfileField = function (field) {
      const labels = { name: "Nama tampilan", kelas: "Kelas", absen: "Nomor absen" };
      if (!labels[field] || !this.state.user) return;
      document.getElementById("nexaProfileEditDialog")?.remove();
      const current = this.state.user[field] || "";
      const modal = document.createElement("div");
      modal.id = "nexaProfileEditDialog";
      modal.className = "fixed inset-0 z-[11000] flex items-center justify-center p-4";
      modal.style.background = "rgba(2,6,23,.82)";
      modal.innerHTML = '<form class="nexa-panel w-full max-w-md" style="box-shadow:0 25px 80px rgba(0,0,0,.5)">' +
        '<div class="nexa-kicker">Pengaturan profil</div><h3 class="mt-2 mb-4">' + h(labels[field]) + '</h3>' +
        '<label class="block text-xs text-slate-400 mb-2" for="nexaProfileFieldValue">Nilai baru</label>' +
        '<input id="nexaProfileFieldValue" type="' + (field === "absen" ? "number" : "text") + '" ' +
        (field === "absen" ? 'min="1" max="99"' : 'maxlength="48"') +
        ' required value="' + h(current) + '" class="w-full rounded-xl bg-slate-950 border border-slate-700 px-4 py-3 text-white">' +
        '<p class="nexa-muted mt-2">Nama tampilan tidak harus sama dengan nama lengkap. Hindari memasukkan informasi pribadi yang tidak diperlukan.</p>' +
        '<div class="flex justify-end gap-2 mt-5"><button type="button" class="nexa-action" data-profile-edit-cancel>Batal</button><button type="submit" class="nexa-action primary">Simpan</button></div>' +
        '</form>';
      document.body.appendChild(modal);
      const input = modal.querySelector("#nexaProfileFieldValue");
      input?.focus();
      input?.select();
      modal.querySelector("[data-profile-edit-cancel]")?.addEventListener("click", () => modal.remove());
      modal.addEventListener("click", event => { if (event.target === modal) modal.remove(); });
      modal.querySelector("form")?.addEventListener("submit", event => {
        event.preventDefault();
        const value = String(input?.value || "").trim();
        if (!value || value.length > 48 || (field === "absen" && (!Number.isInteger(Number(value)) || Number(value) < 1 || Number(value) > 99))) {
          this.toast("Periksa kembali nilai yang dimasukkan.", "warn");
          return;
        }
        this.state.user[field] = field === "absen" ? String(Number(value)) : value;
        this.save();
        modal.remove();
        this.render();
        this.updateProfileQuick();
        this.toast(labels[field] + " berhasil diperbarui.", "success");
      });
    };

    // Update mobile/desktop header accessibility and provide a reliable route to profile.
    const headerProfile = document.getElementById("quickProfile");
    if (headerProfile && !headerProfile.dataset.nexaProfileButton) {
      headerProfile.dataset.nexaProfileButton = "1";
      headerProfile.style.cursor = "pointer";
      headerProfile.setAttribute("role", "button");
      headerProfile.setAttribute("tabindex", "0");
      headerProfile.setAttribute("aria-label", "Buka profil belajar");
      headerProfile.addEventListener("click", () => app.navigate("profile"));
      headerProfile.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); app.navigate("profile"); } });
    }
    if (!window.__nexaVerifiedSummaryBridge) {
      window.__nexaVerifiedSummaryBridge = true;
      window.addEventListener("message", event => {
        if (event.origin !== location.origin || event.source !== window.parent) return;
        const data = event.data;
        if (!data || data.type !== "nexus-tav:verified-quiz-summary-result" ||
            data.requestId !== app._verifiedSummaryRequestId) return;
        app._verifiedSummaryRequestId = null;
        if (!data.ok || !data.summary?.serverVerified) {
          app.toast(data.error || "Rekap server tidak dapat dimuat.", "warn");
          return;
        }
        app.state.stats.serverVerifiedStreak = Number(data.summary.streakDays || 0);
        app.state.stats.verifiedQuizSummary = data.summary;
        app.save();
        app.render();
        app.toast("Rekap quiz terverifikasi berhasil diperbarui.", "success");
      });
    }
    // Replace fragile media URL handling with explicit, browser-friendly playback states.
    app.playMusicUrl = async function (rawUrl, options = {}) {
      const url = String(rawUrl || "").trim();
      let parsed;
      try {
        parsed = new URL(url);
        if (parsed.protocol !== "https:") throw new Error("Gunakan URL HTTPS untuk musik online.");
      } catch (error) {
        this.toast(error.message || "URL musik tidak valid.", "warn");
        return false;
      }
      const videoId = this.getYouTubeId(url);
      if (videoId && !/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        this.toast("ID video YouTube tidak valid.", "warn");
        return false;
      }
      const dock = this.ensurePersistentMusicDock();
      const audio = document.getElementById("persistentLocalAudio");
      const host = document.getElementById("persistentYouTubeHost");
      const track = document.getElementById("musicDockTrack");
      const external = document.getElementById("musicDockExternal");
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        audio.onerror = null;
      }
      if (this.state.musicObjectUrl) {
        try { URL.revokeObjectURL(this.state.musicObjectUrl); } catch (_) {}
        this.state.musicObjectUrl = null;
      }
      this.state.musicUrl = url;
      this.state.musicMode = videoId ? "youtube" : "audio-url";
      this.state.musicYoutubePlaying = false;
      this.state.musicFileName = videoId ? "YouTube • " + (parsed.hostname.replace(/^www\./,"")) : (parsed.pathname.split("/").pop() || "Audio dari URL");
      this.state.musicLibraryId = options.fromLibrary ? (this.state.musicLibraryId || null) : null;
      if (external) { external.href = url; external.classList.remove("hidden"); }
      if (videoId) {
        dock.classList.add("music-youtube-active");
        if (host) {
          host.classList.remove("hidden");
          host.innerHTML = '<div class="music-youtube-mini"><iframe id="persistentYouTubeFrame" src="https://www.youtube-nocookie.com/embed/' +
            encodeURIComponent(videoId) + '?autoplay=0&playsinline=1&controls=1&rel=0&enablejsapi=1&origin=' +
            encodeURIComponent(location.origin) + '" title="Pemutar YouTube resmi" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>' +
            '<p class="text-xs text-slate-400 mt-2">Jika video tidak dapat diputar di browser ini, gunakan tombol buka sumber YouTube.</p>';
        }
        if (track) track.textContent = this.state.musicFileName;
        dock.classList.remove("hidden");
        this.toast("Pemutar YouTube ditampilkan. Tekan play di dalam pemutar jika autoplay diblokir.", "info");
      } else {
        dock.classList.remove("music-youtube-active");
        if (host) { host.classList.add("hidden"); host.innerHTML = ""; }
        if (!audio) {
          this.toast("Pemutar audio tidak ditemukan.", "warn");
          return false;
        }
        audio.src = url;
        audio.load();
        audio.onerror = () => this.toast("URL tidak mengarah ke audio yang didukung atau server sumber menolak pemutaran. Coba file audio langsung MP3, M4A, OGG, atau WAV.", "warn");
        if (track) track.textContent = this.state.musicFileName;
        dock.classList.remove("hidden");
        try {
          await audio.play();
          this.toast("Audio mulai diputar.", "success");
        } catch (error) {
          this.toast("Audio siap, tetapi browser menahan pemutaran otomatis. Tekan tombol play di mini-player.", "info");
        }
      }
      if (!options.fromLibrary && this.saveMusicUrlToLibrary) {
        const id = await this.saveMusicUrlToLibrary(url);
        if (id) this.state.musicLibraryId = id;
      }
      this.save();
      if (this.refreshMusicLibraryUI) await this.refreshMusicLibraryUI();
      return true;
    };

    // NEXA_ONLINE_MEDIA_PHASE_2
    // Official YouTube / YouTube Music link library. No scraping, stream extraction or downloads.
    app.getYouTubeId = function (rawUrl) {
      try {
        const u = new URL(String(rawUrl || ""));
        if (u.protocol !== "https:") return null;
        const host = u.hostname.toLowerCase();
        if (host === "youtu.be") return u.pathname.replace(/^\/+/, "").split("/")[0] || null;
        if (!["youtube.com","www.youtube.com","m.youtube.com","music.youtube.com","youtube-nocookie.com","www.youtube-nocookie.com"].includes(host)) return null;
        if (u.pathname === "/watch") return u.searchParams.get("v");
        const parts = u.pathname.split("/").filter(Boolean);
        const marker = parts.findIndex(x => ["embed","shorts","live"].includes(x));
        return marker >= 0 ? (parts[marker + 1] || null) : null;
      } catch (_) { return null; }
    };
    app.getYouTubePlaylistId = function (rawUrl) {
      try {
        const u = new URL(String(rawUrl || ""));
        if (u.protocol !== "https:") return null;
        if (!["youtube.com","www.youtube.com","m.youtube.com","music.youtube.com","youtu.be","youtube-nocookie.com","www.youtube-nocookie.com"].includes(u.hostname.toLowerCase())) return null;
        const id = String(u.searchParams.get("list") || "").trim();
        return /^[A-Za-z0-9_-]{2,128}$/.test(id) ? id : null;
      } catch (_) { return null; }
    };

    app.saveMusicUrlToLibrary = async function (rawUrl) {
      const url = String(rawUrl || "").trim();
      let parsed;
      try {
        parsed = new URL(url);
        if (parsed.protocol !== "https:") return null;
      } catch (_) { return null; }
      const videoId = this.getYouTubeId(url);
      const playlistId = this.getYouTubePlaylistId(url);
      const isYoutubeHost = ["youtube.com","www.youtube.com","m.youtube.com","music.youtube.com","youtu.be","youtube-nocookie.com","www.youtube-nocookie.com"].includes(parsed.hostname.toLowerCase());
      let name;
      let source = "audio-url";
      let mediaType = "audio";
      if (isYoutubeHost) {
        source = parsed.hostname.toLowerCase() === "music.youtube.com" ? "youtube-music" : "youtube";
        mediaType = playlistId ? "playlist" : "video";
        const label = source === "youtube-music" ? "YouTube Music" : "YouTube";
        name = playlistId ? label + " • Playlist " + playlistId.slice(0, 18) : label + " • Video " + String(videoId || "tautan").slice(0, 18);
      } else {
        name = decodeURIComponent(parsed.pathname.split("/").pop() || "Audio online").slice(0, 80);
      }
      try {
        const db = await this.openMusicLibraryDB();
        const id = "url-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
        const tx = db.transaction("tracks", "readwrite");
        tx.objectStore("tracks").put({ id, kind: "url", url, name, source, mediaType, createdAt: Date.now(), size: 0 });
        await new Promise((resolve, reject) => {
          tx.oncomplete = resolve;
          tx.onerror = () => reject(tx.error || new Error("Gagal menyimpan tautan musik."));
          tx.onabort = () => reject(tx.error || new Error("Penyimpanan tautan dibatalkan."));
        });
        db.close();
        return id;
      } catch (error) {
        console.warn("Music link library write failed:", error);
        return null;
      }
    };

    app.playMusicUrl = async function (rawUrl, options = {}) {
      const url = String(rawUrl || "").trim();
      let parsed;
      try {
        parsed = new URL(url);
        if (parsed.protocol !== "https:") throw new Error("Gunakan URL HTTPS untuk musik online.");
      } catch (error) {
        this.toast(error.message || "URL musik tidak valid.", "warn");
        return false;
      }
      const allowedHosts = ["youtube.com","www.youtube.com","m.youtube.com","music.youtube.com","youtu.be","youtube-nocookie.com","www.youtube-nocookie.com"];
      const isYoutube = allowedHosts.includes(parsed.hostname.toLowerCase());
      const videoId = isYoutube ? this.getYouTubeId(url) : null;
      const playlistId = isYoutube ? this.getYouTubePlaylistId(url) : null;
      if (isYoutube && !videoId && !playlistId) {
        this.toast("Tautan YouTube harus mengarah langsung ke video atau playlist. Salin tautan Bagikan dari YouTube/YT Music.", "warn");
        return false;
      }
      if (videoId && !/^[A-Za-z0-9_-]{11}$/.test(videoId)) {
        this.toast("ID video YouTube tidak valid.", "warn");
        return false;
      }

      const dock = this.ensurePersistentMusicDock();
      const audio = document.getElementById("persistentLocalAudio");
      const host = document.getElementById("persistentYouTubeHost");
      const track = document.getElementById("musicDockTrack");
      const external = document.getElementById("musicDockExternal");
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        audio.onerror = null;
      }
      if (this.state.musicObjectUrl) {
        try { URL.revokeObjectURL(this.state.musicObjectUrl); } catch (_) {}
        this.state.musicObjectUrl = null;
      }
      this.state.musicUrl = url;
      this.state.musicYoutubePlaying = false;
      this.state.musicLibraryId = options.fromLibrary ? (this.state.musicLibraryId || null) : null;
      if (external) {
        external.href = url;
        external.classList.remove("hidden");
        external.title = parsed.hostname.toLowerCase() === "music.youtube.com" ? "Buka YouTube Music resmi" : "Buka sumber resmi";
      }

      if (isYoutube) {
        const sourceName = parsed.hostname.toLowerCase() === "music.youtube.com" ? "YouTube Music" : "YouTube";
        const mediaName = playlistId ? "Playlist" : "Video";
        this.state.musicMode = "youtube";
        this.state.musicFileName = sourceName + " • " + mediaName;
        const embedBase = videoId
          ? "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(videoId)
          : "https://www.youtube-nocookie.com/embed/videoseries";
        const params = new URLSearchParams({
          autoplay: "0",
          controls: "1",
          playsinline: "1",
          rel: "0",
          enablejsapi: "1",
          origin: location.origin
        });
        if (playlistId) params.set("list", playlistId);
        if (host) {
          host.classList.remove("hidden");
          host.innerHTML = '<div class="music-youtube-mini nexa-youtube-player" style="width:100%;min-width:200px;height:200px;min-height:200px;flex:none">' +
            '<iframe id="persistentYouTubeFrame" src="' + embedBase + "?" + params.toString() +
            '" title="Pemutar YouTube resmi" width="320" height="200" style="display:block;width:100%;height:200px;min-height:200px;border:0" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>' +
            '<p class="text-xs text-slate-400 mt-2">Tekan play di pemutar resmi. Jika embed dibatasi browser, buka tautan resmi di samping.</p>';
        }
        dock.classList.add("music-youtube-active");
        dock.classList.remove("hidden");
        if (track) track.textContent = this.state.musicFileName + (playlistId ? " • " + playlistId.slice(0, 16) : "");
        this.toast("Tautan " + sourceName + " siap diputar. Pemutaran dimulai dari tombol play resmi.", "info");
      } else {
        this.state.musicMode = "audio-url";
        this.state.musicFileName = decodeURIComponent(parsed.pathname.split("/").pop() || "Audio dari URL").slice(0, 80);
        dock.classList.remove("music-youtube-active");
        if (host) { host.classList.add("hidden"); host.innerHTML = ""; }
        if (!audio) {
          this.toast("Pemutar audio tidak ditemukan.", "warn");
          return false;
        }
        audio.src = url;
        audio.load();
        audio.onerror = () => this.toast("URL tidak mengarah ke audio yang didukung atau server sumber menolak pemutaran. Coba URL file audio langsung MP3, M4A, OGG, atau WAV.", "warn");
        if (track) track.textContent = this.state.musicFileName;
        dock.classList.remove("hidden");
        try {
          await audio.play();
          this.toast("Audio mulai diputar.", "success");
        } catch (_) {
          this.toast("Audio siap, tetapi browser menahan autoplay. Tekan tombol play pada mini-player.", "info");
        }
      }
      if (!options.fromLibrary && this.saveMusicUrlToLibrary) {
        const id = await this.saveMusicUrlToLibrary(url);
        if (id) this.state.musicLibraryId = id;
        else this.toast("Pemutaran siap, tetapi tautan belum tersimpan ke library. Periksa penyimpanan perangkat.", "warn");
      }
      this.save();
      if (this.refreshMusicLibraryUI) await this.refreshMusicLibraryUI();
      return true;
    };

    // YouTube embed policy requires a player of at least 200x200 px.
    const musicDockStyleV3 = document.createElement("style");
    musicDockStyleV3.textContent = ".music-persistent-dock audio{display:block;width:100%;height:38px;margin-top:8px;border-radius:12px}.music-persistent-dock.music-youtube-active audio{display:none}.music-persistent-dock .music-youtube-mini,.music-persistent-dock .nexa-youtube-player{display:block;width:100%!important;min-width:200px;height:200px!important;min-height:200px!important;flex:none!important}.music-persistent-dock iframe{display:block;width:100%!important;height:200px!important;min-height:200px!important;border:0}.music-persistent-dock{max-width:min(420px,calc(100vw - 24px))}";
    document.head.appendChild(musicDockStyleV3);

    // Search the official YouTube / YouTube Music catalog without an API key or scraping.
    const baseOpenMusicStudio = app.openMusicStudio.bind(app);
    app.openMusicStudio = function () {
      baseOpenMusicStudio();
      const overlay = document.getElementById("musicStudioOverlay");
      if (!overlay || overlay.querySelector("#musicOnlineSearchPanel")) return;
      const library = overlay.querySelector("#musicLibraryList");
      const panel = '<section id="musicOnlineSearchPanel" class="mt-5 rounded-[24px] border border-sky-500/20 bg-sky-500/5 p-5">' +
        '<div class="font-semibold text-white"><i class="fa-solid fa-cloud-arrow-down text-sky-300 mr-2"></i>Temukan musik online</div>' +
        '<p class="text-xs text-slate-400 mt-2 leading-6">Cari lagu atau playlist di layanan resmi. Setelah memilih hasil di YouTube/YT Music, salin tautan Bagikan lalu tempel ke kolom URL di atas dan tekan Putar URL untuk menyimpannya ke Library perangkat ini.</p>' +
        '<input id="musicOnlineSearchQuery" class="music-url-input mt-3" maxlength="120" placeholder="Contoh: lo-fi study, instrumental focus, playlist..." autocomplete="off">' +
        '<div class="flex flex-wrap gap-2 mt-3"><button type="button" id="musicSearchYoutube" class="search-ref-btn"><i class="fa-brands fa-youtube text-red-400"></i> Cari di YouTube</button>' +
        '<button type="button" id="musicSearchYtMusic" class="search-ref-btn"><i class="fa-solid fa-music text-emerald-300"></i> Cari di YouTube Music</button></div>' +
        '<p class="music-url-help mt-3">Library menyimpan tautan dan metadata di perangkat (IndexedDB), bukan file lagu dari YouTube. Ketersediaan playback mengikuti pembatasan akun, wilayah, hak cipta, dan embed YouTube.</p></section>';
      if (library?.parentElement) library.parentElement.insertAdjacentHTML("beforebegin", panel);
      const queryInput = overlay.querySelector("#musicOnlineSearchQuery");
      const openSearch = (service) => {
        const q = String(queryInput?.value || "").trim();
        if (!q) {
          this.toast("Masukkan judul lagu, artis, atau playlist terlebih dahulu.", "warn");
          queryInput?.focus();
          return;
        }
        const target = service === "music"
          ? "https://music.youtube.com/search?q=" + encodeURIComponent(q)
          : "https://www.youtube.com/results?search_query=" + encodeURIComponent(q);
        window.open(target, "_blank", "noopener,noreferrer");
      };
      overlay.querySelector("#musicSearchYoutube")?.addEventListener("click", () => openSearch("youtube"));
      overlay.querySelector("#musicSearchYtMusic")?.addEventListener("click", () => openSearch("music"));
      const help = overlay.querySelector(".music-url-help");
      if (help) help.textContent = "URL mendukung tautan video YouTube, playlist YouTube, tautan music.youtube.com, atau URL HTTPS file audio langsung. Tautan akan disimpan ke Library lokal setelah diproses.";
    };

    // Expand the existing in-app index with common Indonesian / English electronics synonyms.
    const baseExploreSearch = app.getExploreSearchResults.bind(app);
    const searchAliases = {
      "hambatan": "resistor resistance ohm",
      "resistansi": "resistor resistance ohm",
      "kondensator": "kapasitor capacitor capacitance",
      "kapasitor": "capacitor kondensator",
      "dioda": "diode rectifier zener",
      "transistor": "bjt mosfet semiconductor",
      "mosfet": "metal oxide semiconductor field effect transistor",
      "avometer": "multimeter voltmeter ammeter",
      "multimeter": "avometer digital multimeter",
      "osiloskop": "oscilloscope waveform",
      "oscilloscope": "osiloskop gelombang",
      "papan rangkai": "breadboard prototyping board",
      "breadboard": "papan rangkai prototyping",
      "papan pcb": "printed circuit board",
      "pcb": "printed circuit board jalur tembaga",
      "hukum ohm": "ohms law tegangan arus hambatan",
      "rangkaian seri": "series circuit resistor",
      "rangkaian paralel": "parallel circuit resistor",
      "gerbang logika": "logic gates boolean truth table",
      "mikrokontroler": "microcontroller embedded system gpio",
      "mikrocontroller": "microcontroller mikrokontroler",
      "sensor ultrasonik": "ultrasonic sensor distance",
      "flip flop": "flip-flop sequential logic",
      "daya listrik": "electrical power watt voltage current"
    };
    app.getExploreSearchResults = function () {
      const query = String(this.globalSearchQuery || "").trim().toLowerCase().replace(/\s+/g, " ");
      const aliases = searchAliases[query];
      if (!aliases) return baseExploreSearch();
      const original = this.globalSearchQuery;
      try {
        this.globalSearchQuery = original + " " + aliases;
        return baseExploreSearch();
      } finally {
        this.globalSearchQuery = original;
      }
    };

    // Add direct, transparent external video search to the existing Explore search UI.
    const baseRenderExplore = app.renderExplore.bind(app);
    app.renderExplore = function () {
      let html = baseRenderExplore();
      const marker = 'id="googleImageExploreBtn"';
      const start = html.indexOf(marker);
      if (start < 0) return html;
      const end = html.indexOf("</button>", start);
      if (end < 0) return html;
      const button = '<button type="button" id="learningVideoSearch" class="rounded-2xl px-4 py-3 bg-red-500/10 border border-red-500/20 text-red-200 text-sm font-semibold hover:bg-red-500/20 transition"><i class="fa-brands fa-youtube mr-2"></i>Video belajar</button>';
      return html.slice(0, end + 9) + button + html.slice(end + 9);
    };
    const baseBindDynamic = app.bindDynamic.bind(app);
    app.bindDynamic = function () {
      baseBindDynamic();
      const button = document.getElementById("learningVideoSearch");
      if (button && !button.dataset.nexaBound) {
        button.dataset.nexaBound = "1";
        button.addEventListener("click", () => {
          const q = String(document.getElementById("exploreSearch")?.value || this.globalSearchQuery || "").trim();
          const query = (q || "materi pembelajaran kelas X SMK Kurikulum Merdeka") + " pembelajaran penjelasan";
          window.open("https://www.youtube.com/results?search_query=" + encodeURIComponent(query), "_blank", "noopener,noreferrer");
        });
      }
    };

    // Topic search: short, concept-specific phrases improve Commons relevance and reduce rate limits.
    app.getLiveVisualSearchQuery = function (subject, lesson) {
      const hay = [subject?.id, subject?.title, lesson?.title, lesson?.summary, ...(lesson?.keywords || [])]
        .filter(Boolean).join(" ").toLowerCase();
      const topics = [
        [/resistor|hambatan|kode warna/, "electronic resistor color code component"],
        [/kapasitor|capacitor|kondensator/, "electronic capacitor component"],
        [/dioda zener|zener/, "zener diode electronic component"],
        [/dioda|diode|penyearah/, "rectifier diode electronic component"],
        [/transistor|bjt|mosfet/, "transistor MOSFET electronic component"],
        [/multimeter|avometer/, "digital multimeter electronics"],
        [/osiloskop|oscilloscope/, "digital oscilloscope waveform"],
        [/breadboard|papan rakit/, "solderless breadboard electronics"],
        [/\bpcb\b|printed circuit board/, "printed circuit board PCB electronics"],
        [/hukum ohm|ohm.?s law/, "Ohm law simple electric circuit diagram"],
        [/rangkaian seri|series circuit/, "series resistor circuit diagram"],
        [/rangkaian paralel|parallel circuit/, "parallel resistor circuit diagram"],
        [/gerbang logika|logic gate|aljabar boolean/, "digital logic gates truth table diagram"],
        [/mikrokontroler|microcontroller|arduino/, "microcontroller development board"],
        [/sensor ultrasonik|ultrasonic/, "ultrasonic distance sensor module"],
        [/flip.?flop|diagram waktu|sequential logic/, "digital flip flop timing diagram"],
        [/ekosistem|rantai makanan/, "ecosystem food web diagram"],
        [/sel makhluk hidup|organel|biologi sel/, "animal plant cell labeled diagram"],
        [/trigonometri/, "right triangle trigonometry diagram"],
        [/eksponen|pangkat/, "exponent powers mathematics diagram"],
        [/statistika|median|modus/, "statistics mean median mode chart"],
        [/teks negosiasi|negosiasi/, "negotiation communication illustration"],
        [/puisi|diksi|citraan/, "poetry literary analysis illustration"],
        [/demokrasi|konstitusi|pancasila/, "Indonesia democracy constitution illustration"],
        [/pencemaran|polusi|limbah/, "environmental pollution education diagram"]
      ];
      const match = topics.find(([rx]) => rx.test(hay));
      if (match) return match[1];
      const title = String(lesson?.title || subject?.title || "learning topic")
        .replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 75);
      return (title + " educational diagram").trim();
    };

    app.searchCommonsVisuals = async function (query) {
      const key = String(query || "").trim().toLowerCase();
      if (!key) return [];
      if (!(this.liveVisualCache instanceof Map)) this.liveVisualCache = new Map();
      if (!this._nexaCommonsPending) this._nexaCommonsPending = new Map();
      const cached = this.liveVisualCache.get(key);
      if (cached) {
        if (Array.isArray(cached)) return cached;
        if (Date.now() - cached.savedAt < 6 * 60 * 60 * 1000) return cached.refs || [];
        this.liveVisualCache.delete(key);
      }
      if (this._nexaCommonsPending.has(key)) return this._nexaCommonsPending.get(key);
      const task = (async () => {
        const controller = typeof AbortController === "function" ? new AbortController() : null;
        const timeout = controller ? setTimeout(() => controller.abort(), 11000) : null;
        try {
          const endpoint = new URL("https://commons.wikimedia.org/w/api.php");
          endpoint.search = new URLSearchParams({
            action: "query",
            format: "json",
            origin: "*",
            generator: "search",
            gsrnamespace: "6",
            gsrsearch: key,
            gsrlimit: "8",
            prop: "imageinfo",
            iiprop: "url|extmetadata",
            iiurlwidth: "900"
          }).toString();
          const response = await fetch(endpoint.toString(), {
            method: "GET",
            mode: "cors",
            credentials: "omit",
            headers: { Accept: "application/json" },
            signal: controller?.signal
          });
          if (!response.ok) throw new Error("Commons HTTP " + response.status);
          const payload = await response.json();
          const refs = Object.values(payload?.query?.pages || {}).map(page => {
            const info = page.imageinfo?.[0];
            const meta = info?.extmetadata || {};
            const license = this.decodeCommonsText(meta.LicenseShortName?.value || meta.UsageTerms?.value);
            const author = this.decodeCommonsText(meta.Artist?.value || meta.Author?.value || meta.Credit?.value);
            const image = info?.thumburl || info?.url;
            const sourceUrl = info?.descriptionurl;
            if (!image || !sourceUrl || !author ||
                !/^https:\/\/upload\.wikimedia\.org\//i.test(image) ||
                !/^https:\/\/commons\.wikimedia\.org\//i.test(sourceUrl) ||
                !this.isCommercialCommonsLicense(license)) return null;
            return {
              title: String(page.title || "").replace(/^File:/i, "").replace(/_/g, " ").slice(0, 180),
              image,
              sourceUrl,
              author,
              license
            };
          }).filter(Boolean).slice(0, 3);
          this.liveVisualCache.set(key, { savedAt: Date.now(), refs });
          return refs;
        } finally {
          if (timeout) clearTimeout(timeout);
          this._nexaCommonsPending.delete(key);
        }
      })();
      this._nexaCommonsPending.set(key, task);
      try {
        return await task;
      } catch (error) {
        if (error?.name === "AbortError") throw new Error("Pencarian gambar melewati batas waktu.");
        throw error;
      }
    };

    // Load at most two lesson image searches at once to avoid flooding Wikimedia from mobile.
    app.loadLiveVisualForLesson = async function (subject, lesson, index) {
      const slotId = "live-visuals-" + subject.id + "-" + index;
      const slot = document.getElementById(slotId);
      if (!slot) return;
      const query = this.getLiveVisualSearchQuery(subject, lesson);
      const key = query.toLowerCase().trim();
      const refreshButton = document.querySelector('[data-refresh-visuals="' + subject.id + "-" + index + '"]');
      if (refreshButton) {
        refreshButton.disabled = true;
        refreshButton.setAttribute("aria-busy", "true");
      }
      const fallback = this.visualReferenceCard(this.getVisualRefs(subject, lesson)[0], subject, lesson);
      slot.innerHTML = fallback + '<p data-visual-loading class="text-[10px] text-slate-500">Mencari referensi gambar yang sesuai…</p>';
      try {
        const refs = await this.searchCommonsVisuals(query);
        const current = document.getElementById(slotId);
        if (!current || this.view !== "subject" || this.subjectId !== subject.id) return;
        const searchUrl = "https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&search=" + encodeURIComponent(query);
        current.innerHTML = refs.length
          ? this.renderLiveVisualGallery(refs) + fallback
          : fallback + '<div class="text-xs text-slate-500">Tidak ada gambar yang lolos pemeriksaan lisensi untuk kata kunci ini. <a class="search-ref-btn mt-2" href="' + h(searchUrl) + '" target="_blank" rel="noopener noreferrer">Lihat hasil Wikimedia Commons</a></div>';
      } catch (error) {
        console.warn("Contextual Commons search failed:", error);
        const current = document.getElementById(slotId);
        if (current && this.view === "subject" && this.subjectId === subject.id) {
          current.innerHTML = fallback + '<div class="text-xs text-amber-200/80">Referensi gambar online tidak tersedia saat ini. Diagram materi tetap dapat digunakan. <a class="search-ref-btn mt-2" href="https://commons.wikimedia.org/wiki/Special:MediaSearch?type=image&amp;search=' + encodeURIComponent(query) + '" target="_blank" rel="noopener noreferrer">Cari manual</a></div>';
        }
      } finally {
        if (refreshButton) {
          refreshButton.disabled = false;
          refreshButton.removeAttribute("aria-busy");
        }
      }
    };
    app.loadLiveVisualsForSubject = async function (subject) {
      if (!subject || this.view !== "subject") return;
      const lessons = this.getStudyDeck(subject);
      let cursor = 0;
      const worker = async () => {
        while (cursor < lessons.length) {
          const index = cursor++;
          await this.loadLiveVisualForLesson(subject, lessons[index], index);
        }
      };
      await Promise.all([worker(), worker()]);
    };

    // Add a visible direct audio control for Android browsers that do not expose a reliable mini-player.
    const musicDockStyle = document.createElement("style");
    musicDockStyle.textContent = ".music-persistent-dock audio{display:block;width:100%;height:38px;margin-top:8px;border-radius:12px}.music-persistent-dock.music-youtube-active audio{display:none}";
    document.head.appendChild(musicDockStyle);
    const originalDock = app.ensurePersistentMusicDock.bind(app);
    app.ensurePersistentMusicDock = function () {
      const dock = originalDock();
      const audio = document.getElementById("persistentLocalAudio");
      if (audio) {
        audio.controls = true;
        audio.setAttribute("controls","controls");
        audio.setAttribute("preload","metadata");
        audio.setAttribute("playsinline","playsinline");
      }
      return dock;
    };
    if (ambient) app.AudioAmbient = ambient;
  }

  root.NexusLearningEnhancements = { install };
})(window);
