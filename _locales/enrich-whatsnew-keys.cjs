// One-off: changelog group labels (rn*) + markup versions of wuRateText/feedbackText.
// ja/zh keep English fallback (native review pending).
const fs = require('fs');
const path = require('path');

const T = {
  en: {
    rnAdded: 'Added', rnFixed: 'Fixed', rnChanged: 'Changed', rnOther: 'Other',
    wuRateText: 'Tap a star — your rating goes <strong>straight to the developer</strong> and shapes the next update.',
    feedbackText: 'Found a bug or have a suggestion? Your feedback helps <strong>improve DevTools Enabler</strong>. If you find a bug or have an idea, let the developer know!',
  },
  pt_BR: {
    rnAdded: 'Adicionado', rnFixed: 'Corrigido', rnChanged: 'Alterado', rnOther: 'Outros',
    wuRateText: 'Toque numa estrela — sua avaliação vai <strong>direto pro desenvolvedor</strong> e molda a próxima versão.',
    feedbackText: 'Encontrou um bug ou tem uma sugestão? Seu feedback ajuda a <strong>melhorar o DevTools Enabler</strong>. Se encontrar um bug ou tiver uma ideia, avise o desenvolvedor!',
  },
  es: {
    rnAdded: 'Añadido', rnFixed: 'Corregido', rnChanged: 'Cambiado', rnOther: 'Otros',
    wuRateText: 'Toca una estrella — tu valoración va <strong>directa al desarrollador</strong> y marca la próxima actualización.',
    feedbackText: '¿Encontraste un error o tienes una sugerencia? Tus comentarios ayudan a <strong>mejorar DevTools Enabler</strong>. Si encuentras un error o tienes una idea, avisa al desarrollador.',
  },
  de: {
    rnAdded: 'Hinzugefügt', rnFixed: 'Behoben', rnChanged: 'Geändert', rnOther: 'Sonstiges',
    wuRateText: 'Tippe auf einen Stern — deine Bewertung geht <strong>direkt an den Entwickler</strong> und prägt das nächste Update.',
    feedbackText: 'Einen Bug gefunden oder einen Vorschlag? Dein Feedback hilft, <strong>DevTools Enabler zu verbessern</strong>. Melde Fehler oder Ideen dem Entwickler.',
  },
  fr: {
    rnAdded: 'Ajouté', rnFixed: 'Corrigé', rnChanged: 'Modifié', rnOther: 'Autre',
    wuRateText: 'Touchez une étoile — votre note va <strong>directement au développeur</strong> et façonne la prochaine mise à jour.',
    feedbackText: 'Un bug ou une suggestion ? Vos retours aident à <strong>améliorer DevTools Enabler</strong>. Signalez bugs et idées au développeur.',
  },
  ar: {
    rnAdded: 'إضافة', rnFixed: 'إصلاح', rnChanged: 'تغيير', rnOther: 'أخرى',
    wuRateText: 'اضغط على نجمة — تقييمك يصل <strong>مباشرة إلى المطوّر</strong> ويشكّل التحديث القادم.',
    feedbackText: 'وجدت خطأً أو لديك اقتراح؟ ملاحظاتك تساعد في <strong>تحسين DevTools Enabler</strong>. أخبر المطوّر بالأخطاء والأفكار.',
  },
  hi: {
    rnAdded: 'जोड़ा गया', rnFixed: 'ठीक किया गया', rnChanged: 'बदला गया', rnOther: 'अन्य',
    wuRateText: 'एक स्टार पर टैप करें — आपकी रेटिंग <strong>सीधे डेवलपर तक</strong> जाती है और अगले अपडेट को आकार देती है।',
    feedbackText: 'कोई बग मिला या सुझाव है? आपकी प्रतिक्रिया <strong>DevTools Enabler को बेहतर</strong> बनाने में मदद करती है। बग या आइडिया डेवलपर को बताएं!',
  },
  ko: {
    rnAdded: '추가됨', rnFixed: '수정됨', rnChanged: '변경됨', rnOther: '기타',
    wuRateText: '별을 탭하세요 — 평가가 <strong>개발자에게 바로</strong> 전달되어 다음 업데이트에 반영됩니다.',
    feedbackText: '버그를 발견했거나 제안이 있나요? 피드백이 <strong>DevTools Enabler 개선</strong>에 도움이 됩니다. 버그나 아이디어를 개발자에게 알려주세요!',
  },
  ru: {
    rnAdded: 'Добавлено', rnFixed: 'Исправлено', rnChanged: 'Изменено', rnOther: 'Прочее',
    wuRateText: 'Нажмите на звезду — ваша оценка попадает <strong>сразу к разработчику</strong> и влияет на следующее обновление.',
    feedbackText: 'Нашли ошибку или есть предложение? Ваш отзыв помогает <strong>улучшить DevTools Enabler</strong>. Сообщайте о багах и идеях разработчику.',
  },
};

for (const loc of ['ja', 'zh']) T[loc] = T.en;

for (const [loc, strings] of Object.entries(T)) {
  const file = path.join(__dirname, loc, 'messages.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const [k, msg] of Object.entries(strings)) data[k] = { message: msg };
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(loc, 'ok');
}
