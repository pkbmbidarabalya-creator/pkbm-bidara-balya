/* Perpustakaan Digital - PKBM Bidara Balya
   E-Modul  : folder PDF di Google Drive, tautannya dibaca dari databaseLink di index.html.
   Buku     : dari tabel Supabase "buku_perpustakaan".
   Siswa hanya melihat kelasnya sendiri (aksesKelas & aksesSemester dari index.html). */
(function () {
    // Tampil jika tabel belum dibuat atau server tidak bisa dihubungi
    var CADANGAN = [
        { judul: 'SIBI - Buku Teks & Bacaan Gratis', penulis: 'Kemendikdasmen', kategori: 'Buku Pelajaran', jenjang: 'Semua', deskripsi: 'Buku pelajaran dan bacaan resmi dari pemerintah.', link: 'https://buku.kemendikdasmen.go.id/' },
        { judul: 'BUDI - Buku Digital', penulis: 'Kemendikdasmen', kategori: 'Cerita & Literasi', jenjang: 'Semua', deskripsi: 'Buku bacaan digital untuk menumbuhkan minat baca.', link: 'https://budi.kemendikdasmen.go.id/' },
        { judul: 'iPusnas', penulis: 'Perpustakaan Nasional RI', kategori: 'Umum', jenjang: 'Semua', deskripsi: 'Aplikasi pinjam buku digital. Perlu dipasang dan membuat akun.', link: 'https://play.google.com/store/search?q=ipusnas&c=apps' }
    ];

    var css = document.createElement('style');
    css.textContent =
        '.m-perpus{background:linear-gradient(160deg,#fff8e1,#fde3a7)}' +
        '.m-perpus .perpus-ikon{width:64px;height:64px;margin-bottom:6px;color:#b45309}' +
        '.pp-kepala{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:12px}' +
        '.pp-kepala h3{font-size:20px;font-weight:700;color:#0f172a;letter-spacing:-.3px}' +
        '.pp-kepala select{border:0;background:#fff;border-radius:20px;padding:7px 10px;font-family:inherit;font-size:12px;font-weight:600;color:#1e3a8a;box-shadow:0 1px 4px rgba(15,23,42,.1)}' +
        '.pp-cari{width:100%;padding:12px 18px;border:1px solid #e2e8f0;border-radius:30px;font-size:14px;font-family:inherit;background:#fff;outline:none}' +
        '.pp-cari:focus{border-color:#1d5fd6;box-shadow:0 0 0 3px rgba(29,95,214,.12)}' +
        '.pp-chips{display:flex;gap:18px;overflow-x:auto;margin:12px 0 16px;border-bottom:1px solid #e2e8f0;scrollbar-width:none}' +
        '.pp-chips button{flex-shrink:0;border:0;border-bottom:2px solid transparent;background:none;padding:6px 0 8px;font-family:inherit;font-size:12.5px;font-weight:500;color:#64748b;cursor:pointer}' +
        '.pp-chips button.on{color:#0f172a;font-weight:700;border-bottom-color:#1d5fd6}' +
        '.pp-rak{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 14px}' +
        '.pp-buku{display:block;text-decoration:none;color:inherit}' +
        '.pp-sampul{aspect-ratio:3/4;display:flex;flex-direction:column;justify-content:space-between;padding:14px 12px 12px 18px;border-radius:6px 14px 14px 6px;color:#fff;overflow:hidden;' +
        'box-shadow:inset 6px 0 0 rgba(0,0,0,.18),0 8px 16px rgba(15,23,42,.16);transition:transform .15s}' +
        '.pp-sampul b{font-size:14px;line-height:1.35;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden}' +
        '.pp-sampul span{font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:.8px;opacity:.85}' +
        '.pp-buku:hover .pp-sampul,.pp-buku:active .pp-sampul{transform:translateY(-3px)}' +
        '.pp-buku:focus-visible .pp-sampul{outline:3px solid #fbbf24;outline-offset:2px}' +
        '.pp-sampul.bergambar{position:relative}' +
        '.pp-sampul img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}' +
        '.pp-penulis{margin-top:8px;font-size:11.5px;font-weight:600;color:#0f172a}' +
        '.pp-desk{font-size:11px;color:#64748b;line-height:1.45;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}' +
        '.pp-tab{display:flex;background:#e8eef7;border-radius:30px;padding:4px;margin-bottom:12px}' +
        '.pp-tab button{flex:1;border:0;background:none;border-radius:30px;padding:8px;font-family:inherit;font-size:13px;font-weight:600;color:#64748b;cursor:pointer}' +
        '.pp-tab button.on{background:#fff;color:#0f172a;box-shadow:0 1px 4px rgba(15,23,42,.12)}' +
        '.pp-info{font-size:12px;color:#64748b;margin:-6px 0 12px}' +
        '.pp-catatan{font-size:11.5px;line-height:1.5;color:#92400e;background:#fffbeb;border:1px solid #fde68a;border-radius:12px;padding:10px 12px;margin-top:18px}' +
        '.pp-kosong{grid-column:1/-1;font-size:13px;color:#64748b;text-align:center;padding:32px 8px}';
    document.head.appendChild(css);

    var WARNA = [['#1d5fd6','#0b3a96'], ['#0f766e','#134e4a'], ['#b45309','#78350f'], ['#7c3aed','#4c1d95'], ['#be123c','#881337'], ['#334155','#0f172a']];
    var SIMPANAN = 'perpus-pkbm-v2';   // salinan daftar buku di HP agar langsung tampil

    var wadah = document.getElementById('tab-perpustakaan');
    wadah.innerHTML =
        '<div class="pp-kepala"><h3>Perpustakaan</h3>' +
        '<select id="pp-kelas" aria-label="Pilih kelas (admin)"></select></div>' +
        '<p id="pp-info" class="pp-info"></p>' +
        '<div class="pp-tab"><button type="button" id="pp-tab-modul">E-Modul</button><button type="button" id="pp-tab-buku">Buku Bacaan</button></div>' +
        '<input id="pp-cari" class="pp-cari" type="search" placeholder="Cari judul atau penulis" aria-label="Cari">' +
        '<div id="pp-chips" class="pp-chips"></div>' +
        '<div id="pp-daftar" class="pp-rak" aria-live="polite"></div>' +
        '<p id="pp-catatan" class="pp-catatan">Tidak bisa dibuka dari WhatsApp atau Instagram? Tekan titik tiga (⋮), lalu pilih <b>Buka di browser</b>.</p>';

    var inCari = document.getElementById('pp-cari');
    var inKelas = document.getElementById('pp-kelas');
    var info = document.getElementById('pp-info');
    var chips = document.getElementById('pp-chips');
    var daftar = document.getElementById('pp-daftar');
    var buku = [];
    var mode = 'modul';   // 'modul' = E-Modul PDF, 'buku' = Buku Bacaan
    var kategori = '';
    var penggunaTerakhir;

    for (var k = 4; k <= 12; k++) inKelas.add(new Option('Kelas ' + k, k));

    // Siswa: kelasnya sendiri. Admin: kelas yang dipilih. 0 = data kelas belum lengkap
    function kelasAktif() {
        if (isAdmin) return Number(inKelas.value);
        return aksesKelas ? parseKelasAngka(aksesKelas) : 0;
    }

    function paketDari(angka) {
        if (!angka) return '';
        return angka <= 6 ? 'Paket A' : angka <= 9 ? 'Paket B' : 'Paket C';
    }

    // Satu kartu per semester, membuka folder Drive kelas tersebut
    function daftarModul() {
        var angka = kelasAktif();
        var hasil = [];
        [1, 2].forEach(function (semester) {
            if (!angka || (!isAdmin && aksesSemester && semester !== aksesSemester)) return;
            var data = databaseLink['Kelas ' + angka + ' - Semester ' + semester];
            if (data && data.drive) {
                hasil.push({ judul: 'Modul PDF Kelas ' + angka, kategori: 'Semester ' + semester, penulis: 'Buka Google Drive Materi ›', link: data.drive });
            }
        });
        return hasil;
    }

    function daftarBuku() {
        var angka = kelasAktif();
        return buku.filter(function (b) {
            return /^https:\/\//i.test(b.link) &&
                (b.jenjang === 'Semua' || b.jenjang === paketDari(angka)) &&
                (!b.kelas || b.kelas === angka);
        });
    }

    function el(tag, kelas, teks) {
        var n = document.createElement(tag);
        if (kelas) n.className = kelas;
        if (teks) n.textContent = teks;   // textContent: aman dari sisipan kode
        return n;
    }

    function gambarChips() {
        chips.textContent = '';
        var unik = [''];
        (mode === 'modul' ? daftarModul() : daftarBuku()).forEach(function (b) {
            if (unik.indexOf(b.kategori) === -1) unik.push(b.kategori);
        });
        if (unik.indexOf(kategori) === -1) kategori = '';
        unik.forEach(function (k) {
            var t = el('button', k === kategori ? 'on' : '', k || 'Semua');
            t.type = 'button';
            t.onclick = function () { kategori = k; gambarChips(); gambarDaftar(); };
            chips.appendChild(t);
        });
    }

    function warnaUntuk(teks) {
        var n = 0;
        for (var i = 0; i < teks.length; i++) n += teks.charCodeAt(i);
        var w = WARNA[n % WARNA.length];
        return 'linear-gradient(150deg,' + w[0] + ',' + w[1] + ')';
    }

    function gambarDaftar() {
        var kata = inCari.value.trim().toLowerCase();
        var modul = mode === 'modul';
        var semua = modul ? daftarModul() : daftarBuku();
        var hasil = semua.filter(function (b) {
            return (!kategori || b.kategori === kategori) &&
                (!kata || (b.judul + ' ' + b.kategori + ' ' + (b.penulis || '')).toLowerCase().indexOf(kata) !== -1);
        });
        daftar.textContent = '';
        if (!hasil.length) {
            var pesan = semua.length ? 'Tidak ditemukan.'
                : !modul ? 'Belum ada buku.'
                : kelasAktif() ? 'Belum ada e-modul untuk kelas ini.'
                : 'Data kelas kamu belum lengkap. Hubungi admin PKBM.';
            daftar.appendChild(el('div', 'pp-kosong', pesan));
            return;
        }
        hasil.forEach(function (b) {
            var a = el('a', 'pp-buku');   // seluruh sampul bisa diketuk
            a.href = b.link;
            a.target = '_blank';
            a.rel = 'noopener noreferrer';
            var sampul = el('div', 'pp-sampul');
            sampul.style.background = warnaUntuk(b.kategori);
            sampul.appendChild(el('b', '', b.judul));
            sampul.appendChild(el('span', '', b.kategori));
            // Sampul asli (opsional): nama file "sampul-....webp" di GitHub atau tautan https
            if (b.sampul && /^(https:\/\/|sampul-[\w-]+\.(webp|jpg|jpeg|png)$)/i.test(b.sampul)) {
                var img = new Image();
                img.loading = 'lazy';   // baru diunduh saat hampir terlihat
                img.alt = b.judul;
                img.onerror = function () { this.remove(); };   // gagal: tetap sampul warna
                img.src = b.sampul;
                sampul.classList.add('bergambar');
                sampul.appendChild(img);
            }
            a.appendChild(sampul);
            if (b.penulis) a.appendChild(el('div', 'pp-penulis', b.penulis));
            if (b.deskripsi) a.appendChild(el('div', 'pp-desk', b.deskripsi));
            daftar.appendChild(a);
        });
    }

    function gambarSemua() {
        var angka = kelasAktif();
        var semester = !isAdmin && aksesSemester ? ' • Semester ' + aksesSemester : '';
        info.textContent = isAdmin ? 'Mode admin: pilih kelas di kanan atas' : angka ? 'Kelas ' + angka + semester : '';
        ['modul', 'buku'].forEach(function (m) {
            document.getElementById('pp-tab-' + m).classList.toggle('on', mode === m);
        });
        // Cari & kategori hanya dipakai di Buku Bacaan
        var diBuku = mode === 'buku';
        inCari.style.display = chips.style.display = diBuku ? '' : 'none';
        document.getElementById('pp-catatan').style.display = diBuku ? 'none' : '';
        if (diBuku) gambarChips();
        gambarDaftar();
    }

    ['modul', 'buku'].forEach(function (m) {
        document.getElementById('pp-tab-' + m).onclick = function () {
            mode = m;
            kategori = '';
            inCari.value = '';
            gambarSemua();
        };
    });
    inCari.addEventListener('input', gambarDaftar);
    inKelas.addEventListener('change', gambarSemua);

    // Dipakai tombol di halaman Pembelajaran Interaktif
    window.bukaEModul = function () {
        showScreen('screen-paket');
        showTab('perpustakaan');
        mode = 'modul';
        kategori = '';
        if (isAdmin && kelasDilihat) inKelas.value = kelasDilihat;
        gambarSemua();
    };

    // Dipanggil oleh showTab('perpustakaan')
    window.muatPerpustakaan = async function () {
        // Pengguna baru masuk: mulai dari awal
        if (currentNisn !== penggunaTerakhir) {
            penggunaTerakhir = currentNisn;
            mode = 'modul';
            kategori = '';
            inCari.value = '';
            inKelas.value = 4;
        }
        inKelas.style.display = isAdmin ? '' : 'none';
        if (!buku.length) {
            try { buku = JSON.parse(localStorage.getItem(SIMPANAN)) || []; } catch (e) { buku = []; }
        }
        gambarSemua();   // e-modul langsung tampil tanpa menunggu server
        try {
            var res = await supabaseClient.from('buku_perpustakaan')
                .select('*')
                .eq('aktif', true)
                .order('urutan').order('judul');
            if (res.error) throw res.error;
            buku = res.data;
            try { localStorage.setItem(SIMPANAN, JSON.stringify(buku)); } catch (e) { /* penyimpanan penuh atau diblokir */ }
        } catch (err) {
            console.error(err);
            if (!buku.length) buku = CADANGAN;
        }
        if (mode === 'buku') gambarSemua();
    };
})();
