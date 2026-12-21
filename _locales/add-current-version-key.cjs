// One-off: add wuCurrentVersion label used by the release-notes renderer.
const fs = require('fs');
const path = require('path');

const MSG = {
  en: 'current version',
  pt_BR: 'versão atual',
  es: 'versión actual',
  de: 'aktuelle Version',
  fr: 'version actuelle',
  ar: 'الإصدار الحالي',
  hi: 'वर्तमान संस्करण',
  ja: 'ー',
  ko: '현재 버전',
  ru: 'текущая версия',
  zh: '',
};

for (const [loc, msg] of Object.entries(MSG)) {
  const file = path.join(__dirname, loc, 'messages.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  data.wuCurrentVersion = { message: msg };
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(loc, '->', msg);
}
