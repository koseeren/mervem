# Antigravity Workspace Rules — 3D Şakayık Buketi Projesi

## 1. Kalite ve Estetik Standardı (Sıfır Ucuz 3D Kuralı)
- **Asla basit geometrik şekiller (ham sphere, cone, box) ile çiçek yapma.** Her şakayık (peony) prosedürel `BufferGeometry` ile 5–7 katmanlı, kavisli, üst kenarı doğal dalgalı (ruffled) ve dip-uç renk geçişli (vertex color) taç yapraklardan oluşturulmalıdır.
- Referans görsel (`assets/reference/Buchet_Premium_cu_Bujori_Roz.avif`) kompozisyon, yoğunluk ve renk paletinin temel kaynağıdır: pembe/pudra şakayıklar (farklı açılma evrelerinde: kapalı tomurcuk, yarı açık küre, tam açılmış dolgun katmanlı şakayık), aralarda krem rengi sprey güller, beyaz alstroemeria dokunuşları ve kenarlardan uzanan gümüş-yeşil okaliptüs yaprakları.
- Taç yapraklarda **translucency / subsurface scattering hissi** verilmelidir (`MeshPhysicalMaterial` + özel `onBeforeCompile` veya yumuşak sheen + rim light).

## 2. Etkileşim ve Koreografi Standardı
- Deneyim tek seferde açılan basit bir animasyon değil, **dokunsal ve aşamalı bir hediye açma ritüeli** olmalıdır:
  1. `WRAPPED`: Paketli, kurdeleli ve mühürlü buket (hafif nefes alma hareketi).
  2. `UNTYING_RIBBON`: Kurdele fiyonguna tıklama veya sürükleme ile kurdelenin çözülüp dalgalanarak açılması.
  3. `UNWRAPPING_PAPER`: Katmanlı Kore ambalaj kağıdı (dış gül kurusu mat + iç krem astar) yapraklarının dışa doğru organik açılması ve aynı anda şakayıkların hafifçe açılıp (bloom) nefes alması.
  4. `BLOOMED_INSPECT`: 360° serbest inceleme, tek tek şakayıklara dokununca yaprak titremesi ve `BOUQUET_CONFIG.petalWhispers` içinden tatlı mikro-notların süzülmesi.
  5. `READING_NOTE`: Buketin içine yerleştirilmiş pamuk kağıt zarfın öne gelmesi, rose-gold balmumu mührün açılması ve Türkçe karakter destekli el yazısı notun okunması.

## 3. Teknik ve Performans Kuralları
- **Mobil Öncelikli 60 FPS**: Sevgiliye gönderilecek link büyük ihtimalle telefondan açılacaktır. `dpr={[1, 2]}`, instancing/geometry paylaşımı, düşük draw-call sayısı ve iOS Safari WebGL uyumluluğu zorunludur.
- **Türkçe Kusursuzluğu**: Tüm arayüz metinleri, not kartı ve fontlar Türkçe karakterleri (`ğ, ü, ş, ı, İ, ö, ç`) bozulmadan göstermelidir.
- **Tek Konfigürasyon Kaynağı**: Tüm kişisel metinler ve renkler `src/config/bouquetConfig.ts` dosyasından okunmalıdır; bileşen içine sabit metin (hardcoded) gömülmemelidir.
- **Doğrulama**: Her büyük değişiklikten sonra `npm run build` hatasız geçmeli ve tarayıcıda hem masaüstü (1440×900) hem mobil (390×844) görünümde görsel olarak test edilmelidir.
