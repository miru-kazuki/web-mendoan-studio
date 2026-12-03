# 🪙 Catch the Coin — Final Web Game

Game arcade 2D berbasis web di mana pemain harus mengumpulkan **10 coin** dalam batas waktu **60 detik**.

## Cara Bermain
1. Buka file `index.html` di browser modern (Chrome, Edge, Firefox).
2. Klik **START GAME** (atau tekan `Enter` / `Space`).
3. Gerakkan karakter menggunakan **WASD** atau **Tombol Panah (`← ↑ → ↓`)**.
4. Kumpulkan 10 coin sebelum waktu 60 detik habis untuk menang.
5. Tekan **Restart** atau tombol **R** kapan saja untuk mengulang permainan.

## Struktur File
- `index.html` — Struktur halaman, HUD, canvas, dan layar Start/End.
- `style.css` — Tata letak responsif, tema visual, dan animasi overlay.
- `game.js` — Game loop (`requestAnimationFrame`), pergerakan berbasis `deltaTime`, deteksi tabrakan lingkaran, audio Web API, dan efek partikel.
- `README.md` — Dokumentasi singkat proyek.