# Yazılımcı Gözüyle Havacılık Dağıtımı · Çalışma rehberi

Canlı mühendislik laboratuvarının slayt slayt çalışma rehberi: her sahnenin iş problemi, mühendislik karşılığı,
terimleri, perdede görünenler, seçeneklerin aynı koşulda ölçülen sonuçları (kazanç / maliyet / risk) ve konuşma notları.

- Gezinme: `→` `←` (sunum tıklayıcısı da çalışır), `T` içindekiler, `S` sözlük, `P` sunum modu, `F` tam ekran.
- Yazdırınca (Ctrl+P) bütün slaytlar alt alta çıkar.
- Bağımlılık yok; dosyaları açmak için herhangi bir statik sunucu yeterli.

## Dosyalar

| Dosya | İçerik |
|---|---|
| `icerik.js` | Anlatım, seçenek açıklamaları, konuşma notları, sözlük (elle yazılır) |
| `olcum.js` | Sahne tanımları ve örnek ölçümler (üretilir, elle düzenlenmez) |
| `uygulama.js`, `stil.css`, `index.html` | Slayt motoru |

`olcum.js` laboratuvar motorundan üretilir (sahne reposu):

```
node tools/rehber-veri.mjs ../havacilik-dagitimi/olcum.js
```

Bütün sayılar simülasyon değeridir (varsayılan ayarlar, sabit tohum); gerçek sektör istatistiği değildir.
