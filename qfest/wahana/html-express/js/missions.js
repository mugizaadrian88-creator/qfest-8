(function () {
  const shell = (content) => `<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><title>Latihan HTML</title></head>
<body>
${content}
</body>
</html>`;

  window.HTML_EXPRESS_MISSIONS = [
    {
      title: "Kerangka Dokumen",
      tag: "Misi 1 dari 6",
      intro: "Setiap halaman web dimulai dengan dokumen yang terstruktur dan memberi tahu browser bahwa isinya adalah HTML.",
      example: "<!doctype html>\n<html lang=\"id\">\n  <head>\n    <meta charset=\"utf-8\">\n    <title>Halaman Saya</title>\n  </head>\n  <body>\n    Halo, web!\n  </body>\n</html>",
      challenge: "Buat dokumen HTML lengkap: deklarasi doctype, elemen html dengan lang=\"id\", head berisi title, dan body.",
      starter: "<!doctype html>\n<html lang=\"id\">\n<head>\n  <meta charset=\"utf-8\">\n  <!-- Tambahkan judul halaman di sini -->\n</head>\n<body>\n  <!-- Tulis isi halamanmu di sini -->\n</body>\n</html>",
      checks: [
        ["Ada deklarasi doctype HTML", (doc, source) => /<!doctype\s+html\s*>/i.test(source)],
        ["Elemen html memakai bahasa Indonesia", (doc) => doc.documentElement.lang.toLowerCase() === "id"],
        ["Memiliki elemen head dan title", (doc) => !!doc.head && !!doc.querySelector("head title")],
        ["Memiliki elemen body", (doc) => !!doc.body]
      ]
    },
    {
      title: "Judul & Cerita",
      tag: "Misi 2 dari 6",
      intro: "Judul membantu pembaca memahami isi halaman. Gunakan heading sesuai tingkat kepentingannya, lalu ceritakan idemu dalam paragraf.",
      example: "<h1>Jelajah Antariksa</h1>\n<p>HTML membantu kita menyusun cerita di halaman web.</p>",
      challenge: "Tambahkan satu judul utama <h1> dan paragraf <p> yang berisi cerita singkat tentang hal yang ingin kamu pelajari.",
      starter: shell("<h1></h1>\n<p></p>"),
      checks: [
        ["Ada tepat satu judul utama", (doc) => doc.querySelectorAll("h1").length === 1 && !!doc.querySelector("h1").textContent.trim()],
        ["Ada paragraf berisi teks", (doc) => Array.from(doc.querySelectorAll("p")).some((p) => p.textContent.trim().length > 0)]
      ]
    },
    {
      title: "Daftar Penjelajah",
      tag: "Misi 3 dari 6",
      intro: "Daftar membuat beberapa informasi mudah dipindai. Untuk daftar tanpa urutan, pasangkan <ul> dengan beberapa <li>.",
      example: "<h1>Perlengkapan</h1>\n<ul>\n  <li>Buku catatan</li>\n  <li>Pensil</li>\n  <li>Rasa ingin tahu</li>\n</ul>",
      challenge: "Buat daftar tidak berurutan yang memiliki setidaknya tiga item <li> berisi perlengkapan untuk belajar.",
      starter: shell("<h1>Perlengkapan Belajar</h1>\n<ul>\n  <li>Tambahkan item pertama</li>\n  <li>Tambahkan item kedua</li>\n</ul>"),
      checks: [
        ["Daftar memakai elemen ul", (doc) => !!doc.querySelector("ul")],
        ["Daftar memiliki setidaknya tiga item berisi teks", (doc) => doc.querySelectorAll("ul > li").length >= 3 && Array.from(doc.querySelectorAll("ul > li")).every((li) => li.textContent.trim())]
      ]
    },
    {
      title: "Tautan Bermakna",
      tag: "Misi 4 dari 6",
      intro: "Elemen <a> menghubungkan halaman. Teks tautan yang jelas lebih membantu daripada tulisan seperti “klik di sini”.",
      example: "<p>Belajar lebih lanjut di <a href=\"https://developer.mozilla.org/\">MDN Web Docs</a>.</p>",
      challenge: "Buat tautan dengan href=\"https://developer.mozilla.org/\" dan teks yang menjelaskan tujuan tautannya.",
      starter: shell("<h1>Sumber Belajar</h1>\n<p>Temukan panduan HTML di <a href=\"https://developer.mozilla.org/\"></a>.</p>"),
      checks: [
        ["Ada tautan menuju panduan MDN", (doc) => !!doc.querySelector('a[href="https://developer.mozilla.org/"]')],
        ["Teks tautan menjelaskan tujuannya", (doc) => Array.from(doc.querySelectorAll('a[href="https://developer.mozilla.org/"]')).some((a) => a.textContent.trim().length >= 3)]
      ]
    },
    {
      title: "Gambar Cerita",
      tag: "Misi 5 dari 6",
      intro: "Gambar menambah konteks visual. Atribut alt menjelaskan gambar bagi pembaca yang tidak dapat melihatnya.",
      example: "<figure>\n  <img src=\"assets/contoh-gambar.svg\" alt=\"Ilustrasi langit malam\">\n  <figcaption>Langit malam penuh bintang.</figcaption>\n</figure>",
      challenge: "Tampilkan gambar lokal assets/contoh-gambar.svg dan tulis alt yang tidak kosong serta deskriptif.",
      starter: shell("<h1>Langit Malam</h1>\n<figure>\n  <img src=\"assets/contoh-gambar.svg\" alt=\"\">\n  <figcaption></figcaption>\n</figure>"),
      checks: [
        ["Menggunakan gambar lokal wahana", (doc) => Array.from(doc.querySelectorAll("img")).some((img) => img.getAttribute("src") === "assets/contoh-gambar.svg")],
        ["Gambar memiliki deskripsi alt", (doc) => Array.from(doc.querySelectorAll("img")).some((img) => img.getAttribute("alt") && img.getAttribute("alt").trim().length >= 5)],
        ["Gambar diberi keterangan", (doc) => !!doc.querySelector("figcaption") && !!doc.querySelector("figcaption").textContent.trim()]
      ]
    },
    {
      title: "Tabel Temuan",
      tag: "Misi 6 dari 6",
      intro: "Tabel cocok untuk membandingkan data. Gunakan baris judul dengan <th> agar hubungan antar kolom jelas.",
      example: "<table>\n  <caption>Planet pilihan</caption>\n  <thead><tr><th>Planet</th><th>Ciri</th></tr></thead>\n  <tbody><tr><td>Saturnus</td><td>Memiliki cincin</td></tr></tbody>\n</table>",
      challenge: "Buat tabel dengan caption, setidaknya dua sel judul <th>, dan satu baris data yang memiliki dua sel <td>.",
      starter: shell("<h1>Catatan Planet</h1>\n<table>\n  <caption></caption>\n  <thead>\n    <tr><th>Planet</th></tr>\n  </thead>\n  <tbody>\n    <tr><td></td></tr>\n  </tbody>\n</table>"),
      checks: [
        ["Tabel memiliki caption", (doc) => !!doc.querySelector("table caption") && !!doc.querySelector("table caption").textContent.trim()],
        ["Baris kepala tabel memiliki dua judul", (doc) => doc.querySelectorAll("table thead th").length >= 2],
        ["Tabel memiliki baris data dengan dua sel berisi", (doc) => Array.from(doc.querySelectorAll("table tbody tr")).some((row) => row.querySelectorAll("td").length >= 2 && Array.from(row.querySelectorAll("td")).every((td) => td.textContent.trim()))]
      ]
    }
  ];
})();
