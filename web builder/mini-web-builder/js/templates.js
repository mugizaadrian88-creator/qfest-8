(function () {
  "use strict";

  window.MWB_TEMPLATES = [
    {
      id: "profile",
      title: "Profile Card",
      description: "Kenalkan dirimu dengan kartu profil yang simpel.",
      background: "#f0eaff",
      accent: "#8a64e8",
      projectTitle: "Profile Card",
      components: [
        { type: "image", text: "Foto profil", color: "#e7ddff", width: 40, align: "center" },
        { type: "heading", text: "Halo, aku Alex!", color: "#302748", size: 28, align: "center" },
        { type: "text", text: "Desainer kreatif yang suka membuat ide jadi nyata.", color: "#6d687c", size: 15, align: "center" },
        { type: "button", text: "Hubungi aku", color: "#8057e8", size: 14, align: "center" }
      ]
    },
    {
      id: "event",
      title: "Event Poster",
      description: "Buat pengumuman acara yang menarik perhatian.",
      background: "#fff1e8",
      accent: "#ef8354",
      projectTitle: "Event Poster",
      components: [
        { type: "text", text: "KAMU DIUNDANG", color: "#ef8354", size: 13, align: "center" },
        { type: "heading", text: "Creative Fest 2025", color: "#34263c", size: 32, align: "center" },
        { type: "text", text: "Ide, musik, dan inspirasi dalam satu hari.", color: "#766878", size: 15, align: "center" },
        { type: "text", text: "Sabtu, 21 Juni · 10.00 WIB", color: "#594c61", size: 13, align: "center" },
        { type: "button", text: "Daftar sekarang", color: "#ef8354", size: 14, align: "center" }
      ]
    },
    {
      id: "greeting",
      title: "Greeting Card",
      description: "Kirim ucapan hangat dengan sentuhan personal.",
      background: "#eaf7f0",
      accent: "#5da982",
      projectTitle: "Greeting Card",
      components: [
        { type: "text", text: "✦ UNTUKMU ✦", color: "#5da982", size: 13, align: "center" },
        { type: "heading", text: "Selamat ulang tahun!", color: "#315b49", size: 28, align: "center" },
        { type: "text", text: "Semoga hari ini dipenuhi hal-hal kecil yang membuatmu bahagia.", color: "#64776c", size: 16, align: "center" },
        { type: "image", text: "Ilustrasi bunga", color: "#d8eee1", width: 48, align: "center" }
      ]
    },
    {
      id: "landing",
      title: "Mini Landing Page",
      description: "Perkenalkan produk atau ide dalam satu halaman.",
      background: "#e9f1ff",
      accent: "#477fe2",
      projectTitle: "Mini Landing Page",
      components: [
        { type: "text", text: "KENALAN DENGAN PRODUK BARU", color: "#477fe2", size: 12, align: "left" },
        { type: "heading", text: "Ide hebat dimulai dari sini.", color: "#253552", size: 31, align: "left" },
        { type: "text", text: "Cara sederhana untuk mengubah rutinitas harian jadi lebih bermakna.", color: "#66748d", size: 15, align: "left" },
        { type: "button", text: "Pelajari lebih lanjut", color: "#477fe2", size: 14, align: "left" },
        { type: "card", text: "Dibuat untuk ide-ide besarmu.", color: "#f3f6fc", size: 16, align: "left" }
      ]
    }
  ];
}());
