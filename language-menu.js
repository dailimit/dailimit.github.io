(() => {
  const menu = document.querySelector('.language-menu');
  if (!menu) return;
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
  const closeOutside = event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  };
  document.addEventListener('click', closeOutside);
  document.addEventListener('focusin', closeOutside);
  window.addEventListener('pageshow', () => { menu.open = false; });
})();

;(()=>{
const labels={"en": [["Share link", "Copied"], [["/assets/today-v18.png", "Dailimit Today screen showing $8 left, $12 spent, and the limits for today and tomorrow"], ["/assets/overview-v18.png", "Dailimit Overview showing the days left, remaining budget, and total spent"]]], "fi": [["Jaa linkki", "Kopioitu"], [["/assets/fi-today-v18.png", "Dailimitin Tänään-näkymässä näkyvät jäljellä oleva summa, päivän menot sekä tämän päivän ja huomisen budjetit"], ["/assets/fi-overview-v18.png", "Dailimitin Yhteenveto näyttää jäljellä olevan budjetin, jäljellä olevien päivien määrän ja menot yhteensä"]]], "de": [["Link teilen", "Kopiert"], [["/assets/de-today.png", "Dailimit zeigt den verfügbaren Betrag für heute und das Limit für morgen"], ["/assets/de-overview.png", "Übersicht mit dem verbleibenden Budget und den Tagen bis zum nächsten Gehalt"]]], "ar": [["مشاركة الرابط", "تم النسخ"], [["/assets/ar-today.png", "شاشة Dailimit تعرض المبلغ المتاح اليوم وحدّ الإنفاق غدًا"], ["/assets/ar-overview.png", "ملخّص يعرض الرصيد المتبقي وعدد الأيام حتى موعد الراتب"]]], "cs": [["Sdílet odkaz", "Zkopírováno"], [["/assets/cs-today.png", "Dailimit ukazuje, kolik ještě můžete dnes utratit a jaký bude zítřejší limit"], ["/assets/cs-overview.png", "Souhrn zbývající částky a počtu dní do výplaty"]]], "da": [["Del link", "Kopieret"], [["/assets/da-today.png", "Dailimit viser, hvor meget du har tilbage i dag, og grænsen for i morgen"], ["/assets/da-overview.png", "Oversigt over de penge, der er tilbage, og antal dage til næste løn"]]], "el": [["Κοινοποίηση συνδέσμου", "Αντιγράφηκε"], [["/assets/el-today.png", "Το Dailimit δείχνει το διαθέσιμο ποσό για σήμερα και το αυριανό όριο"], ["/assets/el-overview.png", "Η σύνοψη με το συνολικό υπόλοιπο και τις ημέρες μέχρι να πληρωθείς"]]], "es": [["Compartir enlace", "Copiado"], [["/assets/es-today.png", "Dailimit muestra cuánto te queda hoy y el límite de mañana"], ["/assets/es-overview.png", "Resumen del saldo disponible y los días que faltan para que te paguen"]]], "fr": [["Partager le lien", "Copié"], [["/assets/fr-today.png", "Dailimit affiche le montant disponible aujourd’hui et le plafond de demain"], ["/assets/fr-overview.png", "Aperçu du solde restant et du nombre de jours avant la paie"]]], "he": [["שיתוף קישור", "הועתק"], [["/assets/he-today.png", "מסך Dailimit עם הסכום שנותר להיום ומגבלת ההוצאה למחר"], ["/assets/he-overview.png", "מסך הסיכום עם היתרה הכוללת ומספר הימים עד המשכורת"]]], "hi": [["लिंक साझा करें", "कॉपी हो गया"], [["/assets/hi-today.png", "Dailimit में आज खर्च करने के लिए बची रकम और कल की सीमा"], ["/assets/hi-overview.png", "सारांश में बची हुई रकम और अगली सैलरी तक बचे दिन"]]], "hu": [["Link megosztása", "Másolva"], [["/assets/hu-today.png", "A Dailimit képernyőjén a mára fennmaradó összeg és a holnapi keret látható"], ["/assets/hu-overview.png", "Áttekintés a fennmaradó összegről és a fizetésig hátralévő napokról"]]], "id": [["Bagikan tautan", "Disalin"], [["/assets/id-today.png", "Dailimit menampilkan sisa uang yang bisa dipakai hari ini dan batas pengeluaran besok"], ["/assets/id-overview.png", "Ringkasan sisa anggaran dan jumlah hari sampai gajian"]]], "it": [["Condividi link", "Copiato"], [["/assets/it-today.png", "Dailimit mostra quanto resta per oggi e il limite di domani"], ["/assets/it-overview.png", "Riepilogo del saldo residuo e dei giorni che mancano allo stipendio"]]], "ja": [["リンクを共有", "コピーしました"], [["/assets/ja-today.png", "今日あといくら使えるかと明日の上限額を表示する Dailimit の画面"], ["/assets/ja-overview.png", "予算の残額と給料日までの日数がわかる概要画面"]]], "ko": [["링크 공유", "복사됨"], [["/assets/ko-today.png", "오늘 더 쓸 수 있는 금액과 내일의 한도를 보여 주는 Dailimit 화면"], ["/assets/ko-overview.png", "남은 예산과 월급날까지 남은 일수를 보여 주는 요약 화면"]]], "nb": [["Del lenke", "Kopiert"], [["/assets/nb-today.png", "Dailimit viser hvor mye du har igjen i dag og hvor mye du kan bruke i morgen"], ["/assets/nb-overview.png", "Oversikt over pengene du har igjen og antall dager til neste lønning"]]], "nl": [["Link delen", "Gekopieerd"], [["/assets/nl-today.png", "Dailimit toont wat je vandaag nog kunt uitgeven en de limiet voor morgen"], ["/assets/nl-overview.png", "Overzicht van je resterende budget en het aantal dagen tot je volgende salaris"]]], "pl": [["Udostępnij link", "Skopiowano"], [["/assets/pl-today.png", "Dailimit pokazuje, ile możesz jeszcze dziś wydać i jaki będzie jutrzejszy limit"], ["/assets/pl-overview.png", "Podsumowanie z pozostałą kwotą i liczbą dni do wypłaty"]]], "pt-br": [["Compartilhar link", "Copiado"], [["/assets/pt-br-today.png", "Dailimit com o valor disponível hoje e o limite de amanhã"], ["/assets/pt-br-overview.png", "Resumo com o saldo restante e os dias até o próximo pagamento"]]], "pt-pt": [["Partilhar ligação", "Copiada"], [["/assets/pt-pt-today.png", "Dailimit com o montante disponível hoje e o limite de amanhã"], ["/assets/pt-pt-overview.png", "Resumo do saldo disponível e dos dias que faltam até receber o ordenado"]]], "ro": [["Distribuie linkul", "Copiat"], [["/assets/ro-today.png", "Dailimit arată suma disponibilă azi și limita pentru mâine"], ["/assets/ro-overview.png", "Rezumatul cu suma rămasă și numărul de zile până la salariu"]]], "ru": [["Поделиться ссылкой", "Скопировано"], [["/assets/ru-today.png", "Экран «Сегодня» в Dailimit с доступной суммой и лимитом на завтра"], ["/assets/ru-overview.png", "На экране «Обзор» видны остаток бюджета и число дней до зарплаты"]]], "sv": [["Dela länk", "Kopierad"], [["/assets/sv-today.png", "Dailimit visar hur mycket du har kvar i dag och morgondagens gräns"], ["/assets/sv-overview.png", "Översikt över hur mycket pengar du har kvar och antalet dagar till nästa lön"]]], "th": [["แชร์ลิงก์", "คัดลอกแล้ว"], [["/assets/th-today.png", "หน้าจอ Dailimit แสดงเงินที่ยังใช้ได้วันนี้และวงเงินของวันพรุ่งนี้"], ["/assets/th-overview.png", "หน้าภาพรวมแสดงงบคงเหลือและจำนวนวันจนถึงวันเงินเดือนออก"]]], "tr": [["Bağlantıyı paylaş", "Kopyalandı"], [["/assets/tr-today.png", "Dailimit’te bugün harcanabilecek tutar ve yarının limiti"], ["/assets/tr-overview.png", "Kalan toplam tutarı ve maaş gününe kaç gün kaldığını gösteren özet"]]], "ur": [["لنک شیئر کریں", "کاپی ہو گیا"], [["/assets/ur-today.png", "Dailimit کی اسکرین پر آج کے لیے دستیاب رقم اور کل کے خرچ کی حد"], ["/assets/ur-overview.png", "خلاصے میں باقی رقم اور اگلی تنخواہ تک باقی دن"]]], "vi": [["Chia sẻ liên kết", "Đã sao chép"], [["/assets/vi-today.png", "Dailimit hiển thị số tiền còn có thể chi hôm nay và hạn mức ngày mai"], ["/assets/vi-overview.png", "Màn hình tổng quan hiển thị số tiền còn lại và số ngày đến kỳ lương tới"]]], "zh-hant": [["分享連結", "已複製"], [["/assets/zh-hant-today.png", "Dailimit 顯示今天還能花多少錢及明天的預算上限"], ["/assets/zh-hant-overview.png", "總覽畫面顯示剩餘預算和距離發薪日的天數"]]]};
const app=document.querySelector('.calculator-app'),hero=document.querySelector('.hero-copy');
const host=app||hero;
const info=labels[document.documentElement.lang.toLowerCase()];
if(!info||!host||!host.querySelector('a[href^="https://play.google.com/"]'))return;
const [[share,copied],shots]=info;
const make=(tag,cls,parent)=>{const el=document.createElement(tag);el.className=cls;parent.append(el);return el};
const style=make('style','',document.head);
style.textContent=`
.dl-transfer{display:flex;align-items:center;gap:14px;flex-wrap:wrap;margin-top:1.15rem;min-width:0}
.dl-qr{display:none;max-width:100%;border-radius:8px;overflow:hidden;text-align:center;font-size:.81rem;color:var(--muted)}
.dl-qr img{width:159px;height:159px;border-radius:8px;margin:0 auto 4px}
.dl-share,.dl-preview{font:inherit;background:transparent;color:var(--mint);cursor:pointer;padding:0;border:0}
.dl-share{display:block;min-height:44px;text-decoration:underline;text-underline-offset:.25rem;font-size:.95rem}
.dl-preview img{width:82px;height:auto;border:1px solid var(--line);border-radius:9px}
.dl-preview{cursor:zoom-in}
.dl-transfer button:focus-visible,.dl-modal button:focus-visible{outline:2px solid var(--mint);outline-offset:3px}
.dl-modal{background:#121c17;color:white;border:1px solid #576d61;border-radius:18px;padding:12px;max-width:94vw;max-height:96dvh}
.dl-modal::backdrop{background:#040905dc}
.dl-modal img{height:min(68vh,660px);width:100%;object-fit:contain}
.dl-modal nav{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;gap:8px}
.dl-modal button{font:inherit;background:#253b31;color:white;border:0;border-radius:10px;min-width:44px;min-height:44px;cursor:pointer}
.dl-modal button[aria-pressed=true]{background:var(--mint);color:var(--ink)}
@media(min-width:900px){.dl-qr{display:block}}
`;
const row=make('div','dl-transfer',host);
if(app){
 const dialog=make('dialog','dl-modal',document.body);
 dialog.setAttribute('aria-label','Dailimit');
 const nav=make('nav','',dialog),big=make('img','',dialog);
 const tabs=[];
 function display(i){big.src=shots[i][0];big.alt=shots[i][1];tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))}
 shots.forEach(([src,alt],i)=>{
  const tile=make('button','dl-preview',row);tile.type='button';tile.setAttribute('aria-haspopup','dialog');
  const img=make('img','',tile);img.loading='lazy';img.src=src;img.alt=alt;
  tile.onclick=()=>{display(i);dialog.showModal()};
  const tab=make('button','',nav);tabs.push(tab);tab.textContent=String(i+1);tab.setAttribute('aria-label',alt);tab.onclick=()=>display(i);
 });
 const close=make('button','',nav);close.textContent='×';close.autofocus=true;close.onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
}
const qr=make('div','dl-qr',row);
const code=make('img','',qr);code.loading='lazy';code.src='/play-qr.svg';code.alt='Dailimit · Google Play QR';qr.append('Google Play · Android');
if(app){
 const url=document.querySelector('link[rel=canonical]').href;
 const btn=make('button','dl-share',host);btn.type='button';btn.textContent=share;btn.setAttribute('aria-live','polite');
 btn.onclick=async()=>{try{if(navigator.share){await navigator.share({title:document.title,url});return}
 await navigator.clipboard.writeText(url);btn.textContent='✓ '+copied;setTimeout(()=>btn.textContent=share,2200)
 }catch(e){if(e.name!=='AbortError')window.prompt(share,url)}};
}

})();
