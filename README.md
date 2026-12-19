# STRUKTUR

Bakı və Abşeron üçün mebel kataloqu və mağaza panelinin Azərbaycan dilində işlək front-end prototipi. Next.js App Router, React, TypeScript, Tailwind CSS, shadcn/ui, Radix və Sonner istifadə olunur.

## Lokal işə salma

Node.js 24 ilə sınaqdan keçirilib.

```sh
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3012
```

[Alıcı saytı](http://127.0.0.1:3012/#C01) · [Mağaza girişi](http://127.0.0.1:3012/#L06) · [İcmal](http://127.0.0.1:3012/#S01) · [Ekran xəritəsi](http://127.0.0.1:3012/#P01)

## Yoxlama ssenariləri

1. C03-də rəng seçin, C08-də test sorğusu yaradın. C10-da nömrəsinə baxın. L06-da həmin mağazanı seçin, S06-da sorğunu tapıb cavablandırın. C10-dan C11-ə keçib cavabı oxuyun.
2. S05-də bir variantın qiymətini dəyişin. C03-də həmin rəngi seçin. C02-də rəng və maksimum qiymət filtrlərini sınayın.
3. S03-də boş məlumatla yoxlamaya göndərin. Formaya qayıdıb sahələri doldurun və hüququnuz olan foto seçin. Yeni kart S02-də yoxlamada qalır. Real təsdiq və yayım xidməti yoxdur.
4. [Hazır otaqda](http://127.0.0.1:3012/#A03/example) mebeli sürükləyin, rəngi dəyişin və 2D planı yoxlayın. [Yeni otaq](http://127.0.0.1:3012/#A01) üçün ölçüləri, üslubu və büdcəni daxil edin. Seçilən fotonun yuxarı və aşağı hissələrindən divar və döşəmə üçün ən yaxın rənglər götürülür. AI ilə rekonstruksiya qoşulmayıb.
5. P01-də M01–M16 keçidləri mobil görünüşü ayrıca açır. E ekranları boş nəticələr, stok və xəta halları üçün də əlçatandır. C04 və C05 xəritədən açıldıqda boş siyahı üçün nümunələr göstərir.

## 3D studiya

Three.js, React Three Fiber və Drei səhnəni çəkir. Zustand redaktə tarixçəsini idarə edir. Otaq və mebel ölçüləri santimetrlədir. 13 nümunə model stilizə olunub. Toqquşma yoxlaması döndərilmiş düzbucaqlı sərhədlərlə aparılır. WebGL 2 əlçatan olmadıqda SVG planı işləyir.

Boş yerdə sürükləmə kameranı döndərir. [Gəzintini açın](http://127.0.0.1:3012/#A03/walk). Baxış istiqamətini sürükləmə və ya Q/E ilə dəyişin. WASD, ox düymələri və ya mobil coystiklə hərəkət edin. Boş döşəməyə toxunduqda kamera həmin istiqamətdə gedir və maneədə dayanır. Esc ilə studiyaya qayıdın. Layihəni saxladıqdan sonra [Layihələrim](http://127.0.0.1:3012/#A03/library) bölməsindən eyni brauzerdə açın. Dizaynlar IndexedDB-də saxlanır, foto daxil edilmir.

### Skan və gəzinti

[Otağı skan et](http://127.0.0.1:3012/#A01/scan) ekranında kameranı açın, şəkillər və ya bir video seçin. Kamera HTTPS və ya localhost tələb edir. Hər foto ən çox 20 MB ola bilər. Brauzer videodan bərabər fasilələrlə 8-ə qədər kadr götürür. Ümumi hədd 16 kadrdır. Skan addımlarında fayllar serverə göndərilmir. Səhifəni yenilədikdə cari çəkiliş sıfırlanır.

Kamerasız sınaq üçün “Nümunə ilə sına” seçin, ölçüləri təsdiqləyin, “Oxu guşəsi” seçib “Dizaynı hazırla” düyməsinə basın. “Yeni otaqda gəz” gəzintini açır. “İlkin foto” ilə seçilmiş kadrı müqayisə edin. Demo divar və döşəmə rənglərini seçilmiş kadrdan təxmin edir. Otaq daxil edilən ölçülərə görə qurulur. Mebel seçimi açar sözlərə, ölçülərə və büdcəyə əsaslanır. Avtomatik 3D rekonstruksiya və AI qoşulmayıb.

### Öz otağından başla

[Foto ilə başla](http://127.0.0.1:3012/#A01/photo) bölməsində 1–4 JPG, WebP və ya PNG seçin. Hər fayl üçün hədd 5 MB-dır. Bir fotonu rəng mənbəyi kimi seçin, otağın enini, uzunluğunu və hündürlüyünü daxil edin. Gəzinti zamanı “İlkin foto” ilə həmin şəkli görə bilərsiniz. Foto faylları sessiyadan kənara çıxmır.

[Dizayn](http://127.0.0.1:3012/#A03/design) panelində “Dörd nəfərlik yemək masası və stullar” və ya “İsti axşam işığı, yaşıl kreslo və kitab rəfi” kimi istəkləri sınayın. “Mebelləri saxla, tünd döşəmə” hazır düzülüşü qoruyur. Qaydalar `lib/redesign.ts` faylındadır. Bu demo mətnin yalnız dəstəklənən açar sözlərini oxuyur. Həndəsə verilən ölçülərlə qurulur. Pəncərə və qapı yerləri şablondandır.

### Mobil gəzinti

Telefon profili daha yüngül teksturaları, aşağı poliqon sayını və 768 piksel kölgə xəritəsini istifadə edir. Kamera təkbaşına hərəkət etdikdə kölgələr təkrar hesablanmır. Kadr tezliyi davamlı aşağı olarsa render miqyası azalır. Mobil profilin həndəsə testi real cihazın kadr tezliyini ölçmür.

## Məlumatlar

Serverə məlumat göndərilmir. Eyni brauzer və eyni ünvan daxilində bütün demo hesablar bir yaddaşdan istifadə edir. Şəxsi məlumat və real şifrə istifadə etməyin. L03 üçün nümunə kod 123456-dır. Hesab yoxlaması və e-poçt göndərişi simulyasiyadır.

Məhsullar, sınaq müraciətləri və siyahılar localStorage-də struktur-v2 açarı ilə saxlanır. Köhnə struktur-v1 siyahıları ilk istifadədə oxunur. Otaq fotosu yalnız cari sessiyanın React vəziyyətində qalır. Məhsul şəkilləri üçün brauzerin yerli yaddaş limiti tətbiq olunur.

## Kod və yoxlamalar

- Ekran siyahısı və mobil uyğunluqlar `lib/screens.ts` faylındadır.
- Nümunə verilənlər, saxlanma və keçidlər `lib/demo.tsx` və `lib/catalog.ts` fayllarındadır.
- Səhifələr və ortaq elementlər `components/` qovluğundadır.

```sh
node --test tests/*.test.mjs
npm run lint
npx tsc --noEmit
npm run build
```

## Material mənbələri

`public/studio/` qovluğundakı [Poly Haven](https://polyhaven.com/license) materialları lokal yüklənir. [Borghese Gardens](https://polyhaven.com/a/borghese_gardens) panoraması əkslər və pəncərə mənzərəsi üçün istifadə edilir. Səthlər üçün [Herringbone Parquet](https://polyhaven.com/a/herringbone_parquet), [Wool Boucle](https://polyhaven.com/a/wool_boucle), [Brown Leather](https://polyhaven.com/a/brown_leather), [White Plaster](https://polyhaven.com/a/white_plaster_02), [American Walnut Veneer](https://polyhaven.com/a/american_walnut_veneer) və [Oak Veneer](https://polyhaven.com/a/oak_veneer_01) istifadə edilir. Üzlüyün rəng teksturası brauzerdə hesablanır. Toxunma ekranlarında və üzən nöqtəli rəng buferi olmayan cihazlarda əlavə GTAO kölgələri söndürülür.
