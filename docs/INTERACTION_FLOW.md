# Etkileşim Akışı ve Koreografi Şartnamesi (INTERACTION_FLOW)

## 1. Durum Makinesi (State Machine)
Tüm sahne tek bir temiz durum makinesiyle yönetilir (`src/types/bouquet.ts`):

1. **`WRAPPED` (Açılış — Paketli Hediye)**
   - Buket hafifçe nefes alır gibi salınır (`sin(t * 0.8) * 0.03`).
   - Kamera hafif yakın ve davetkâr açıda, `OrbitControls` kısıtlı serbestlikte (kullanıcı hafifçe sağa-sola bakabilir).
   - Altta zarif, minimal bir cam-efektli yönlendirme ipucu: *"Kurdeleyi çözmek için çek veya dokun"*.
   - Kurdele fiyongunda çok ince, nefes alan bir ışıltı halesi.

2. **`UNTYING_RIBBON` (Kurdele Çözülüyor — ~1.4 sn)**
   - Tetikleyici: Fiyonga tıklama/dokunma VEYA kurdele ucunu yana/aşağı sürükleme (drag > 35px) VEYA alt aksiyon butonuna basma.
   - Animasyon (GSAP `power3.inOut`):
     - Fiyonk halkaları genişleyip çözülür, orta düğüm gevşer.
     - Kurdele uçları dalgalanarak çözülür ve zarifçe aşağı/yana doğru süzülüp kaybolur (`opacity -> 0`).
   - Ses (Web Audio): Yumuşak saten kayma + hafif rüzgar çanı (chime) tınısı.
   - Bitişte otomatik `RIBBON_UNTIED` durumuna geçer.

3. **`RIBBON_UNTIED` (Ambalaj Açılmaya Hazır)**
   - Ambalaj panelleri kurdele çözüldüğü için hafifçe (~6°) rahatlayıp nefes alır.
   - İpucu güncellenir: *"Ambalajı açmak için dokun"*.

4. **`UNWRAPPING_PAPER` (Ambalaj Açılıyor & Şakayıklar Çiçekleniyor — ~2.0 sn)**
   - Tetikleyici: Ambalaj kağıdına dokunma/kaydırma VEYA aksiyon butonu.
   - Animasyon (GSAP `expo.out` + `elastic.out(1, 0.75)`):
     - Dış gül kurusu ve iç krem ambalaj katmanları saat yönünde kademeli (stagger: 0.08s) dışa doğru açılarak buketi bir taç gibi çerçeveler.
     - Eş zamanlı olarak tüm şakayıkların taç yaprak açılma parametresi (`bloomProgress: 0 -> 1`) artar; çiçekler hafifçe nefes alarak dolgunlaşır.
     - 25–35 adet ince pembe şakayık yaprağı (instanced mesh) sahnede yavaşça süzülür.
     - Buketin içindeki mühürlü zarf hafifçe yukarı yükselir ve dikkat çeker.
   - Ses: Yumuşak kaliteli kağıt açılma hışırtısı + sıcak majör arpej akoru.
   - Bitişte `BLOOMED_INSPECT` durumuna geçer.

5. **`BLOOMED_INSPECT` (Serbest İnceleme & Mikro Sürprizler)**
   - Tam 360° `OrbitControls` (yumuşak damping, yakınlaştırma sınırı buketin içine girmeyecek şekilde ayarlı).
   - **Zarf Etkileşimi:** Buketin içindeki mühürlü zarfa tıklandığında `READING_NOTE` açılır.
   - **Şakayık Etkileşimi:** Herhangi bir şakayığa tıklandığında o çiçek hafifçe titrer (spring bounce), etrafında 3–4 minik parıltı çıkar ve `BOUQUET_CONFIG.petalWhispers` listesinden sıradaki tatlı not ekranın üstünde 3 saniyeliğine zarifçe süzülür.

6. **`READING_NOTE` (Özel Not Kartı)**
   - Kamera hafifçe yumuşak odak dışına (veya zarif blur arkasına) çekilir.
   - Pamuk kağıt dokulu, rose-gold balmumu mühürlü kart açılır (`framer-motion` spring animasyonu).
   - Kullanıcı *"Bukete Dön"* butonuyla veya kart dışına dokunarak `BLOOMED_INSPECT` moduna döner.

## 2. Alt Kontrol Çubuğu (Keepsake Dock)
Buket açıldıktan sonra ekranın altında ince, şık, yarı saydam (glassmorphic) tek satırlık kontrol çubuğu görünür:
- **Notu Oku** (Mektup ikonu)
- **Işık Modu** (Güneş / Ay ikonu — Sabah Işığı ↔ Romantik Akşam)
- **Tekrar Paketle** (Döngü ikonu — tüm hediye açma deneyimini baştan yaşamak için)
- **Ses Aç/Kapat** (Hoparlör ikonu — varsayılan açık, ilk kullanıcı dokunuşunda AudioContext başlar)
- **Anı Kaydet** (Kamera ikonu — sahnenin yüksek çözünürlüklü PNG fotoğrafını indirir)

## 3. Prosedürel Ses Tasarımı (`src/audio/soundEngine.ts`)
Harici `.mp3` dosyası gerektirmeden Web Audio API ile sıfır gecikmeli, zarif akustik sesler üretilir:
- `playRibbonUntie()`: Yumuşak filtrelenmiş beyaz gürültü (saten kayma) + ince F#5–A#5–C#6 kristal tını.
- `playPaperUnwrap()`: Düşük geçişli (bandpass) yumuşak kağıt hışırtısı + sıcak Cmaj9 arp arpeji.
- `playNoteOpen()`: Hafif kağıt çevirme tınısı + sıcak yumuşak piyano benzeri sine/triangle nota.
- `playPetalTap()`: Tek bir şakayığa dokununca pentatonik gamdan rastgele çok hafif, tatlı bir nota.
