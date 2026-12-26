# Parasız Mahalle

![CI](https://github.com/sayhakilic61/parasiz-mahalle/actions/workflows/ci.yml/badge.svg)
![Lisans](https://img.shields.io/badge/Lisans-T%C3%BCm%20Haklar%C4%B1%20Sakl%C4%B1-8A2BE2)

Kimsenin para ödemediği bir mahalle mümkün mü? Elif Deniz'e matematik anlatır, Deniz Hasan ustanın bilgisayarını kurar, Hasan usta Elif'in musluğunu onarır. **Kimse karşılığını doğrudan almaz, ama herkes alır.** Bu araç bir mahalledeki bütün yardım çemberlerini bulur.

**Dene:** https://sayhakilic61.github.io/parasiz-mahalle/

> **EN:** A small utopia with real math: neighbours list what they can give and what they need, and the solver finds the set of short exchange cycles that covers the most people. It is the same optimisation problem behind kidney exchange programmes. Runs in the browser, no dependencies, no data leaves the device.

![Yardım çemberleri](docs/ekran.png)

## Neden çember?

İki kişinin karşılıklı takası için ikisinin de tam ötekinin istediğini vermesi gerekir; bu nadirdir. Örnek mahallede ikili takasla 4, en çok üç kişilik çemberlerle 13 kişi yardımlaşıyor. Apartman, site, okul, iş yeri ya da köy için kullanılabilir.

## Nasıl çalışır?

```mermaid
flowchart LR
    A[Ad, verir, ister] --> B[Yönlü çizge<br/>u, v'nin ihtiyacını karşılar]
    B --> C[Kısa çemberleri say]
    B --> D[Macar algoritması<br/>kuramsal üst sınır]
    C --> E[Rastgele açgözlü başlangıç]
    E --> F[Dal-sınır arama]
    D --> F
    F --> G[En çok kişiyi kapsayan<br/>ayrık çemberler]
```

- Çember kısa tutulur (2-5 kişi), çünkü uzun çemberde bir kişi vazgeçince herkes etkilenir. "Biri vazgeçerse?" düğmesi mahalleyi yeniden hesaplar.
- Sonucun en iyi olduğu ispatlandıysa söyler, ispatlanamadıysa onu da söyler.
- 300 rastgele mahallede sonuç, bütün ihtimalleri deneyen kaba kuvvetle karşılaştırılarak test edilir.

## Sınırlar

- En fazla 60 kişi. Beceriler yazıldığı gibi eşleşir: "musluk tamiri" ile "tesisat" aynı sayılmaz.
- Herkes bir şey verir, bir şey alır. İşlerin süresini ya da değerini tartmaz.
- Kimlik doğrulamaz. Tanımadığın biriyle buluşurken dikkatli ol; elektrik, gaz ve çocuk bakımı gibi işlerde yetkinliği ayrıca sor.

## Güvenlik

Ağ bağlantısı CSP ile kapalıdır. Liste yalnızca tarayıcıda saklanır. Metinler `textContent` ile basılır.

## Lisans

**Tüm Hakları Saklıdır.** Kod yalnızca görüntüleme ve inceleme içindir; yazılı izin olmadan kopyalanamaz, değiştirilemez, dağıtılamaz veya başka projelerde kullanılamaz. Ayrıntılar ve FSEK uyarısı: [LICENSE](LICENSE). Canlı sayfayı kullanmak serbesttir.
