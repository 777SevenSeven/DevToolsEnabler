// One-off: reword what's-new keys (no "product", dev-facing rating widget)
// and drop keys whose UI was removed (nav pills, Softonic press link, geo titles).
const fs = require('fs');
const path = require('path');

const LOCALES = ['ar', 'de', 'en', 'es', 'fr', 'hi', 'ja', 'ko', 'pt_BR', 'ru', 'zh'];

const T = {
  en:    { wuKicker: 'UPDATE', wuReachTitle: "We're reaching further",
           wuRateText: 'Tap a star — your rating goes straight to the developer and shapes the next update.',
           wuRateThanks: 'Thanks! Rating recorded.',
           wuRateStore: 'Prefer the store page? Review there →' },
  pt_BR: { wuKicker: 'ATUALIZAÇÃO', wuReachTitle: 'Estamos chegando mais longe',
           wuRateText: 'Toque numa estrela — sua avaliação vai direto pro desenvolvedor e molda a próxima versão.',
           wuRateThanks: 'Obrigado! Avaliação registrada.',
           wuRateStore: 'Prefere a página da loja? Avalie por lá →' },
  es:    { wuKicker: 'ACTUALIZACIÓN', wuReachTitle: 'Llegamos más lejos',
           wuRateText: 'Toca una estrella — tu valoración va directa al desarrollador y marca la próxima actualización.',
           wuRateThanks: '¡Gracias! Valoración registrada.',
           wuRateStore: '¿Prefieres la página de la tienda? Opina allí →' },
  de:    { wuKicker: 'UPDATE', wuReachTitle: 'Wir erreichen mehr Menschen',
           wuRateText: 'Tippe auf einen Stern — deine Bewertung geht direkt an den Entwickler und prägt das nächste Update.',
           wuRateThanks: 'Danke! Bewertung gespeichert.',
           wuRateStore: 'Lieber die Store-Seite? Dort bewerten →' },
  fr:    { wuKicker: 'MISE À JOUR', wuReachTitle: 'Nous touchons plus de monde',
           wuRateText: 'Touchez une étoile — votre note va directement au développeur et façonne la prochaine mise à jour.',
           wuRateThanks: 'Merci ! Note enregistrée.',
           wuRateStore: 'Vous préférez la page du store ? Donnez votre avis →' },
  ar:    { wuKicker: 'تحديث', wuReachTitle: 'نصل إلى جمهور أوسع',
           wuRateText: 'اضغط على نجمة — تقييمك يصل مباشرة إلى المطوّر ويشكّل التحديث القادم.',
           wuRateThanks: 'شكرًا! تم تسجيل التقييم.',
           wuRateStore: 'تريد التقييم على صفحة المتجر بدلاً من ذلك' },
  hi:    { wuKicker: 'अपडेट', wuReachTitle: 'हम अधिक लोगों तक पहुँच रहे हैं',
           wuRateText: 'एक स्टार पर टैप करें — आपकी रेटिंग सीधे डेवलपर तक जाती है और अगले अपडेट को आकार देती है।',
           wuRateThanks: 'धन्यवाद! रेटिंग दर्ज हो गई।',
           wuRateStore: 'स्टोर पेज पर रिव्यू करें →' },
  // ja / ko / ru / zh — English fallback pending native review (same policy
  // as previous locale batches in this branch)
  ja:    { wuKicker: 'UPDATE', wuReachTitle: "We're reaching further",
           wuRateText: 'Tap a star — your rating goes straight to the developer and shapes the next update.',
           wuRateThanks: 'Thanks! Rating recorded.',
           wuRateStore: 'Prefer the store page? Review there →' },
  ko:    { wuKicker: '업데이트', wuReachTitle: '더 많은 사용자에게 다가가고 있습니다',
           wuRateText: '별을 탭하세요 — 평가가 개발자에게 바로 전달되어 다음 업데이트에 반영됩니다.',
           wuRateThanks: '감사합니다! 평가가 기록되었습니다.',
           wuRateStore: '스토어 페이지에서 평가하시겠어요? →' },
  ru:    { wuKicker: 'UPDATE', wuReachTitle: "We're reaching further",
           wuRateText: 'Tap a star — your rating goes straight to the developer and shapes the next update.',
           wuRateThanks: 'Thanks! Rating recorded.',
           wuRateStore: 'Prefer the store page? Review there →' },
  zh:    { wuKicker: 'UPDATE', wuReachTitle: "We're reaching further",
           wuRateText: 'Tap a star — your rating goes straight to the developer and shapes the next update.',
           wuRateThanks: 'Thanks! Rating recorded.',
           wuRateStore: 'Prefer the store page? Review there →' },
};

const REMOVE = ['navConnect', 'navFeedback', 'softonicPress', 'wuCountriesTitle', 'wuPlatformsTitle'];

for (const loc of LOCALES) {
  const file = path.join(__dirname, loc, 'messages.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const k of REMOVE) delete data[k];
  for (const [k, msg] of Object.entries(T[loc])) data[k] = { message: msg };
  // keep wuRateTitle — already correct in all locales ("Used the previous version?")
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(loc, 'ok');
}
