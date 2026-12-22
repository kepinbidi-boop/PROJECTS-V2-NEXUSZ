-- Server-validated quiz attempts for Nexus TAV V3.
-- Question keys remain in the protected database; browser clients receive prompts/options only.
-- This is a v1 seed from the existing APP_DATA quiz banks in public/legacy/index.html.

create table if not exists public.verified_quiz_questions (
  id uuid primary key,
  subject_id text not null,
  prompt text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) between 2 and 6),
  correct_option smallint not null check (correct_option >= 0 and correct_option < jsonb_array_length(options)),
  explanation text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (subject_id, prompt)
);

create table if not exists public.verified_quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id text not null,
  question_snapshot jsonb not null check (jsonb_typeof(question_snapshot) = 'array' and jsonb_array_length(question_snapshot) between 1 and 10),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  submitted_at timestamptz,
  correct_count integer,
  question_count integer,
  xp_awarded integer not null default 0,
  result jsonb,
  check (question_count is null or question_count = jsonb_array_length(question_snapshot)),
  check (correct_count is null or (correct_count >= 0 and correct_count <= question_count))
);

create index if not exists verified_quiz_attempts_user_created_idx
  on public.verified_quiz_attempts(user_id, created_at desc);

alter table public.verified_quiz_questions enable row level security;
alter table public.verified_quiz_attempts enable row level security;

revoke all on public.verified_quiz_questions from public, anon, authenticated;
revoke all on public.verified_quiz_attempts from public, anon, authenticated;
grant all on public.verified_quiz_questions to service_role;
grant all on public.verified_quiz_attempts to service_role;

insert into public.verified_quiz_questions(id, subject_id, prompt, options, correct_option, explanation)
select
  md5(q.subject_id || ':' || q.prompt)::uuid,
  q.subject_id,
  q.prompt,
  q.options,
  q.correct_option,
  q.explanation
from jsonb_to_recordset('[{"subject_id":"ppkn","prompt":"Nilai Pancasila yang paling dekat dengan sikap gotong royong adalah...","options":["Ketuhanan","Kemanusiaan","Persatuan","Keadilan"],"correct_option":2,"explanation":"Gotong royong menekankan persatuan dan tujuan bersama."},{"subject_id":"ppkn","prompt":"Hak siswa yang benar adalah...","options":["Menerima pembelajaran yang layak","Bebas tidak hadir","Tidak perlu sopan","Tidak mengerjakan tugas"],"correct_option":0,"explanation":"Siswa berhak memperoleh layanan pendidikan yang layak."},{"subject_id":"ppkn","prompt":"Musyawarah dilakukan untuk...","options":["Menang sendiri","Mencari kesepakatan bersama","Membuat konflik","Menghindari diskusi"],"correct_option":1,"explanation":"Musyawarah bertujuan mencapai keputusan bersama."},{"subject_id":"ppkn","prompt":"Tanggung jawab berarti...","options":["Menyalahkan orang lain","Siap menerima akibat tindakan","Bebas dari aturan","Tidak perlu disiplin"],"correct_option":1,"explanation":"Tanggung jawab adalah kesiapan menanggung akibat dari tindakan sendiri."},{"subject_id":"bindo","prompt":"Ide pokok biasanya berisi...","options":["Detail kecil","Gagasan utama paragraf","Judul buku","Nama penulis"],"correct_option":1,"explanation":"Ide pokok adalah gagasan utama yang dibahas paragraf."},{"subject_id":"bindo","prompt":"Proposal dibuat untuk...","options":["Menulis bebas tanpa tujuan","Mengajukan rencana kegiatan","Menghapus data","Menyalin bacaan"],"correct_option":1,"explanation":"Proposal menjelaskan rencana agar dapat dipertimbangkan."},{"subject_id":"bindo","prompt":"Kalimat efektif seharusnya...","options":["Bertele-tele","Jelas dan ringkas","Penuh pengulangan","Tidak memiliki ide utama"],"correct_option":1,"explanation":"Kalimat efektif mudah dipahami dan tidak berlebihan."},{"subject_id":"bindo","prompt":"Saat presentasi, sikap yang baik adalah...","options":["Tidak mendengar pertanyaan","Menjawab dengan sopan dan jelas","Memotong pembicaraan","Berbicara tanpa topik"],"correct_option":1,"explanation":"Presentasi yang baik membutuhkan komunikasi sopan dan jelas."},{"subject_id":"binggris","prompt":"Kata sapaan yang benar adalah...","options":["Good night","Hello","Thank you","Sorry"],"correct_option":1,"explanation":"Hello adalah sapaan dasar."},{"subject_id":"binggris","prompt":"Kata perintah dalam instruksi adalah...","options":["Open","Beautiful","Maybe","Apple"],"correct_option":0,"explanation":"Open adalah kata kerja perintah."},{"subject_id":"binggris","prompt":"Kalimat perkenalan yang tepat adalah...","options":["My name is Ani","I am table","This is eat","He are student"],"correct_option":0,"explanation":"My name is ... adalah bentuk perkenalan sederhana."},{"subject_id":"binggris","prompt":"What artinya...","options":["Di mana","Apa","Kapan","Siapa"],"correct_option":1,"explanation":"What berarti apa."},{"subject_id":"mtk","prompt":"1,5 × 10^6 sama dengan...","options":["1500","15000","1500000","15000000"],"correct_option":2,"explanation":"10^6 berarti satu juta."},{"subject_id":"mtk","prompt":"Jika x = 2, nilai 2x + 3 adalah...","options":["5","6","7","8"],"correct_option":2,"explanation":"2(2) + 3 = 7."},{"subject_id":"mtk","prompt":"Rumus luas persegi panjang adalah...","options":["p + l","2(p + l)","p × l","p - l"],"correct_option":2,"explanation":"Luas persegi panjang = panjang × lebar."},{"subject_id":"mtk","prompt":"Data yang disajikan dalam grafik memudahkan kita untuk...","options":["Menyembunyikan informasi","Melihat pola dengan cepat","Menghapus angka","Mengubah rumus"],"correct_option":1,"explanation":"Grafik membantu memahami pola data."},{"subject_id":"sejarah","prompt":"Sejarah membantu kita memahami...","options":["Hanya masa lalu","Perubahan dan hubungan sebab-akibat","Hanya angka tahun","Hanya cerita"],"correct_option":1,"explanation":"Sejarah menekankan perubahan dan hubungan antarperistiwa."},{"subject_id":"sejarah","prompt":"Sumber primer adalah...","options":["Komentar internet","Bukti dari masa peristiwa","Opini bebas","Cerita lucu"],"correct_option":1,"explanation":"Sumber primer berasal dari masa/peristiwa yang dikaji."},{"subject_id":"sejarah","prompt":"Berpikir kritis dalam sejarah berarti...","options":["Percaya semua informasi","Membandingkan bukti dan sumber","Menolak semua data","Menghafal tanpa paham"],"correct_option":1,"explanation":"Perlu membandingkan bukti, konteks, dan validitas."},{"subject_id":"sejarah","prompt":"Nilai sejarah yang bermanfaat di sekolah adalah...","options":["Mudah menyerah","Persatuan dan tanggung jawab","Menunda tugas","Menyalahkan orang lain"],"correct_option":1,"explanation":"Nilai persatuan dan tanggung jawab sangat relevan."},{"subject_id":"pabp","prompt":"Jujur saat hasil praktik belum berhasil adalah contoh...","options":["Tidak disiplin","Akhlak baik","Menyalahkan guru","Malas"],"correct_option":1,"explanation":"Kejujuran adalah inti dari integritas."},{"subject_id":"pabp","prompt":"Mengecek informasi sebelum membagikan pesan termasuk...","options":["Adab bermedia","Sikap boros","Perilaku acuh","Lupa tugas"],"correct_option":0,"explanation":"Ini bagian dari etika digital dan tanggung jawab."},{"subject_id":"pabp","prompt":"Disiplin waktu belajar membantu...","options":["Menunda tugas","Latihan tanggung jawab","Mengurangi ibadah","Membuat kacau"],"correct_option":1,"explanation":"Disiplin membentuk tanggung jawab dan konsistensi."},{"subject_id":"pabp","prompt":"Sikap yang paling tepat saat menerima informasi meragukan adalah...","options":["Langsung sebar","Cek kebenarannya","Hapus semua","Marah"],"correct_option":1,"explanation":"Verifikasi informasi adalah sikap bijak."},{"subject_id":"informatika","prompt":"Langkah runtut sebelum coding disebut...","options":["Algoritma","Dekorasi","Ekspor","Render"],"correct_option":0,"explanation":"Algoritma adalah urutan langkah pemecahan masalah."},{"subject_id":"informatika","prompt":"Grafik berguna untuk...","options":["Menyembunyikan data","Membaca pola dengan cepat","Menghapus angka","Mengubah aturan"],"correct_option":1,"explanation":"Visualisasi memudahkan analisis."},{"subject_id":"informatika","prompt":"Kata sandi yang baik seharusnya...","options":["Mudah ditebak","Kuat dan unik","Nama sendiri","123456"],"correct_option":1,"explanation":"Password harus kuat dan berbeda."},{"subject_id":"informatika","prompt":"Backup file berarti...","options":["Menghapus file","Menyimpan salinan cadangan","Mengganti nama","Menutup laptop"],"correct_option":1,"explanation":"Backup adalah salinan cadangan data."},{"subject_id":"pipas","prompt":"PIPAS menekankan...","options":["Hafalan murni","Observasi dan solusi nyata","Cerita bebas","Menyalin sumber"],"correct_option":1,"explanation":"PIPAS menggabungkan pengamatan dan aksi."},{"subject_id":"pipas","prompt":"Saat observasi, yang paling penting adalah...","options":["Fakta dan bukti","Perkiraan saja","Emosi","Tebakan"],"correct_option":0,"explanation":"Observasi harus berbasis fakta."},{"subject_id":"pipas","prompt":"Proyek yang baik harus...","options":["Tidak jelas tujuannya","Punya tujuan dan evaluasi","Hanya ide","Tanpa pembagian tugas"],"correct_option":1,"explanation":"Proyek perlu tujuan dan evaluasi."},{"subject_id":"pipas","prompt":"Solusi untuk masalah sampah di kelas sebaiknya...","options":["Tidak realistis","Bisa dilakukan dan terukur","Sulit dipahami","Hanya slogan"],"correct_option":1,"explanation":"Solusi perlu realistis dan terukur."},{"subject_id":"k3lh","prompt":"Langkah pertama sebelum praktik adalah...","options":["Langsung memegang komponen","Cek area dan SOP","Mematikan lampu","Meninggalkan meja"],"correct_option":1,"explanation":"Keselamatan dimulai dari cek area dan SOP."},{"subject_id":"k3lh","prompt":"Fungsi ESD strap adalah...","options":["Menambah panas","Mengurangi risiko listrik statis","Menguatkan audio","Mengisi baterai"],"correct_option":1,"explanation":"ESD strap melindungi komponen sensitif."},{"subject_id":"k3lh","prompt":"Tangan basah saat memegang alat listrik sangat berbahaya karena...","options":["Membuat suara kecil","Meningkatkan risiko sengatan","Membuat lampu terang","Tidak ada pengaruh"],"correct_option":1,"explanation":"Air meningkatkan konduktivitas dan risiko sengatan."},{"subject_id":"k3lh","prompt":"Limbah timbal sebaiknya...","options":["Dicampur sampah makanan","Dikelola secara khusus","Dibuang ke selokan","Disimpan di kantin"],"correct_option":1,"explanation":"Limbah B3 harus diperlakukan khusus."},{"subject_id":"dle","prompt":"Resistor berfungsi untuk...","options":["Menyimpan suara","Membatasi arus","Menguatkan gelombang","Memancarkan cahaya"],"correct_option":1,"explanation":"Resistor menghambat arus dalam rangkaian."},{"subject_id":"dle","prompt":"Nilai 1 kΩ sama dengan...","options":["10 Ω","100 Ω","1000 Ω","10000 Ω"],"correct_option":2,"explanation":"kilo = 10^3."},{"subject_id":"dle","prompt":"Dioda idealnya melewatkan arus...","options":["Dua arah","Satu arah","Tidak ada arah","Berputar"],"correct_option":1,"explanation":"Dioda bekerja satu arah."},{"subject_id":"dle","prompt":"Hukum Kirchhoff arus berlaku pada...","options":["Resistor tunggal","Simpul","Baterai mati","Lampu LED"],"correct_option":1,"explanation":"Hukum arus Kirchhoff diterapkan pada node/simpul."},{"subject_id":"alatukur","prompt":"Mode multimeter untuk tegangan baterai adalah...","options":["ACV","DCV","DCA","Ohm"],"correct_option":1,"explanation":"Baterai menghasilkan DC."},{"subject_id":"alatukur","prompt":"Frekuensi dihitung dengan rumus...","options":["T = 1/F","F = 1/T","V = I × R","P = V × I"],"correct_option":1,"explanation":"Frekuensi adalah kebalikan periode."},{"subject_id":"alatukur","prompt":"Vpp pada osiloskop berarti...","options":["Tegangan rata-rata","Puncak ke puncak","Tegangan nol","Arus maksimal"],"correct_option":1,"explanation":"Vpp adalah selisih puncak atas dan bawah."},{"subject_id":"alatukur","prompt":"Generator sinyal dipakai untuk...","options":["Menghapus data","Memberi input uji","Mendinginkan komponen","Mengecat alat"],"correct_option":1,"explanation":"Generator sinyal menghasilkan input terkontrol."},{"subject_id":"psav","prompt":"Preamp berfungsi untuk...","options":["Mengurangi semua sinyal","Menguatkan sinyal lemah","Membuang frekuensi","Mengubah listrik jadi air"],"correct_option":1,"explanation":"Preamp memperkuat sinyal awal."},{"subject_id":"psav","prompt":"Kelas amplifier yang sangat efisien adalah...","options":["A","B","AB","D"],"correct_option":3,"explanation":"Kelas D memakai teknik switching dan efisien."},{"subject_id":"psav","prompt":"Crossover pada speaker berfungsi untuk...","options":["Membagi frekuensi","Mengecilkan volume","Menambah warna","Memutar film"],"correct_option":0,"explanation":"Crossover membagi frekuensi ke driver yang tepat."},{"subject_id":"psav","prompt":"Enclosure speaker memengaruhi...","options":["Hanya warna","Resonansi dan bass","Kecepatan internet","Cahaya"],"correct_option":1,"explanation":"Kotak speaker memengaruhi akustik dan bass."},{"subject_id":"mikro","prompt":"Setup pada program mikrokontroler dipakai untuk...","options":["Inisialisasi awal","Menghapus kode","Menutup program","Membuat suara"],"correct_option":0,"explanation":"Setup adalah tahap inisialisasi."},{"subject_id":"mikro","prompt":"Sensor berfungsi untuk...","options":["Mengubah energi fisik menjadi sinyal","Membesarkan suara","Memotong kabel","Menggambar grafik"],"correct_option":0,"explanation":"Sensor membaca kondisi fisik."},{"subject_id":"mikro","prompt":"Loop pada program berarti...","options":["Berjalan sekali","Berulang terus","Error","Tombol mati"],"correct_option":1,"explanation":"Loop adalah bagian berulang."},{"subject_id":"mikro","prompt":"Aktuator adalah...","options":["Bagian yang bereaksi/bergerak","Buku panduan","Hiasan","Pin ekstra"],"correct_option":0,"explanation":"Aktuator menghasilkan aksi fisik."}]'::jsonb) as q(
  subject_id text,
  prompt text,
  options jsonb,
  correct_option smallint,
  explanation text
)
on conflict (subject_id, prompt) do update
set options = excluded.options,
    correct_option = excluded.correct_option,
    explanation = excluded.explanation,
    active = true;

-- The previous browser-claimed XP RPC is no longer callable by student sessions.
-- Verified quiz completion writes directly to xp_events inside one atomic DB transaction.
revoke all on function public.award_learning_xp(uuid, text) from public, anon, authenticated;
grant execute on function public.award_learning_xp(uuid, text) to service_role;

create or replace function public.complete_verified_quiz_attempt(
  p_user_id uuid,
  p_attempt_id uuid,
  p_answers jsonb
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_attempt public.verified_quiz_attempts%rowtype;
  v_snapshot jsonb;
  v_question public.verified_quiz_questions%rowtype;
  v_answer_count integer;
  v_selected integer;
  v_original_selected integer;
  v_correct_display integer;
  v_options_display jsonb;
  v_review jsonb := '[]'::jsonb;
  v_correct_count integer := 0;
  v_question_count integer;
  v_percent integer;
  v_reason text;
  v_points integer;
  v_today_events integer;
  v_accepted boolean := false;
  v_xp_total bigint;
  v_result jsonb;
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    raise exception using errcode = '42501', message = 'service_role_required';
  end if;
  if p_user_id is null or p_attempt_id is null then
    raise exception using errcode = '22023', message = 'user_and_attempt_required';
  end if;
  if jsonb_typeof(p_answers) is distinct from 'array' then
    raise exception using errcode = '22023', message = 'answers_must_be_array';
  end if;

  select * into v_attempt
  from public.verified_quiz_attempts
  where id = p_attempt_id and user_id = p_user_id
  for update;

  if not found then
    raise exception using errcode = 'P0002', message = 'quiz_attempt_not_found';
  end if;

  if v_attempt.submitted_at is not null then
    return v_attempt.result;
  end if;

  if now() > v_attempt.expires_at then
    raise exception using errcode = '22023', message = 'quiz_attempt_expired';
  end if;

  v_question_count := jsonb_array_length(v_attempt.question_snapshot);
  if jsonb_array_length(p_answers) <> v_question_count then
    raise exception using errcode = '22023', message = 'all_questions_must_be_answered_once';
  end if;

  for v_snapshot in
    select value from jsonb_array_elements(v_attempt.question_snapshot)
  loop
    select count(*)::integer,
           min((answer.value ->> 'selected_option')::integer)
      into v_answer_count, v_selected
    from jsonb_array_elements(p_answers) as answer(value)
    where answer.value ->> 'question_id' = v_snapshot ->> 'question_id';

    if v_answer_count <> 1 or v_selected is null then
      raise exception using errcode = '22023', message = 'duplicate_or_missing_quiz_answer';
    end if;

    if jsonb_typeof(v_snapshot -> 'option_order') is distinct from 'array'
       or v_selected < 0
       or v_selected >= jsonb_array_length(v_snapshot -> 'option_order') then
      raise exception using errcode = '22023', message = 'selected_option_out_of_range';
    end if;

    select * into v_question
    from public.verified_quiz_questions
    where id = (v_snapshot ->> 'question_id')::uuid
      and active = true;

    if not found then
      raise exception using errcode = '22023', message = 'quiz_question_unavailable';
    end if;

    v_original_selected := (v_snapshot -> 'option_order' ->> v_selected)::integer;

    select (entry.ordinality - 1)::integer
      into v_correct_display
    from jsonb_array_elements_text(v_snapshot -> 'option_order')
      with ordinality as entry(value, ordinality)
    where entry.value::integer = v_question.correct_option;

    select jsonb_agg(v_question.options -> (entry.value::integer) order by entry.ordinality)
      into v_options_display
    from jsonb_array_elements_text(v_snapshot -> 'option_order')
      with ordinality as entry(value, ordinality);

    if v_original_selected = v_question.correct_option then
      v_correct_count := v_correct_count + 1;
    end if;

    v_review := v_review || jsonb_build_array(jsonb_build_object(
      'questionId', v_question.id,
      'prompt', v_question.prompt,
      'options', v_options_display,
      'selectedOption', v_selected,
      'correctOption', v_correct_display,
      'isCorrect', v_original_selected = v_question.correct_option,
      'explanation', v_question.explanation
    ));
  end loop;

  v_percent := round((v_correct_count::numeric / greatest(v_question_count, 1)) * 100)::integer;
  if v_percent >= 80 then
    v_reason := 'practice_correct';
    v_points := 8;
  elsif v_percent >= 50 then
    v_reason := 'practice_partial';
    v_points := 4;
  else
    v_reason := 'practice_attempt';
    v_points := 1;
  end if;

  perform pg_advisory_xact_lock(hashtextextended(p_user_id::text, 0));

  select count(*)::integer into v_today_events
  from public.xp_events
  where user_id = p_user_id
    and reason <> 'legacy_import'
    and created_at >= date_trunc('day', now());

  if v_today_events < 25 then
    insert into public.xp_events(user_id, event_id, reason, points)
    values (p_user_id, p_attempt_id, v_reason, v_points)
    on conflict (user_id, event_id) do nothing;
    v_accepted := found;
  end if;

  select coalesce(sum(points), 0)::bigint into v_xp_total
  from public.xp_events
  where user_id = p_user_id;

  v_result := jsonb_build_object(
    'attemptId', p_attempt_id,
    'correctCount', v_correct_count,
    'questionCount', v_question_count,
    'scorePercent', v_percent,
    'review', v_review,
    'xpReason', v_reason,
    'xpAwarded', case when v_accepted then v_points else 0 end,
    'xpAccepted', v_accepted,
    'xpTotal', v_xp_total,
    'xpLimitReached', not v_accepted and v_today_events >= 25
  );

  update public.verified_quiz_attempts
  set submitted_at = now(),
      correct_count = v_correct_count,
      question_count = v_question_count,
      xp_awarded = case when v_accepted then v_points else 0 end,
      result = v_result
  where id = p_attempt_id;

  return v_result;
end;
$$;

revoke all on function public.complete_verified_quiz_attempt(uuid, uuid, jsonb)
  from public, anon, authenticated;
grant execute on function public.complete_verified_quiz_attempt(uuid, uuid, jsonb)
  to service_role;
