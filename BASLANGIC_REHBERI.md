# Yarın Sabaha Hazırlık ve Yayınlama Rehberi

Tüm klasör yapısı, tasarım şartnamesi, etkileşim kuralları, referans fotoğraf ve kişiselleştirme dosyası hazırlandı.

## 1. Kendi Notunu ve İsimleri Yaz (2 dakika)
`src/config/bouquetConfig.ts` dosyasını aç ve şu alanları sevgiline göre güncelle:
- `recipientName`: Sevgilinin adı
- `senderName`: Senin adın
- `dateLabel`: Yarının tarihi (`19 Aralık 2026`)
- `sealBadge.centerMonogram`: İkinizin baş harfleri (örn. `E ♥ S`)
- `loveNote`: Buketin içinden çıkacak asıl romantik notun
- `petalWhispers`: Şakayıklara dokundukça çıkacak minik tatlı notlar

## 2. Antigravity'de Başlat
1. Antigravity'yi aç ve bu klasörü (`/Users/erenkose/Desktop/adsız klasör`) proje olarak seç.
2. `ANTIGRAVITY_MASTER_PROMPT.md` dosyasının içindeki prompt metnini kopyala ve Antigravity sohbetine yapıştır.
3. Antigravity bağımlılıkları kuracak, tüm 3D şakayıkları, kurdele çözülmesini, ambalaj açılmasını ve not kartını inşa edip tarayıcıda test edecek.

## 3. Sabah Göndermek İçin Link Haline Getirme (2 dakika)
Proje hazır olup beğendikten sonra telefonundan açıp kontrol et, ardından sevgiline temiz bir link atabilmek için terminalde şu komutu çalıştırman yeterli:

```bash
npx vercel --prod
```

Vercel sana ücretsiz, hızlı ve telefonda kusursuz açılan özel bir web bağlantısı verecek. Yarın sabah o bağlantıyı sevgiline gönderebilirsin.
