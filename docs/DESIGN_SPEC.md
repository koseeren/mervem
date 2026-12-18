# Görsel Tasarım ve 3D Botanik Şartnamesi (DESIGN_SPEC)

Referans Görsel: `assets/reference/Buchet_Premium_cu_Bujori_Roz.avif` (ve `.jpg` kopyası)

## 1. Sanat Yönetimi ve Atmosfer
- **Hissiyat:** Paris / Seul lüks butik çiçekçisi editorial fotoğrafçılığı — yumuşak sabah ışığı, kadifemsi pudra tonları, dokunulabilir kağıt ve saten dokusu.
- **İki Işık Modu (Kullanıcı Değiştirebilir):**
  1. `morning` (Varsayılan — Sabah Sürprizi): Sıcak kırık beyaz + pudra stüdyo ışığı (`#FCF6F4` → `#F2E2E5`), yumuşak gün doğumu rim light, havada süzülen hafif altın/pembe polen tozları.
  2. `romantic` (Romantik Akşam): Derin bordo-mürdüm gece fonu (`#261B22` → `#140D12`), sıcak mum ışığı tonunda yan ışık, taç yaprak kenarlarında güçlü sıcak ışıltı (bloom) ve yumuşak ateşböceği benzeri bokeh parçacıkları.

## 2. 3D Botanik Kompozisyon (Referansa Sadık)
Toplam buket yarıçapı ~1.45 birim, kubbe (dome) formunda sıkı ve dolgun düzenlenmiş:

### A. Ana Yıldızlar: Pembe & Pudra Şakayıklar (`15 adet`)
Her şakayık 3 farklı açılma tipinden birine atanır (referans fotoğraftaki gibi zengin çeşitlilik):
- **Tomurcuk / Küre Şakayık (5 adet):** Sıkıca içe kıvrılmış 4–5 halka, yuvarlak dolgun form (Sarah Bernhardt stili).
- **Yarı Açık Şakayık (6 adet):** İç halkalar sıkı, dış halkalar yumuşakça dışa kavisli, 6 katman.
- **Tam Açılmış Dolgun Şakayık (4 adet, merkezde):** 7 katmanlı, kenarları organik kıvrımlı (ruffled) ve hafif açık merkezli hero çiçekler.
- **Geometri Tekniği (`src/scene/geometry/peonyGeometry.ts`):**
  - Özel `createPeonyPetalGeometry()` fonksiyonu: Kaşık/kupa şeklinde 2D Bezier profili + kenarlarda düşük/yüksek frekanslı sinüs kıvrımı (organik fırfır) + hafif rastgele asimetri.
  - **Vertex Color Gradient:** Yaprak dibi daha doygun gül pembesi (`#DF7AA8`), orta kısım pudra (`#ED9BC0`), üst kenar aydınlık kırık pembe-krem (`#FFF1F6`).
  - **Materyal (`src/scene/materials/petalMaterial.ts`):** `MeshPhysicalMaterial`, `roughness: 0.58`, `sheen: 0.7`, `sheenRoughness: 0.45`, `sheenColor: '#FFE8F1'`, `side: THREE.DoubleSide`, ayrıca arka ışıkta yaprakların incecik parlaması için özel `onBeforeCompile` backlit translucency katkısı.

### B. Yardımcı Çiçekler: Krem Sprey Güller (`7 adet`)
- Şakayıkların aralarındaki boşluklara yerleştirilen küçük, sıcak krem-fildişi (`#FCF4DF` → merkez `#F3DFB4`) spiral dizilimli minik güller.
- Bukete görsel kontrast ve gerçekçi çiçekçi aranjmanı derinliği katar.

### C. Beyaz Alstroemeria & Çiçek Dokunuşları (`4 küçük demet`)
- Merkez ve üst sağda zarif beyaz (`#FFFDF9`) hafif açık taç yapraklar, uçlarda çok ince fıstık yeşili dokunuş.

### D. Gümüş-Yeşil Okaliptüs Dalları (`6 dal`)
- Referans fotoğraftaki gibi buketin üst sol, sağ orta ve kenarlarından doğalca taşan, madeni para formunda yuvarlak, mat adaçayı-mavi-yeşil (`#6E8E84` / `#8EAFA4`) yapraklar.
- `roughness: 0.82` (pudramsı mat doku).

## 3. Çok Katmanlı Kore Ambalaj Kağıdı (`src/scene/components/WrappingPaper.tsx`)
Referans fotoğraftaki ambalaj yapısı birebir modellenir:
- **Dış Katman (6 adet üst üste binen konik/kıvrımlı panel):** Mat gül kurusu (`#D4A4B1`), hafif kağıt damar dokusu (prosedürel canvas bump/roughness map), üst kenarlarda doğal katlama kıvrımları.
- **İç Astar Katmanı (6 adet):** Sıcak krem/fildişi (`#F3E4D1`), dış katmandan 2–3 cm yukarıdan görünerek lüks çift katman kontrastı verir.
- **Ön Oval Mühür/Etiket:** Buketin ön orta alt kısmında, referans fotoğraftaki oval etiketten ilham alan, `BOUQUET_CONFIG.sealBadge` yazısını (`SENİN İÇİN / E ♥ S / ŞAKAYIKLARLA`) taşıyan şık kabartmalı canvas doku.
- **Açılma Mekaniği:** Her panelin alt boğum noktasında bir pivot noktası vardır. `UNWRAPPING_PAPER` aşamasında paneller dışa doğru kademeli (staggered) olarak 28°–42° açılır ve hafifçe yaylanır.

## 4. 3D Saten Kurdele ve Fiyonk (`src/scene/components/SatinRibbon.tsx`)
- Buketin belini saran saten şerit + iki dolgun fiyonk halkası + orta düğüm + aşağı sarkan iki kıvrımlı kurdele ucu (`TubeGeometry` / `ExtrudeGeometry` + `CatmullRomCurve3`).
- Materyal: `MeshPhysicalMaterial`, `color: '#EAC4D0'`, `roughness: 0.25`, `sheen: 1.0`, `sheenRoughness: 0.2`, `clearcoat: 0.25`.
- Hover / dokunma halinde kurdele üzerinde yumuşak bir parıltı (subtle emissive pulse) ile etkileşimli olduğu sezdirilir.

## 5. Mühürlü Özel Not Kartı (`src/scene/components/LoveNoteCard.tsx` + `src/components/ui/NoteOverlay.tsx`)
- Buketin sağ-üst veya ön-iç kısmına zarifçe sıkıştırılmış dokulu pamuk kağıt zarf (`#FCF8F2`) ve üzerinde rose-gold balmumu mühür (`#C98A7B`).
- Tıklandığında 3D sahnede zarf öne kayar, mühür nazikçe açılır ve cam-efektli/pamuk-kağıt dokulu şık okuma kartı ekrana gelir.
- Kart tasarımı: İnce altın/gül-kurusu kenar çerçevesi, üstte tarih (`19 Aralık 2026`), zarif serif başlık, el yazısı (`Caveat`) sıcak paragraflar ve imza.

## 6. Işıklandırma, Post-Processing ve Kamera
- **Kamera:** Başlangıçta buketi hafif üst-ön açıdan (`fov: 38`, mobil ekranda buket kadrajın %75'ini tam dolduracak şekilde dinamik mesafe ayarı) gösterir.
- **Işıklar:**
  - `HemisphereLight` (sıcak krem gökyüzü, yumuşak pembe yer yansıması)
  - Ana `DirectionalLight` (gölge atan, yumuşak bias)
  - Arka-yan `SpotLight` (taç yaprakları arkadan aydınlatan sıcak rim light)
  - `Environment` (düşük yoğunluklu yumuşak studio preset)
  - `ContactShadows` (buketin altında havada asılıymış hissi vermeyen yumuşak zemin gölgesi)
- **Post-Processing:** Çok hafif ve zarif `Bloom` (`luminanceThreshold: 0.92`, `intensity: 0.25`) + yumuşak `Vignette` (`darkness: 0.28`). Asla aşırı neon veya bulanık görünmemeli.
