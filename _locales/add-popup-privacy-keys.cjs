// Adds popupTelemetryLabel / popupTelemetryNote / popupPrivacyLink to all locales.
const fs = require('fs');
const path = require('path');

const DIR = __dirname;
const STR = {
  en:    ['Anonymous usage stats', 'off by default - event names only', 'Privacy policy'],
  pt_BR: ['Estatísticas anônimas de uso', 'desligadas por padrão - só nomes de eventos', 'Política de privacidade'],
  es:    ['Estadísticas de uso anónimas', 'desactivadas por defecto - solo nombres de eventos', 'Política de privacidad'],
  de:    ['Anonyme Nutzungsstatistiken', 'standardmäßig aus - nur Ereignisnamen', 'Datenschutzerklärung'],
  fr:    ['Statistiques d’usage anonymes', 'désactivées par défaut - noms d’événements seuls', 'Politique de confidentialité'],
  ar:    ['إحصاءات استخدام مجهولة', 'معطلة افتراضيًا - أسماء الأحداث فقط', 'سياسة الخصوصية'],
  hi:    ['गुमनाम उपयोग आंकड़े', 'डिफ़ॉल्ट रूप से बंद - केवल इवेंट नाम', 'गोपनीयता नीति'],
  ja:    ['Anonymous usage stats', 'off by default - event names only', 'Privacy policy'],
  ko:    ['익명 사용 통계', '기본 비활성화 - 이벤트 이름만', '개인정보 처리방침'],
  ru:    ['Anonymous usage stats', 'off by default - event names only', 'Privacy policy'],
  zh:    ['Anonymous usage stats', 'off by default - event names only', 'Privacy policy']
};

for (const [locale, vals] of Object.entries(STR)) {
  const file = path.join(DIR, locale, 'messages.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    out[k] = v;
    if (k === 'popupWhatsNew') {
      out.popupTelemetryLabel = { message: vals[0] };
      out.popupTelemetryNote = { message: vals[1] };
      out.popupPrivacyLink = { message: vals[2] };
    }
  }
  fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
  console.log(locale, 'ok');
}
