// Slayt motoru: içerik (icerik.js) + ölçümler (olcum.js) → slaytlar. Bağımlılık yok, çevrimdışı çalışır.
(() => {
  const I = window.ICERIK;
  const O = window.OLCUM;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sayi = (v) => (typeof v === 'number' ? Math.round(v).toLocaleString('tr') : esc(v ?? '–'));
  const bic = (v, birim) => {
    if (typeof v !== 'number') return esc(v ?? '–');
    const n = sayi(v);
    return birim === 'ms' ? `${n} ms` : birim === '%' ? `%${n}` : birim === 'TL' ? `${n} TL` : birim === ':1' ? `${n}:1` : birim ? `${n} ${esc(birim)}` : n;
  };
  const ALANLAR = { havacilik: 'Havacılık', yazilim: 'Yazılım', lab: 'Laboratuvar' };
  const SIRA = O.tam;
  const kisada = new Set(O.kisa);
  const tanim = (sid) => O.sahneler[sid].tanim;

  // Terimlerin metindeki kısa adı: "PNR (Passenger Name Record)" → "PNR"
  const kisaAd = (t) => t.ad.replace(/\s*\(.*\)\s*$/, '').split(' / ')[0];
  const terimSpan = (id) => `<button type="button" class="terim" data-terim="${id}">${esc(kisaAd(I.sozluk[id]))}</button>`;

  // Metinde sahnenin terimlerinin ilk geçtiği yeri tıklanabilir yapar.
  function bagla(metin, terimler, kullanilan) {
    let h = esc(metin);
    const yer = [];
    for (const id of terimler) {
      if (kullanilan.has(id)) continue;
      const ad = esc(kisaAd(I.sozluk[id]));
      const kucuk = h.toLocaleLowerCase('tr');
      const i = kucuk.length === h.length ? kucuk.indexOf(ad.toLocaleLowerCase('tr')) : h.indexOf(ad);
      if (i < 0 || ad.length < 3) continue;
      kullanilan.add(id);
      yer.push(`<button type="button" class="terim" data-terim="${id}">${h.slice(i, i + ad.length)}</button>`);
      h = h.slice(0, i) + `\u0000${yer.length - 1}\u0000` + h.slice(i + ad.length);
    }
    return h.replace(/\u0000(\d+)\u0000/g, (_, n) => yer[n]);
  }

  // ---------- Slayt üreticileri ----------
  const slaytlar = [];
  const ekle = (id, sahne, baslik, ciz, sonra) => slaytlar.push({ id, sahne, baslik, ciz, sonra });

  ekle('kapak', null, 'Kapak', () => `
    <section class="slayt kapak">
      <p class="ust-etiket">Canlı mühendislik laboratuvarı</p>
      <h1>${esc(I.baslik)}</h1>
      <p class="alt-baslik">${esc(I.altBaslik)}</p>
      <div class="kapak-ucak" aria-hidden="true">✈</div>
      <p class="kapak-ipucu">Gezinmek için <kbd>→</kbd> <kbd>←</kbd>, içindekiler için <kbd>T</kbd>, sözlük için <kbd>S</kbd>.</p>
      <p class="uyari">Sahne sonuçları simülasyondur. Her sahnenin “Gerçek dünyada” bölümündeki veriler kaynaklıdır (2024–2025); sahnedeki arıza oranları salonda görünsün diye büyütülmüştür.</p>
    </section>`);

  // Sunum notlarının ilk maddesi: girizgâhta anlatılan dört ayaklı denge.
  ekle('denge', null, 'Girizgâh: dengenin dört ayağı', () => `
    <section class="slayt">
      <p class="ust-etiket">Girizgâh · QR okutulurken</p>
      <h2>Dengenin dört ayağı</h2>
      <div class="kart is"><p>${esc(I.denge.anaCumle)}</p></div>
      <div class="terim-kartlar denge-ayaklar">
        ${I.denge.ayaklar.map((a, i) => `
          <div class="terim-kart">
            <span class="kart-etiket">${i + 1}. ayak · ${esc(a.sahneler)}</span>
            <h3>${esc(a.ad)}</h3>
            <p>${esc(a.soru)}</p>
            <p class="soluk">${esc(a.ornek)}</p>
          </div>`).join('')}
      </div>
      <div class="iki-kolon">
        <div>
          <h3>Söyleyeceklerim</h3>
          <ul class="notlar">${I.denge.konusma.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
        </div>
        <div>
          <h3>Dikkat</h3>
          <p class="soluk">${esc(I.denge.dikkat)}</p>
          <h3>Kapanışa bağla</h3>
          <p>${esc(I.denge.kapanis)}</p>
        </div>
      </div>
    </section>`);

  ekle('rehber', null, 'Bu rehber nasıl kullanılır', () => `
    <section class="slayt">
      <h2>Bu rehber nasıl kullanılır</h2>
      <div class="iki-kolon">
        <div>
          <p>Her sahne altı slayttan oluşur:</p>
          <ol class="adimlar">
            <li><strong>Sahne</strong>: iş problemi, gündelik benzetme, mühendislik karşılığı</li>
            <li><strong>Anlatım</strong>: arka planda ne oluyor; zincir şeması</li>
            <li><strong>Terimler</strong>: sahnede geçen kavramlar</li>
            <li><strong>Perdede</strong>: her aşamada salon ne görür; ayarlar</li>
            <li><strong>Seçenekler ve ölçüm</strong>: her yaklaşım aynı koşulda; kazanç, maliyet, risk</li>
            <li><strong>Konuşma notları</strong>: ana cümle, vurgular, olası sorular</li>
          </ol>
        </div>
        <div>
          <table class="kisayol">
            <tr><td><kbd>→</kbd> <kbd>Boşluk</kbd> <kbd>PgDn</kbd></td><td>Sonraki slayt</td></tr>
            <tr><td><kbd>←</kbd> <kbd>PgUp</kbd></td><td>Önceki slayt</td></tr>
            <tr><td><kbd>Home</kbd> <kbd>End</kbd></td><td>İlk / son slayt</td></tr>
            <tr><td><kbd>T</kbd></td><td>İçindekiler</td></tr>
            <tr><td><kbd>S</kbd></td><td>Sözlük</td></tr>
            <tr><td><kbd>P</kbd></td><td>Sunum modu (çerçevesiz, büyük yazı)</td></tr>
            <tr><td><kbd>F</kbd></td><td>Tam ekran</td></tr>
          </table>
          <p class="soluk">Altı çizili terimlere dokununca tanımı açılır. Telefonda sağa / sola kaydırarak gezinebilirsiniz. Yazdırınca (Ctrl+P) bütün slaytlar alt alta çıkar.</p>
        </div>
      </div>
    </section>`);

  ekle('harita', null, 'Akış haritası', () => `
    <section class="slayt">
      <h2>Akış haritası</h2>
      <p>Girişle açılır, elle başlatılan oyunla devam eder, sahnelerle ilerler, kapanış mesajıyla biter. <span class="rozet kisa">v6</span> işaretli dört sahne sunumda anlatılır; diğerleri ek sahnelerdir.</p>
      <div class="harita">
        ${SIRA.map((sid) => { const t = tanim(sid); return `
          <a class="harita-kart" href="#${sid}/giris">
            <span class="no">${t.no}</span>
            <span class="ad">${esc(t.baslik)}</span>
            <span class="kisa-ad soluk">${esc(t.kisa)}</span>
            ${kisada.has(sid) ? '<span class="rozet kisa">v6</span>' : ''}
          </a>`; }).join('')}
      </div>
      <div class="iki-kolon kucuk">
        ${I.lab.akislar.map(([a, b]) => `<p><strong>${esc(a)}:</strong> ${esc(b)}</p>`).join('')}
      </div>
    </section>`);

  ekle('lab', null, 'Laboratuvar nasıl işler', () => `
    <section class="slayt">
      <h2>Laboratuvar nasıl işler</h2>
      <p>Her katılımcı telefonunda bir istektir. Sahne aşama aşama ilerler:</p>
      <ol class="asama-serit">${I.lab.asamalar.map(([a, b]) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`).join('')}</ol>
      <h3>İşlem sonucu kategorileri (v2)</h3>
      <div class="kategoriler">${I.lab.kategoriler.map(([a, b], i) => `<div class="kat k${i}"><strong>${esc(a)}</strong><span>${esc(b)}</span></div>`).join('')}</div>
      <p class="soluk kucuk">Bütün yaklaşımlar aynı ${terimSpan('tohum')}, trafik ve hata koşullarıyla simüle edilir: karşılaştırma adildir.</p>
    </section>`);

  ekle('kumanda', null, 'Sunum günü kumandası', () => `
    <section class="slayt">
      <h2>Sunum günü: kumanda</h2>
      <div class="iki-kolon">
        <table class="tablo">
          <thead><tr><th>Kontrol</th><th>Ne yapar</th></tr></thead>
          <tbody>${I.lab.kumanda.map(([a, b]) => `<tr><td><strong>${esc(a)}</strong></td><td>${esc(b)}</td></tr>`).join('')}</tbody>
        </table>
        <div>
          <h3>Değerlendirme sürümleri</h3>
          ${I.lab.surumler.map(([a, b]) => `<p><span class="rozet">${esc(a)}</span> ${esc(b)}</p>`).join('')}
          <h3>Hazır akışlar</h3>
          <ul class="sade">
            <li>Havacılık Dağıtımı · Canlı Laboratuvar v6 (odaklı)</li>
            <li class="soluk">v5 (kısa / 10 sahne): bütün sahneler, kaynaklı verilerle</li>
            <li class="soluk">v4, v3, v2 ve v1 karşılıkları da duruyor (v4: gerçek veri kutusu yok): aynı adlar, sürüm ekiyle</li>
          </ul>
        </div>
      </div>
    </section>`);

  for (const sid of SIRA) {
    const t = tanim(sid);
    const c = I.sahneler[sid];
    const veri = O.sahneler[sid];
    const ust = `<p class="ust-etiket">Sahne ${t.no} · ${esc(t.kisa)}${kisada.has(sid) ? ' <span class="rozet kisa">v6 akışında</span>' : ''}</p>`;

    ekle(`${sid}/giris`, sid, 'Sahne', () => `
      <section class="slayt sahne-giris">
        ${ust}
        <h2 class="buyuk">${esc(t.baslik)}</h2>
        <div class="kart is">
          <span class="kart-etiket">İş problemi</span>
          <p>${esc(t.isProblemi)}</p>
        </div>
        <p class="benzetme">“${esc(c.benzetme)}”</p>
        <div class="kart muh">
          <span class="kart-etiket">Mühendislik karşılığı</span>
          <div class="cipler">${t.muhProblemi.map((m) => `<span class="cip">${esc(m)}</span>`).join('')}</div>
        </div>
      </section>`);

    ekle(`${sid}/anlatim`, sid, 'Anlatım', () => {
      const kullanilan = new Set();
      const zincir = t.hatlar
        ? t.hatlar.map((h) => `<div class="zincir-hat"><span class="hat-ad">${esc(h.ad)}</span>${zincirCiz(h.asamalar.map((a) => a[1]))}</div>`).join('')
        : zincirCiz(t.asamalar.map((a) => a[1]));
      return `
      <section class="slayt">
        ${ust}
        <h2>Arka planda ne oluyor?</h2>
        <div class="zincir-kutu">${zincir}</div>
        <div class="anlatim">${c.anlatim.map((p) => `<p>${bagla(p, c.terimler, kullanilan)}</p>`).join('')}</div>
      </section>`;
    });

    ekle(`${sid}/terimler`, sid, 'Terimler', () => `
      <section class="slayt">
        ${ust}
        <h2>Bu sahnenin terimleri</h2>
        <div class="terim-kartlar">
          ${c.terimler.map((id) => { const x = I.sozluk[id]; return `
            <div class="terim-kart ${x.alan}">
              <span class="alan">${ALANLAR[x.alan]}</span>
              <strong>${esc(x.ad)}</strong>
              <p>${esc(x.tanim)}</p>
            </div>`; }).join('')}
        </div>
      </section>`);

    ekle(`${sid}/perde`, sid, 'Perdede', () => `
      <section class="slayt">
        ${ust}
        <h2>Perdede ve telefonlarda</h2>
        <ol class="faz-liste">
          ${veri.fazlar.map((f) => `<li><span class="faz-ad">${esc(f.ad)}</span><span>${esc(c.ekranda[f.id] ?? '')}</span></li>`).join('')}
        </ol>
        <div class="iki-kolon">
          <div>
            <h3>Karar</h3>
            ${t.soru ? `<p class="soru">“${esc(t.soru)}”</p>` : '<p class="soluk">Bu sahnede karar yok.</p>'}
            ${t.stratejiler?.length ? `<p class="soluk kucuk">${t.kararTuru === 'kisisel' ? 'Kişisel karar: herkes kendi isteği için seçer.' : 'Çoğunluk kararı: bütün sistem için tek seçim.'}</p>` : ''}
          </div>
          <div>
            <h3>Panel ayarları (varsayılan)</h3>
            <table class="tablo sik">
              <tbody>${t.parametreler.map((p) => `<tr><td>${esc(p.ad)}</td><td class="sag">${p.tur === 'secim' ? esc(p.secenekler[p.varsayilan]) : bic(p.varsayilan, p.birim)}</td><td class="soluk kucuk">${p.tur === 'secim' ? Object.values(p.secenekler).map(esc).join(' · ') : `${sayi(p.min)}–${sayi(p.max)}${p.birim ? ' ' + esc(p.birim) : ''}`}</td></tr>`).join('')}
              ${t.servisler.map((s) => `<tr><td>${esc(s.ad)} gecikmesi</td><td class="sag">${bic(s.gecikme, 'ms')}</td><td class="soluk kucuk">servis</td></tr>`).join('')}</tbody>
            </table>
          </div>
        </div>
      </section>`);

    ekle(`${sid}/olcum`, sid, sid === 'bilet' ? 'Bağımlılıklar ve ölçüm' : sid === 'ndc' ? 'Koşullar ve ölçüm' : 'Seçenekler ve ölçüm', () => olcumCiz(sid, ust), (el) => olcumBagla(sid, el));

    ekle(`${sid}/notlar`, sid, 'Konuşma notları', () => `
      <section class="slayt">
        ${ust}
        <h2>Konuşma notları</h2>
        <blockquote class="ana-mesaj">${esc(t.mesaj)}</blockquote>
        <div class="iki-kolon">
          <div>
            <h3>Vurgular</h3>
            <ul class="notlar">${c.konusma.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
          </div>
          <div>
            <h3>Olası sorular</h3>
            <dl class="sorular">${c.sorular.map(([s, cv]) => `<dt>${esc(s)}</dt><dd>${esc(cv)}</dd>`).join('')}</dl>
            ${t.notlar ? `<h3>Notlar</h3><ul class="notlar soluk">${t.notlar.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
            <p class="uyari kucuk">${esc(c.dikkat)}</p>
          </div>
        </div>
      </section>`);
  }

  ekle('kapanis', null, 'Kapanış', () => `
    <section class="slayt kapak kapanis">
      <p class="ust-etiket">Kapanış</p>
      <blockquote class="kapanis-mesaj">${esc(I.kapanis)}</blockquote>
      <div class="ozet-kartlar">
        ${SIRA.map((sid) => `<a href="#${sid}/notlar" class="ozet-kart"><span class="no">${tanim(sid).no}</span>${esc(tanim(sid).mesaj)}</a>`).join('')}
      </div>
    </section>`);

  ekle('sozluk', null, 'Sözlük', () => `
    <section class="slayt">
      <h2>Sözlük</h2>
      ${Object.entries(ALANLAR).map(([alan, ad]) => `
        <h3>${ad}</h3>
        <dl class="sozluk-tam">${Object.values(I.sozluk).filter((x) => x.alan === alan).sort((a, b) => a.ad.localeCompare(b.ad, 'tr')).map((x) => `<dt>${esc(x.ad)}</dt><dd>${esc(x.tanim)}</dd>`).join('')}</dl>`).join('')}
      <p class="soluk kucuk">Ölçümler ${esc(O.uretildi)} tarihinde laboratuvar motorundan üretildi (tohum ${O.tohum}, varsayılan ayarlar).</p>
    </section>`);

  // ---------- Parçalar ----------
  function zincirCiz(adlar) {
    return `<ol class="zincir">${adlar.map((a) => `<li>${esc(a)}</li>`).join('')}</ol>`;
  }

  const birimTahmin = (ad) => (/\s(ms|sn)\s/.test(ad) ? 'ms' : /%/.test(ad) ? '%' : '');

  function cevapCiz(cv) {
    if (!cv) return '';
    const risk = cv.risk.map((r) => `<li class="${r.iyi === true ? 'iyi' : r.iyi === false ? 'kotu' : ''}">${esc(r.metin)}</li>`).join('');
    return `
      <div class="bes-soru">
        <div><span class="kart-etiket">İş problemi</span><p>${esc(cv.problem)}</p></div>
        <div><span class="kart-etiket">Yaklaşım</span><p>${esc(cv.yaklasim)}</p></div>
        <div class="kazanc"><span class="kart-etiket">Kazanç</span><ul>${cv.kazanc.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="maliyet"><span class="kart-etiket">Maliyet</span><ul>${cv.maliyet.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>
        <div class="risk"><span class="kart-etiket">Riskler</span><ul>${risk}</ul></div>
      </div>`;
  }

  function olcumCiz(sid, ust) {
    const t = tanim(sid);
    const v = O.sahneler[sid].olcum;
    const c = I.sahneler[sid];
    const bas = `${ust}<h2>${sid === 'bilet' ? 'Bağımlılıklar ve ölçüm' : sid === 'ndc' ? 'Koşullar ve ölçüm' : 'Seçenekler ve ölçüm'}</h2>`;
    const g = O.sahneler[sid].gercek;
    const dipnot = `${g?.veriler?.length ? `
      <div class="gercek-veri">
        <h3>Gerçek dünyada</h3>
        <ul>${g.veriler.map((v) => `<li>${esc(v.metin)} <a href="${esc(v.url)}" target="_blank" rel="noopener">${esc(v.kaynak)}</a></li>`).join('')}</ul>
        ${g.sahnede ? `<p class="soluk kucuk">Sahnede: ${esc(g.sahnede)}</p>` : ''}
      </div>` : ''}
      <p class="soluk kucuk dipnot">Simülasyon: varsayılan ayarlar, tohum ${O.tohum}. Canlıda salonun sayısı ve panel ayarları sonuçları değiştirir.</p>`;

    if (v.model === 'model') {
      const enCok = Math.max(...v.servisler.map((s) => s.pay));
      return `<section class="slayt">${bas}
        <div class="iki-kolon genis-sol">
          <div>
            <div class="model-cubuklar">
              ${v.servisler.map((s) => `
                <div class="model-satir ${s.odemeSonrasi ? 'sonra' : ''}">
                  <span class="ad">${esc(s.ad)}</span>
                  <span class="cubuk"><i style="width:${(s.pay / enCok) * 100}%"></i></span>
                  <span class="deger">${bic(s.ort, 'ms')} · %${s.pay}</span>
                </div>`).join('')}
            </div>
            <p class="soluk kucuk">Turuncu: ödemeden sonraki halkalar. Para alınmış satışları taşırlar.</p>
            ${v.bozulanlar?.length ? `
            <h3>Hangi halka bozulursa? (salonun tahmini)</h3>
            <table class="tablo">
              <thead><tr><th>Bozulan</th><th class="sag">Tamamlanan</th><th class="sag">Yarıda kalan</th><th class="sag">Para çekildi, bilet yok</th></tr></thead>
              <tbody>${v.bozulanlar.map((b) => `<tr><td>${esc(b.ad)}</td><td class="sag">${sayi(b.bozuk.tamam)} / ${sayi(b.toplam)}</td><td class="sag">${sayi(b.bozuk.basarisiz)}</td><td class="sag">${b.bozuk.tutarsiz ? `<b>${sayi(b.bozuk.tutarsiz)}</b>` : '0'}</td></tr>`).join('')}</tbody>
            </table>
            <p class="soluk kucuk">Hepsinde arıza aynı: servis yavaş ve %25 hatalı. Fark, halkanın zincirdeki yerinden geliyor.</p>` : ''}
            <div class="mini-olcum">
              <div><b>${sayi(v.olcum.toplam)}</b><span>istek</span></div>
              <div><b>${bic(v.olcum.ortSure, 'ms')}</b><span>ortalama</span></div>
              <div><b>${bic(v.olcum.p95, 'ms')}</b><span>P95</span></div>
              <div><b>${sayi(v.olcum.cagri)}</b><span>çağrı / satış</span></div>
            </div>
          </div>
          <div>${cevapCiz(v.cevap)}</div>
        </div>${dipnot}</section>`;
    }

    if (v.model === 'yanyana') {
      return `<section class="slayt">${bas}
        <div class="sekmeler" role="tablist">${v.kosullar.map((k, i) => `<button type="button" role="tab" class="sekme${i ? '' : ' secili'}" data-kosul="${i}">${esc(k.ad)}</button>`).join('')}</div>
        <div id="kosulIcerik"></div>
        ${dipnot}</section>`;
    }

    // strateji
    const kat = O.kategoriler;
    return `<section class="slayt">${bas}
      <p class="kucuk soluk">${esc(v.kosul)} Bir satıra dokunun: açıklaması ve kazanç / maliyet / risk tablosu açılır.</p>
      <div class="tablo-sarma">
      <table class="tablo strateji">
        <thead>
          <tr><th>Yaklaşım</th>${v.kriterler.map((k) => `<th class="kriter">${esc(k)}</th>`).join('')}<th class="ayrac"></th>${kat.map(([id, ad]) => `<th class="kat-bas k-${id}" title="${esc(ad)}">${esc(ad.split(' /')[0])}</th>`).join('')}</tr>
        </thead>
        <tbody>
          ${v.kolonlar.map((k, i) => `
            <tr class="${i === v.secili ? 'secili' : ''} ${k.tumu ? 'gecti' : 'kaldi'}" data-kol="${i}" tabindex="0">
              <td class="yaklasim">${k.tur === 'baslangic' ? '<span class="rozet gri">Başlangıç</span> ' : ''}${k.tur === 'onerilen' || k.onerilen ? '<span class="rozet altin">Önerilen</span> ' : ''}${esc(k.ad)}</td>
              ${k.kriterler.map((x, j) => `<td class="kriter ${x.gecti ? 'evet' : 'hayir'}">${x.gecti ? '✓' : '✗'} <small>${bic(x.deger, birimTahmin(v.kriterler[j]))}</small></td>`).join('')}
              <td class="ayrac"></td>
              ${kat.map(([id]) => `<td class="sag k-${id}">${k.sayim2[id] || '<span class="soluk">0</span>'}</td>`).join('')}
            </tr>`).join('')}
        </tbody>
      </table>
      </div>
      <div class="iki-kolon genis-sag secim-detay">
        <div id="secenekAciklama"></div>
        <div id="secenekCevap"></div>
      </div>
      <details class="tum-gostergeler"><summary>Bütün göstergeler</summary>${tumGostergeler(v)}</details>
      ${dipnot}</section>`;
  }

  function tumGostergeler(v) {
    let son = '';
    const satir = v.satirlar.map((s) => {
      const b = s.bolum !== son ? `<tr class="bolum"><td colspan="${v.kolonlar.length + 1}">${esc(s.bolum)}</td></tr>` : '';
      son = s.bolum;
      return `${b}<tr><td>${esc(s.ad)}</td>${v.kolonlar.map((k) => `<td class="sag">${bic(k.degerler[s.id], s.birim)}</td>`).join('')}</tr>`;
    }).join('');
    return `<div class="tablo-sarma"><table class="tablo sik"><thead><tr><th></th>${v.kolonlar.map((k) => `<th>${esc(k.ad)}</th>`).join('')}</tr></thead><tbody>${satir}</tbody></table></div>`;
  }

  function olcumBagla(sid, el) {
    const v = O.sahneler[sid].olcum;
    const c = I.sahneler[sid];
    if (v.model === 'yanyana') {
      const goster = (i) => {
        const k = v.kosullar[i];
        el.querySelectorAll('.sekme').forEach((b) => b.classList.toggle('secili', Number(b.dataset.kosul) === i));
        const s = c.secenekler[k.id];
        const hucre = (h) => `<td class="sag">${h.satis}</td><td class="sag ${h.teknik ? 'kotu' : ''}">${h.teknik}</td><td class="sag ${h.ret ? 'uyar' : ''}">${h.ret}</td><td class="sag">${h.mesaj}</td><td class="sag">${bic(h.sure, 'ms')}</td>`;
        $('#kosulIcerik', el).innerHTML = `
          <div class="tablo-sarma"><table class="tablo yanyana">
            <thead>
              <tr><th rowspan="2">Koşu</th><th colspan="5" class="hat edi">EDIFACT</th><th colspan="5" class="hat ndc">NDC</th></tr>
              <tr>${'<th>Satış</th><th>Teknik hata</th><th>İş kuralı reddi</th><th>Mesaj</th><th>Ort. süre</th>'.repeat(2)}</tr>
            </thead>
            <tbody>${k.kosular.map((x) => `<tr><td>${esc(x.ad)}<br><small class="soluk">${esc(x.kosul)}</small></td>${hucre(x.edi)}${hucre(x.ndc)}</tr>`).join('')}</tbody>
          </table></div>
          <div class="iki-kolon genis-sag secim-detay">
            <div class="kart"><span class="kart-etiket">Koşul</span><p><strong>${esc(s?.ne)}</strong></p><p>${esc(s?.neden)}</p></div>
            <div>${cevapCiz(k.cevap)}</div>
          </div>`;
      };
      el.querySelectorAll('.sekme').forEach((b) => b.addEventListener('click', () => goster(Number(b.dataset.kosul))));
      goster(0);
      return;
    }
    if (v.model !== 'strateji') return;
    const sec = (i) => {
      const k = v.kolonlar[i];
      el.querySelectorAll('tr[data-kol]').forEach((tr) => tr.classList.toggle('secili', Number(tr.dataset.kol) === i));
      const s = c.secenekler[k.id];
      $('#secenekAciklama', el).innerHTML = `
        <div class="kart ${k.tumu ? 'gecti' : 'kaldi'}">
          <span class="kart-etiket">${k.tumu ? '✓ Bütün kriterleri karşılıyor' : '✗ Kriterlerin hepsini karşılamıyor'}</span>
          <h3>${esc(k.ad)}</h3>
          ${s ? `<p><strong>Ne yapar:</strong> ${esc(s.ne)}</p><p><strong>Neden böyle sonuçlanır:</strong> ${esc(s.neden)}</p>` : ''}
        </div>`;
      $('#secenekCevap', el).innerHTML = i === 0 ? '<p class="soluk">Başlangıç durumu: diğer yaklaşımlar buna göre ölçülür. Başka bir satır seçin.</p>' + cevapCiz({ ...k.cevap, kazanc: ['–'], maliyet: ['–'], risk: [] }) : cevapCiz(k.cevap);
    };
    el.querySelectorAll('tr[data-kol]').forEach((tr) => {
      tr.addEventListener('click', () => sec(Number(tr.dataset.kol)));
      tr.addEventListener('keydown', (e) => { if (e.key === 'Enter') sec(Number(tr.dataset.kol)); });
    });
    sec(v.secili);
  }

  // ---------- Gezinme ----------
  const sahneEl = $('#sahne');
  let simdiki = 0;

  function goster(i, odak = false) {
    simdiki = Math.max(0, Math.min(slaytlar.length - 1, i));
    const s = slaytlar[simdiki];
    sahneEl.innerHTML = s.ciz();
    s.sonra?.(sahneEl);
    sahneEl.scrollTop = 0;
    window.scrollTo(0, 0);
    const t = s.sahne ? tanim(s.sahne) : null;
    $('#ustSahne').textContent = t ? `${t.no}. ${t.baslik}` : s.baslik;
    $('#ustSlayt').textContent = t ? ` · ${s.baslik}` : '';
    $('#sayac').textContent = `${simdiki + 1} / ${slaytlar.length}`;
    $('#ilerlemeCubuk').style.width = `${((simdiki + 1) / slaytlar.length) * 100}%`;
    $('#geri').disabled = simdiki === 0;
    $('#ileri').disabled = simdiki === slaytlar.length - 1;
    document.querySelectorAll('#icindekilerListe a').forEach((a) => a.classList.toggle('aktif', a.getAttribute('href') === '#' + s.id));
    document.title = `${t ? t.kisa + ' · ' + s.baslik : s.baslik} · Havacılık Dağıtımı rehberi`;
    if (location.hash.slice(1) !== s.id) history.replaceState(null, '', '#' + s.id);
    if (odak) sahneEl.focus({ preventScroll: true });
    terimKapat();
  }

  const hashtenGit = () => {
    cekmece(null);
    const id = decodeURIComponent(location.hash.slice(1));
    const i = slaytlar.findIndex((s) => s.id === id);
    if (i >= 0 && i !== simdiki) goster(i);
    else if (i < 0 && SIRA.includes(id)) goster(slaytlar.findIndex((s) => s.id === id + '/giris'));
  };

  // İçindekiler
  (() => {
    const ol = $('#icindekilerListe');
    let html = '';
    for (const s of slaytlar.filter((x) => !x.sahne)) {
      if (s.id === 'kapanis') {
        for (const sid of SIRA) {
          const t = tanim(sid);
          html += `<li class="grup"><a href="#${sid}/giris"><span class="no">${t.no}</span>${esc(t.baslik)}${kisada.has(sid) ? ' <span class="rozet kisa">v6</span>' : ''}</a><ol>${slaytlar.filter((x) => x.sahne === sid).map((x) => `<li><a href="#${x.id}">${esc(x.baslik)}</a></li>`).join('')}</ol></li>`;
        }
      }
      html += `<li><a href="#${s.id}">${esc(s.baslik)}</a></li>`;
    }
    ol.innerHTML = html;
  })();

  // Sözlük çekmecesi
  (() => {
    let alan = '';
    const filtre = $('#sozlukFiltre');
    filtre.innerHTML = `<button type="button" class="secili" data-alan="">Hepsi</button>` + Object.entries(ALANLAR).map(([a, ad]) => `<button type="button" data-alan="${a}">${ad}</button>`).join('');
    const ciz = () => {
      const q = $('#sozlukAra').value.trim().toLocaleLowerCase('tr');
      $('#sozlukListe').innerHTML = Object.entries(I.sozluk)
        .filter(([, x]) => (!alan || x.alan === alan) && (!q || (x.ad + ' ' + x.tanim).toLocaleLowerCase('tr').includes(q)))
        .sort(([, a], [, b]) => a.ad.localeCompare(b.ad, 'tr'))
        .map(([id, x]) => {
          const sahneler = SIRA.filter((sid) => I.sahneler[sid].terimler.includes(id));
          return `<dt>${esc(x.ad)} <span class="alan-rozet ${x.alan}">${ALANLAR[x.alan]}</span></dt><dd>${esc(x.tanim)}${sahneler.length ? `<span class="gecen">${sahneler.map((sid) => `<a href="#${sid}/terimler">${tanim(sid).no}. ${esc(tanim(sid).kisa)}</a>`).join('')}</span>` : ''}</dd>`;
        }).join('') || '<p class="soluk">Sonuç yok.</p>';
    };
    filtre.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      alan = b.dataset.alan;
      filtre.querySelectorAll('button').forEach((x) => x.classList.toggle('secili', x === b));
      ciz();
    });
    $('#sozlukAra').addEventListener('input', ciz);
    ciz();
  })();

  const cekmeceler = ['#icindekiler', '#sozluk'];
  function cekmece(sec, ac) {
    for (const c of cekmeceler) {
      const el = $(c);
      el.hidden = c === sec ? !(ac ?? el.hidden) : true;
    }
    if (sec === '#sozluk' && !$('#sozluk').hidden) $('#sozlukAra').focus();
    if (sec === '#icindekiler' && !$('#icindekiler').hidden) $('#icindekilerListe a.aktif')?.scrollIntoView({ block: 'center' });
  }
  $('#icindekilerAc').addEventListener('click', () => cekmece('#icindekiler'));
  $('#sozlukAc').addEventListener('click', () => cekmece('#sozluk'));
  document.querySelectorAll('[data-kapat]').forEach((b) => b.addEventListener('click', () => cekmece(null)));
  $('#icindekiler').addEventListener('click', (e) => { if (e.target.closest('a')) cekmece(null); });
  $('#sozluk').addEventListener('click', (e) => { if (e.target.closest('a')) cekmece(null); });

  // Terim kutusu
  const kutu = $('#terimKutu');
  function terimKapat() { kutu.hidden = true; }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.terim');
    if (!b) { if (!e.target.closest('#terimKutu')) terimKapat(); return; }
    const x = I.sozluk[b.dataset.terim];
    kutu.innerHTML = `<strong>${esc(x.ad)}</strong><p>${esc(x.tanim)}</p>`;
    kutu.hidden = false;
    const r = b.getBoundingClientRect();
    const g = Math.min(360, window.innerWidth - 24);
    kutu.style.width = g + 'px';
    kutu.style.left = Math.max(12, Math.min(r.left, window.innerWidth - g - 12)) + 'px';
    const alt = r.bottom + 8;
    kutu.style.top = (alt + kutu.offsetHeight > window.innerHeight ? r.top - kutu.offsetHeight - 8 : alt) + 'px';
  });

  // Sunum modu ve tam ekran
  const sunum = () => document.body.classList.toggle('sunum');
  const tamEkran = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  $('#sunumAc').addEventListener('click', sunum);

  $('#ileri').addEventListener('click', () => goster(simdiki + 1));
  $('#geri').addEventListener('click', () => goster(simdiki - 1));
  window.addEventListener('hashchange', hashtenGit);

  document.addEventListener('keydown', (e) => {
    if (e.target.closest('input, textarea, select') || e.ctrlKey || e.metaKey || e.altKey) {
      if (e.key === 'Escape') { e.target.blur?.(); cekmece(null); }
      return;
    }
    const k = e.key;
    if (['ArrowRight', 'PageDown', ' '].includes(k)) { e.preventDefault(); goster(simdiki + 1); }
    else if (['ArrowLeft', 'PageUp'].includes(k)) { e.preventDefault(); goster(simdiki - 1); }
    else if (k === 'Home') { e.preventDefault(); goster(0); }
    else if (k === 'End') { e.preventDefault(); goster(slaytlar.length - 1); }
    else if (k === 't' || k === 'T') cekmece('#icindekiler');
    else if (k === 's' || k === 'S') { e.preventDefault(); cekmece('#sozluk'); }
    else if (k === 'p' || k === 'P') sunum();
    else if (k === 'f' || k === 'F') tamEkran();
    else if (k === 'Escape') { cekmece(null); terimKapat(); if (document.body.classList.contains('sunum')) sunum(); }
  });

  // Kaydırma (telefon)
  let dokunus = null;
  sahneEl.addEventListener('touchstart', (e) => { const t = e.touches[0]; dokunus = [t.clientX, t.clientY]; }, { passive: true });
  sahneEl.addEventListener('touchend', (e) => {
    if (!dokunus) return;
    const t = e.changedTouches[0];
    const [dx, dy] = [t.clientX - dokunus[0], t.clientY - dokunus[1]];
    dokunus = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest('.tablo-sarma')) goster(simdiki + (dx < 0 ? 1 : -1));
  });

  // Yazdırma: bütün slaytlar alt alta
  window.addEventListener('beforeprint', () => {
    sahneEl.innerHTML = slaytlar.map((s) => s.ciz()).join('');
    sahneEl.querySelectorAll('.slayt').forEach((el, i) => slaytlar[i].sonra?.(el));
  });
  window.addEventListener('afterprint', () => goster(simdiki));

  const bas = slaytlar.findIndex((s) => s.id === decodeURIComponent(location.hash.slice(1)));
  goster(bas >= 0 ? bas : 0);
})();
