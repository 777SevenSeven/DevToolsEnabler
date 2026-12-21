// Adds consentDoneYes / consentDoneNo feedback messages to all locales.
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const STR = {
  en:    ['Thanks! Anonymous stats are on.', 'No problem — no stats will be collected.'],
  pt_BR: ['Obrigado! Estatísticas anônimas ativadas.', 'Sem problemas — nenhuma estatística será coletada.'],
  es:    ['¡Gracias! Estadísticas anónimas activadas.', 'Sin problema — no se recopilarán estadísticas.'],
  de:    ['Danke! Anonyme Statistiken sind an.', 'Kein Problem — es werden keine Statistiken erhoben.'],
  fr:    ['Merci ! Les statistiques anonymes sont activées.', 'Pas de problème — aucune statistique ne sera collectée.'],
  ar:    ['شكرًا! تم تفعيل الإحصاءات المجهولة.', 'لا مشكلة — لن يتم جمع أي إحصاءات.'],
  hi:    ['धन्यवाद! गुमनाम आंकड़े चालू हैं।', 'कोई बात नहीं — कोई आंकड़ा एकत्र नहीं किया जाएगा।'],
  ja:    ['！。', ' — 。'],
  ko:    ['감사합니다! 익명 통계가 활성화되었습니다.', '괜찮습니다 — 통계가 수집되지 않습니다.'],
  ru:    ['!   .', '  —    .'],
  zh:    ['！。', '——。']
};

for (const [locale, [yes, no]] of Object.entries(STR)) {
  const file = path.join(DIR, locale, 'messages.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const keys = Object.keys(data);
  const idx = keys.indexOf('consentNo');
  const insert = {};
  insert.consentDoneYes = { message: yes };
  insert.consentDoneNo = { message: no };
  const out = {};
  keys.forEach(k => {
    out[k] = data[k];
    if (k === 'consentNo') Object.assign(out, insert);
  });
  fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
  console.log(locale, 'ok');
}
