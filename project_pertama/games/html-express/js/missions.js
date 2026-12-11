/* =========================================================
   missions.js – data 6 misi HTML Express
   Mau tambah misi? Salin satu blok { ... } lalu ubah isinya.
   Setiap "test" menerima dokumen hasil kode pengunjung (doc)
   dan harus mengembalikan true kalau syaratnya terpenuhi.
   ========================================================= */
(function () {
  function textOf(el) { return (el && el.textContent || "").trim(); }
  function all(doc, sel) { return Array.prototype.slice.call(doc.querySelectorAll(sel)); }

  window.HX_MISSIONS = [
    {
      id: "heading",
      name: "Heading",
      tag: "<h1>–<h6>",
      lesson:
        "<p><strong>Heading</strong> adalah judul. HTML punya enam tingkat: <code>&lt;h1&gt;</code> paling besar dan paling penting, <code>&lt;h6&gt;</code> paling kecil.</p>" +
        "<p>Setiap tag punya pembuka <code>&lt;h1&gt;</code> dan penutup <code>&lt;/h1&gt;</code>. Teksnya ditulis di antara keduanya.</p>",
      example: "<h1>Selamat Datang di QFest</h1>\n<h2>Creative Island</h2>\n<h3>Wahana HTML Express</h3>",
      challenge: "Buat judul utama <code>&lt;h1&gt;</code> berisi <strong>Halo QFest</strong>, lalu tambahkan satu subjudul <code>&lt;h2&gt;</code> dengan teks bebas.",
      starter: "<!-- Tulis kodemu di bawah baris ini -->\n\n",
      checks: [
        { label: "Ada tag <h1>", hint: "Tulis <h1> ... </h1>.", test: function (d) { return !!d.querySelector("h1"); } },
        { label: "Isi <h1> adalah \"Halo QFest\"", hint: "Cek ejaannya: Halo QFest.", test: function (d) { return all(d, "h1").some(function (e) { return /halo\s+qfest/i.test(textOf(e)); }); } },
        { label: "Ada <h2> yang berisi teks", hint: "Tambahkan <h2>teks kamu</h2> di bawah judul.", test: function (d) { return all(d, "h2").some(function (e) { return textOf(e).length > 0; }); } }
      ]
    },
    {
      id: "paragraph",
      name: "Paragraph",
      tag: "<p>",
      lesson:
        "<p>Tag <code>&lt;p&gt;</code> membuat <strong>paragraf</strong>, yaitu blok teks biasa. Setiap paragraf otomatis diberi jarak dari paragraf lain.</p>" +
        "<p>Di dalam paragraf, kata penting bisa ditebalkan dengan <code>&lt;strong&gt;</code> dan dimiringkan dengan <code>&lt;em&gt;</code>.</p>",
      example: "<p>QFest adalah festival Al-Qur'an.</p>\n<p>Di Creative Island kamu bisa <strong>belajar</strong> sambil <em>bermain</em>.</p>",
      challenge: "Tulis <strong>dua paragraf</strong> tentang dirimu. Di salah satunya, tebalkan satu kata dengan <code>&lt;strong&gt;</code>.",
      starter: "<h1>Tentang Aku</h1>\n\n",
      checks: [
        { label: "Ada minimal 2 paragraf <p> berisi teks", hint: "Buat dua pasang <p> ... </p>.", test: function (d) { return all(d, "p").filter(function (e) { return textOf(e).length > 0; }).length >= 2; } },
        { label: "Ada <strong> di dalam paragraf", hint: "Contoh: <p>Aku suka <strong>coding</strong></p>.", test: function (d) { return all(d, "p strong").some(function (e) { return textOf(e).length > 0; }); } }
      ]
    },
    {
      id: "image",
      name: "Image",
      tag: "<img>",
      lesson:
        "<p>Tag <code>&lt;img&gt;</code> menampilkan <strong>gambar</strong>. Tag ini tidak punya penutup.</p>" +
        "<p>Atribut <code>src</code> berisi alamat gambar. Atribut <code>alt</code> berisi keterangan gambar untuk pembaca layar, dan muncul kalau gambar gagal dimuat. Atribut <code>width</code> mengatur lebar dalam piksel.</p>",
      example: "<img src=\"assets/kereta.svg\" alt=\"Kereta HTML Express\" width=\"240\">",
      challenge: "Tampilkan gambar <code>assets/kereta.svg</code> dengan <code>alt</code> yang menjelaskan isi gambar dan lebar <code>width=\"200\"</code>.",
      starter: "<h2>Kendaraan Kita</h2>\n\n",
      checks: [
        { label: "Ada tag <img>", hint: "Tulis <img ...> (tanpa tag penutup).", test: function (d) { return !!d.querySelector("img"); } },
        { label: "Atribut src menuju assets/kereta.svg", hint: "Tambahkan src=\"assets/kereta.svg\".", test: function (d) { return all(d, "img").some(function (e) { return /^assets\/kereta\.svg$/i.test((e.getAttribute("src") || "").trim()); }); } },
        { label: "Atribut alt berisi keterangan (minimal 3 huruf)", hint: "Contoh: alt=\"Kereta berwarna kuning\".", test: function (d) { return all(d, "img").some(function (e) { return (e.getAttribute("alt") || "").trim().length >= 3; }); } },
        { label: "Lebar gambar 200 piksel", hint: "Tambahkan width=\"200\".", test: function (d) { return all(d, "img").some(function (e) { return parseInt(e.getAttribute("width"), 10) === 200; }); } }
      ]
    },
    {
      id: "link",
      name: "Link",
      tag: "<a>",
      lesson:
        "<p>Tag <code>&lt;a&gt;</code> membuat <strong>link</strong> yang bisa diklik. Alamat tujuannya ditulis di atribut <code>href</code>.</p>" +
        "<p>Teks di antara <code>&lt;a&gt;</code> dan <code>&lt;/a&gt;</code> adalah tulisan yang dilihat pengunjung. Tambahkan <code>target=\"_blank\"</code> supaya link terbuka di tab baru.</p>" +
        "<p>Di Live Preview, link sengaja tidak dibuka demi keamanan.</p>",
      example: "<a href=\"https://www.w3schools.com/html/\" target=\"_blank\">Belajar HTML lebih lanjut</a>",
      challenge: "Buat link ke <code>https://id.wikipedia.org/wiki/HTML</code> dengan teks <strong>Apa itu HTML?</strong> yang terbuka di tab baru.",
      starter: "<p>Mau tahu sejarah HTML?</p>\n\n",
      checks: [
        { label: "Ada tag <a> berisi teks", hint: "Tulis <a ...>Apa itu HTML?</a>.", test: function (d) { return all(d, "a").some(function (e) { return textOf(e).length > 0; }); } },
        { label: "href menuju id.wikipedia.org/wiki/HTML", hint: "Cek alamatnya: https://id.wikipedia.org/wiki/HTML", test: function (d) { return all(d, "a").some(function (e) { return /^https?:\/\/id\.wikipedia\.org\/wiki\/HTML\/?$/i.test((e.getAttribute("href") || "").trim()); }); } },
        { label: "Teks link: \"Apa itu HTML?\"", hint: "Tulis teksnya di antara <a> dan </a>.", test: function (d) { return all(d, "a").some(function (e) { return /apa\s+itu\s+html\??/i.test(textOf(e)); }); } },
        { label: "Terbuka di tab baru (target=\"_blank\")", hint: "Tambahkan target=\"_blank\" di dalam tag <a>.", test: function (d) { return all(d, "a").some(function (e) { return e.getAttribute("target") === "_blank"; }); } }
      ]
    },
    {
      id: "button",
      name: "Button",
      tag: "<button>",
      lesson:
        "<p>Tag <code>&lt;button&gt;</code> membuat <strong>tombol</strong>. Tulisan di antara pembuka dan penutup menjadi label tombol.</p>" +
        "<p>Label tombol sebaiknya berupa kata kerja yang jelas, misalnya <em>Daftar Lomba</em> atau <em>Kirim Karya</em>, bukan sekadar <em>OK</em>.</p>",
      example: "<button>Daftar Lomba</button>\n<button>Lihat Jadwal</button>",
      challenge: "Buat <strong>dua tombol</strong> untuk pendaftaran QFest. Salah satunya harus berlabel <strong>Daftar Sekarang</strong>.",
      starter: "<h2>Pendaftaran QFest</h2>\n<p>Pilih tindakanmu:</p>\n\n",
      checks: [
        { label: "Ada minimal 2 tombol <button> berisi teks", hint: "Buat dua pasang <button> ... </button>.", test: function (d) { return all(d, "button").filter(function (e) { return textOf(e).length > 0; }).length >= 2; } },
        { label: "Satu tombol berlabel \"Daftar Sekarang\"", hint: "Tulis <button>Daftar Sekarang</button>.", test: function (d) { return all(d, "button").some(function (e) { return /daftar\s+sekarang/i.test(textOf(e)); }); } }
      ]
    },
    {
      id: "list",
      name: "List",
      tag: "<ul> <ol>",
      lesson:
        "<p><strong>List</strong> adalah daftar. <code>&lt;ul&gt;</code> membuat daftar berpoin (urutan tidak penting), <code>&lt;ol&gt;</code> membuat daftar bernomor (urutan penting).</p>" +
        "<p>Setiap butir ditulis dengan <code>&lt;li&gt;</code>, dan harus berada di dalam <code>&lt;ul&gt;</code> atau <code>&lt;ol&gt;</code>.</p>",
      example: "<ul>\n  <li>Photo Booth</li>\n  <li>Planetarium</li>\n</ul>\n\n<ol>\n  <li>Datang ke QFest</li>\n  <li>Pilih wahana</li>\n</ol>",
      challenge: "Buat <code>&lt;ul&gt;</code> berisi minimal <strong>3 wahana</strong> favoritmu, lalu <code>&lt;ol&gt;</code> berisi minimal <strong>3 langkah</strong> ikut lomba.",
      starter: "<h2>Wahana Favoritku</h2>\n\n\n<h2>Cara Ikut Lomba</h2>\n\n",
      checks: [
        { label: "<ul> dengan minimal 3 butir <li>", hint: "Taruh 3 <li> di dalam <ul> ... </ul>.", test: function (d) { return all(d, "ul").some(function (u) { return u.querySelectorAll(":scope > li").length >= 3; }); } },
        { label: "<ol> dengan minimal 3 butir <li>", hint: "Taruh 3 <li> di dalam <ol> ... </ol>.", test: function (d) { return all(d, "ol").some(function (o) { return o.querySelectorAll(":scope > li").length >= 3; }); } },
        { label: "Semua <li> berisi teks", hint: "Ada <li> yang masih kosong.", test: function (d) { var li = all(d, "li"); return li.length > 0 && li.every(function (e) { return textOf(e).length > 0; }); } }
      ]
    }
  ];
})();
