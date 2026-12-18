# ANTIGRAVITY MASTER PROMPT — KOPYALA VE ANTIGRAVITY'YE YAPIŞTIR

Aşağıdaki metni olduğu gibi kopyalayıp Antigravity sohbetine yapıştır. Antigravity bu klasördeki referans fotoğrafı, tasarım kurallarını, etkileşim şartnamesini ve konfigürasyon dosyasını okuyarak projeyi uçtan uca en üst düzey kalitede inşa edecektir.

---

```text
Bu çalışma alanındaki (workspace) tüm dosyaları, kuralları ve referans görseli inceleyerek sevgilime yarın sabah göndereceğim, Awwwards / Apple seviyesinde, ultra gerçekçi ve duygusal 3D interaktif açılmalı-çözülmeli şakayık buketi web deneyimini eksiksiz şekilde inşa et.

ÖNCE OKUMAN GEREKEN DOSYALAR:
1. `assets/reference/Buchet_Premium_cu_Bujori_Roz.avif` (ve `assets/reference/reference-peony-bouquet.jpg` varsa onu da görsel olarak incele — buketin dolgunluğu, pembe/pudra şakayık çeşitliliği, krem sprey güller, beyaz alstroemeria dokunuşları, gümüş-yeşil okaliptüs yaprakları, çift katmanlı gül kurusu + krem Kore ambalaj kağıdı ve önündeki oval mühür birebir ilham kaynağımızdır).
2. `.agent/rules/design-and-3d-standards.md`
3. `docs/DESIGN_SPEC.md`
4. `docs/INTERACTION_FLOW.md`
5. `src/config/bouquetConfig.ts` ve `src/types/bouquet.ts`

UYGULAMA PLANI VE ZORUNLU STANDARTLAR:
1. Bağımlılıkları kur (`npm install`) ve Türkçe karakterleri kusursuz destekleyen tipografiyi (`Cormorant Garamond`, `Caveat`, `Plus Jakarta Sans`) `@fontsource` paketleri veya Google Fonts ile projeye entegre et.
2. **Üst Düzey 3D Botanik Geometri (Sıfır Ucuz 3D):**
   - `src/scene/geometry/peonyGeometry.ts`: Asla basit küre veya koni kullanma. Özel prosedürel `BufferGeometry` ile kavisli, kupa formunda, üst kenarları organik kıvrımlı (ruffled) ve dip-uç vertex-color renk geçişli şakayık taç yaprakları oluştur. 3 farklı açılma evresinde (tomurcuk, yarı açık, tam açılmış dolgun) toplam 15 şakayığı kubbe formunda organik olarak yerleştir.
   - `src/scene/geometry/accentFlowers.ts`: 7 adet krem sprey gül, 4 küçük demet beyaz alstroemeria ve 6 dal gümüş-yeşil yuvarlak yapraklı okaliptüs üretip referanstaki gibi aralara ve kenarlara doğalca yerleştir.
   - `src/scene/materials/petalMaterial.ts`: `MeshPhysicalMaterial` + özel arka ışık geçirgenliği (backlit translucency / sheen) ile ışık taç yapraklardan yumuşakça süzülsün.
3. **Açılmalı & Çözülmeli Çok Aşamalı Hediye Ritüeli:**
   - `src/scene/components/SatinRibbon.tsx`: Beli saran saten kurdele, 3D fiyonk ve sarkan uçlar. Tıklama VEYA sürükleme (drag) ile kurdele fiziksel dalgalanmayla çözülüp açılır.
   - `src/scene/components/WrappingPaper.tsx`: Dış mat gül kurusu + iç sıcak krem astarlı çift katmanlı Kore ambalaj kağıdı (prosedürel kağıt dokusu + önde `BOUQUET_CONFIG.sealBadge` metinli kabartmalı oval mühür). Kurdele çözüldükten sonra dokununca paneller kademeli ve organik şekilde dışa doğru açılır; eş zamanlı olarak şakayıklar hafifçe çiçeklenir (`bloomProgress: 0 -> 1`) ve havada zarif pembe taç yaprakları süzülür.
   - `src/scene/components/LoveNoteCard.tsx` + `src/components/ui/NoteOverlay.tsx`: Buketin içine yerleştirilmiş pamuk kağıt dokulu, rose-gold balmumu mühürlü zarf. Tıklanınca öne gelir, mühür açılır ve `BOUQUET_CONFIG.loveNote` içindeki kişiselleştirilmiş romantik not zarif el yazısı + serif tipografiyle açılır.
   - **Mikro Etkileşim:** Buket açıldıktan sonra kullanıcı 360° çevirebilmeli ve tek tek şakayıklara dokunduğunda o çiçek hafifçe titreyip `BOUQUET_CONFIG.petalWhispers` içinden tatlı bir notu ekranda süzerek göstermeli.
4. **Atmosfer, Ses ve Kontrol Çubuğu:**
   - `src/audio/soundEngine.ts`: Harici dosya gerektirmeyen Web Audio API tabanlı yumuşak saten çözülme, kağıt hışırtısı, kristal çan ve yaprak dokunma sesleri.
   - `src/components/ui/KeepsakeDock.tsx`: Buket açıldıktan sonra altta süzülen şık glassmorphic kontrol barı: `[Notu Oku]`, `[Sabah Işığı / Romantik Akşam]`, `[Tekrar Paketle]`, `[Ses]`, `[Anı Kaydet (PNG)]`.
   - Tüm metinler %100 Türkçe olmalı ve tek kaynak olarak `src/config/bouquetConfig.ts` dosyasından okunmalıdır.
5. **Doğrulama ve Kalite Kontrol (Zorunlu):**
   - `npm run build` komutunu çalıştırıp TypeScript ve Vite derleme hatalarını sıfırla.
   - Uygulamayı geliştirme sunucusunda başlat, tarayıcıda hem masaüstü (1440×900) hem mobil (390×844) boyutunda açıp her aşamayı (`WRAPPED` -> `UNTYING_RIBBON` -> `UNWRAPPING_PAPER` -> `BLOOMED_INSPECT` -> `READING_NOTE`) görsel olarak kontrol et.
   - Çiçeklerin dolgunluğu, ışık dengesi, kurdele/ambalaj açılma estetiği ve mobil kadraj kusursuz değilse mutlaka iyileştirip tekrar doğrula.
```
