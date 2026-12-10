# Antalya Uluslara Işık Kilisesi – web sitesi

`public/index.html` tek sayfalık sitedir. `public/materyal/` katılımcı PDF'lerini içerir (önder kılavuzları burada yer almaz).
Cloudflare bu depodaki `main` dalına gelen her değişikliği otomatik yayınlar.

- Yazı tipleri `public/fonts/` içinde, sitenin kendisinden yüklenir (Google'a istek gitmez).
- `public/yazi/N.html` paylaşım sayfalarındaki `<meta name="pub" content="YYYY-MM-DD">` tarihi gelmeden
  `src/worker.js` bu sayfayı ve kartını 404 döndürür (Türkiye saati). Yeni yazı sayfalarında bu satır olmalı.
- Bulunamayan adresler `public/404.html` sayfasını gösterir.

Son güncelleme: v0.40 (2026-12-10)
