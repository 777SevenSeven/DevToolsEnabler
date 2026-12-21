// Shortens popupTelemetryLabel (discreet row) + adds popupTelemetryDismiss.
const fs = require('fs');
const path = require('path');
const DIR = __dirname;

const LABEL = {
  en: 'Usage stats', pt_BR: 'Estatísticas', es: 'Estadísticas', de: 'Statistiken',
  fr: 'Statistiques', ar: 'إحصاءات', hi: 'आंकड़े', ja: 'Usage stats',
  ko: '통계', ru: 'Usage stats', zh: 'Usage stats'
};
const DISMISS = {
  en: 'Dismiss', pt_BR: 'Dispensar', es: 'Descartar', de: 'Ausblenden',
  fr: 'Masquer', ar: 'إخفاء', hi: 'छिपाएं', ja: 'Dismiss',
  ko: '숨기기', ru: 'Dismiss', zh: 'Dismiss'
};

for (const loc of Object.keys(LABEL)) {
  const file = path.join(DIR, loc, 'messages.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (data.popupTelemetryLabel) data.popupTelemetryLabel.message = LABEL[loc];
  const out = {};
  for (const [k, v] of Object.entries(data)) {
    out[k] = v;
    if (k === 'popupTelemetryNote') out.popupTelemetryDismiss = { message: DISMISS[loc] };
  }
  fs.writeFileSync(file, JSON.stringify(out, null, 2) + '\n');
  console.log(loc, 'ok');
}
