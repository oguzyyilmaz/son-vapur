# Son Vapur

Tarayıcıda oynanan, Türkçe, kısa hikâyeli bir hayatta kalma oyunu. Defne'yi getiren vapur Kırkdalga Adası'ndan ayrılamıyor, saatler 19.40'ta durmuş ve hava kararınca denizden Dipliler çıkıyor. Üç gün, üç gece, iki son.

**Oyna:** https://oguzyyilmaz.github.io/son-vapur/

## Kontroller

| | Telefon | Klavye |
|---|---|---|
| Yürü | Ekranı sürükle | WASD / ok tuşları |
| Etkileşim | Beliren düğme | E |
| Feneri kaldır (gece) | Fener düğmesini basılı tut | Boşluk |

## Çalıştırma

Bağımlılık yoktur, Node 20+ yeterli.

```
npm run build   # denetler ve dist/ klasörünü üretir
npm start       # http://localhost:8080
```

`main` dalına her gönderimde GitHub Actions oyunu derleyip GitHub Pages'e yayınlar.

## Dosyalar

- `src/story.js`: karakterler, görevler, diyaloglar, sonlar. Metni ve gece zorluğunu buradan değiştir.
- `src/world.js`: ada haritası ve çizimler
- `src/main.js`: oyun akışı, geceler, kontroller, kayıt
- `src/audio.js`: tarayıcıda üretilen sesler
- `scripts/smoke.py`: oyunu Playwright ile baştan sona oynayan test

Hikâye, karakterler, çizimler ve sesler bu oyun için özgün olarak hazırlandı.
