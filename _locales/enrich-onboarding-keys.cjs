// One-off: enrich first-run body copy with inline markup (<strong>/<kbd>/<em>)
// rendered via data-i18n-html. ja/zh keep English fallback (native review pending).
const fs = require('fs');
const path = require('path');

const KEYS = ['obWelcomeSub', 'obStep1D', 'obStep2D', 'obStep3D', 'obPrivacyNote', 'consentText'];

const T = {
  en: {
    obWelcomeSub: 'Restore the <strong>browser tools</strong> that sites try to block.',
    obStep1D: 'When a site blocks <kbd>F12</kbd>, <strong>right-click</strong>, <strong>copy</strong> or <strong>text selection</strong>, the extension detects it and <strong>restores access</strong> — <em>no setup needed</em>.',
    obStep2D: 'Click the <strong>extension icon</strong> on any tab to see what was blocked and toggle protection for that site.',
    obStep3D: 'DevTools Enabler restores access to the <strong>tools sites block</strong> — it works <em>alongside</em> the DevTools you already know.',
    obPrivacyNote: 'Protection runs <strong>locally</strong> in your browser. <strong>No data leaves your device</strong> — telemetry stays off unless you configure a collector.',
    consentText: 'Allow <strong>anonymous usage stats</strong> — event names and counts only, <strong>never URLs, sites or content</strong> — to help improve the extension. You can <strong>change this anytime</strong>.',
  },
  pt_BR: {
    obWelcomeSub: 'Restaure as <strong>ferramentas do navegador</strong> que os sites tentam bloquear.',
    obStep1D: 'Quando um site bloqueia <kbd>F12</kbd>, <strong>clique direito</strong>, <strong>cópia</strong> ou <strong>seleção de texto</strong>, a extensão detecta e <strong>restaura o acesso</strong> — <em>sem configuração</em>.',
    obStep2D: 'Clique no <strong>ícone da extensão</strong> em qualquer aba para ver o que foi bloqueado e ativar ou desativar a proteção do site.',
    obStep3D: 'O DevTools Enabler restaura o acesso às <strong>ferramentas que os sites bloqueiam</strong> — funciona <em>junto</em> com o DevTools que você já conhece.',
    obPrivacyNote: 'A proteção roda <strong>localmente</strong> no seu navegador. <strong>Nenhum dado sai do seu dispositivo</strong> — a telemetria fica desligada a menos que você configure um coletor.',
    consentText: 'Permitir <strong>estatísticas anônimas de uso</strong> — apenas nomes de eventos e contagens, <strong>nunca URLs, sites ou conteúdo</strong> — para ajudar a melhorar a extensão. Você pode <strong>mudar isso quando quiser</strong>.',
  },
  es: {
    obWelcomeSub: 'Restaura las <strong>herramientas del navegador</strong> que los sitios intentan bloquear.',
    obStep1D: 'Cuando un sitio bloquea <kbd>F12</kbd>, el <strong>clic derecho</strong>, la <strong>copia</strong> o la <strong>selección de texto</strong>, la extensión lo detecta y <strong>restaura el acceso</strong> — <em>sin configuración</em>.',
    obStep2D: 'Haz clic en el <strong>icono de la extensión</strong> en cualquier pestaña para ver qué se bloqueó y activar o desactivar la protección del sitio.',
    obStep3D: 'DevTools Enabler restaura el acceso a las <strong>herramientas que los sitios bloquean</strong> — funciona <em>junto</em> con el DevTools que ya conoces.',
    obPrivacyNote: 'La protección funciona <strong>localmente</strong> en tu navegador. <strong>Ningún dato sale de tu dispositivo</strong> — la telemetría permanece desactivada salvo que configures un recolector.',
    consentText: 'Permitir <strong>estadísticas anónimas de uso</strong> — solo nombres de eventos y recuentos, <strong>nunca URLs, sitios ni contenido</strong> — para ayudar a mejorar la extensión. Puedes <strong>cambiarlo cuando quieras</strong>.',
  },
  de: {
    obWelcomeSub: 'Stelle die <strong>Browser-Werkzeuge</strong> wieder her, die Websites blockieren wollen.',
    obStep1D: 'Wenn eine Website <kbd>F12</kbd>, <strong>Rechtsklick</strong>, <strong>Kopieren</strong> oder <strong>Textauswahl</strong> blockiert, erkennt die Erweiterung es und <strong>stellt den Zugriff wieder her</strong> — <em>ohne Einrichtung</em>.',
    obStep2D: 'Klicke auf das <strong>Erweiterungssymbol</strong> in einem beliebigen Tab, um zu sehen, was blockiert wurde, und den Schutz der Website ein- oder auszuschalten.',
    obStep3D: 'DevTools Enabler stellt den Zugriff auf die <strong>von Websites blockierten Werkzeuge</strong> wieder her — es funktioniert <em>zusammen</em> mit dem DevTools, das du bereits kennst.',
    obPrivacyNote: 'Der Schutz läuft <strong>lokal</strong> in deinem Browser. <strong>Keine Daten verlassen dein Gerät</strong> — Telemetrie bleibt aus, es sei denn, du konfigurierst einen Collector.',
    consentText: '<strong>Anonyme Nutzungsstatistiken</strong> erlauben — nur Ereignisnamen und Zähler, <strong>nie URLs, Websites oder Inhalte</strong> — um die Erweiterung zu verbessern. Du kannst das <strong>jederzeit ändern</strong>.',
  },
  fr: {
    obWelcomeSub: 'Restaurez les <strong>outils du navigateur</strong> que les sites tentent de bloquer.',
    obStep1D: 'Quand un site bloque <kbd>F12</kbd>, le <strong>clic droit</strong>, la <strong>copie</strong> ou la <strong>sélection de texte</strong>, l’extension le détecte et <strong>restaure l’accès</strong> — <em>sans configuration</em>.',
    obStep2D: 'Cliquez sur l’<strong>icône de l’extension</strong> dans un onglet pour voir ce qui a été bloqué et activer ou désactiver la protection du site.',
    obStep3D: 'DevTools Enabler restaure l’accès aux <strong>outils que les sites bloquent</strong> — il fonctionne <em>avec</em> le DevTools que vous connaissez déjà.',
    obPrivacyNote: 'La protection s’exécute <strong>localement</strong> dans votre navigateur. <strong>Aucune donnée ne quitte votre appareil</strong> — la télémétrie reste désactivée sauf si vous configurez un collecteur.',
    consentText: 'Autoriser les <strong>statistiques d’usage anonymes</strong> — uniquement noms d’événements et compteurs, <strong>jamais d’URL, de sites ni de contenu</strong> — pour aider à améliorer l’extension. Vous pouvez <strong>changer cela à tout moment</strong>.',
  },
  ar: {
    obWelcomeSub: 'استعد <strong>أدوات المتصفح</strong> التي تحاول المواقع حظرها.',
    obStep1D: 'عندما يحظر موقع ما <kbd>F12</kbd> أو <strong>النقر بزر الماوس الأيمن</strong> أو <strong>النسخ</strong> أو <strong>تحديد النص</strong>، يكتشف الامتداد ذلك و<strong>يستعيد الوصول</strong> — <em>دون أي إعداد</em>.',
    obStep2D: 'انقر على <strong>أيقونة الامتداد</strong> في أي علامة تبويب لترى ما تم حظره وتفعيل حماية الموقع أو إيقافها.',
    obStep3D: 'يستعيد DevTools Enabler الوصول إلى <strong>الأدوات التي تحظرها المواقع</strong> — يعمل <em>بالتوازي</em> مع أدوات المطور التي تعرفها بالفعل.',
    obPrivacyNote: 'تعمل الحماية <strong>محليًا</strong> في متصفحك. <strong>لا تغادر أي بيانات جهازك</strong> — تبقى القياسات معطلة ما لم تُعدّ جامعًا.',
    consentText: 'السماح بـ<strong>إحصاءات استخدام مجهولة</strong> — أسماء أحداث وعددها فقط، <strong>ولا URLs أو مواقع أو محتوى أبدًا</strong> — للمساعدة في تحسين الامتداد. يمكنك <strong>تغيير ذلك في أي وقت</strong>.',
  },
  hi: {
    obWelcomeSub: 'उन <strong>ब्राउज़र टूल्स</strong> को वापस लाएं जिन्हें साइटें ब्लॉक करने की कोशिश करती हैं।',
    obStep1D: 'जब कोई साइट <kbd>F12</kbd>, <strong>राइट-क्लिक</strong>, <strong>कॉपी</strong> या <strong>टेक्स्ट सिलेक्शन</strong> ब्लॉक करती है, तो एक्सटेंशन इसे पहचानकर <strong>एक्सेस बहाल</strong> करता है — <em>बिना किसी सेटअप के</em>।',
    obStep2D: 'किसी भी टैब में <strong>एक्सटेंशन आइकन</strong> पर क्लिक करें और देखें क्या ब्लॉक हुआ, साथ ही उस साइट की सुरक्षा चालू या बंद करें।',
    obStep3D: 'DevTools Enabler उन <strong>टूल्स तक एक्सेस</strong> बहाल करता है जिन्हें साइटें ब्लॉक करती हैं — यह आपके परिचित DevTools के <em>साथ</em> काम करता है।',
    obPrivacyNote: 'सुरक्षा आपके ब्राउज़र में <strong>लोकली</strong> चलती है। <strong>कोई डेटा आपके डिवाइस से बाहर नहीं जाता</strong> — जब तक आप कलेक्टर कॉन्फ़िगर न करें, टेलीमेट्री बंद रहती है।',
    consentText: '<strong>गुमनाम उपयोग आंकड़े</strong> की अनुमति दें — केवल इवेंट नाम और गिनती, <strong>कभी नहीं URLs, साइटें या कंटेंट</strong> — एक्सटेंशन सुधारने में मदद के लिए। आप इसे <strong>कभी भी बदल सकते हैं</strong>।',
  },
  ko: {
    obWelcomeSub: '사이트가 차단하려는 <strong>브라우저 도구</strong>를 복원하세요.',
    obStep1D: '사이트가 <kbd>F12</kbd>, <strong>우클릭</strong>, <strong>복사</strong> 또는 <strong>텍스트 선택</strong>을 차단하면 확장이 이를 감지하고 <strong>접근을 복원</strong>합니다 — <em>설정 없이</em>.',
    obStep2D: '아무 탭에서나 <strong>확장 아이콘</strong>을 클릭해 차단된 항목을 확인하고 해당 사이트의 보호를 켜거나 끌 수 있습니다.',
    obStep3D: 'DevTools Enabler는 사이트가 차단하는 <strong>도구에 대한 접근</strong>을 복원합니다 — 이미 알고 있는 DevTools와 <em>함께</em> 작동합니다.',
    obPrivacyNote: '보호는 브라우저에서 <strong>로컬로</strong> 실행됩니다. <strong>어떤 데이터도 기기를 떠나지 않습니다</strong> — 수집기를 설정하지 않는 한 텔레메트리는 꺼져 있습니다.',
    consentText: '<strong>익명 사용 통계</strong> 허용 — 이벤트 이름과 횟수만, <strong>URL·사이트·콘텐츠는 절대 아님</strong> — 확장 개선에 도움됩니다. <strong>언제든 변경</strong>할 수 있습니다.',
  },
  ru: {
    obWelcomeSub: 'Восстановите <strong>инструменты браузера</strong>, которые сайты пытаются заблокировать.',
    obStep1D: 'Когда сайт блокирует <kbd>F12</kbd>, <strong>правый клик</strong>, <strong>копирование</strong> или <strong>выделение текста</strong>, расширение распознаёт это и <strong>восстанавливает доступ</strong> — <em>без настройки</em>.',
    obStep2D: 'Нажмите на <strong>иконку расширения</strong> на любой вкладке, чтобы увидеть, что было заблокировано, и включить или выключить защиту сайта.',
    obStep3D: 'DevTools Enabler восстанавливает доступ к <strong>инструментам, которые блокируют сайты</strong> — он работает <em>вместе</em> с DevTools, который вы уже знаете.',
    obPrivacyNote: 'Защита работает <strong>локально</strong> в вашем браузере. <strong>Никакие данные не покидают устройство</strong> — телеметрия выключена, пока вы не настроите сборщик.',
    consentText: 'Разрешить <strong>анонимную статистику использования</strong> — только имена событий и счётчики, <strong>никогда URL, сайты или контент</strong> — чтобы помочь улучшить расширение. Вы можете <strong>изменить это в любой момент</strong>.',
  },
};

// ja / zh → English fallback (native review pending, same as previous batches)
for (const loc of ['ja', 'zh']) T[loc] = T.en;

for (const [loc, strings] of Object.entries(T)) {
  const file = path.join(__dirname, loc, 'messages.json');
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const k of KEYS) data[k] = { message: strings[k] };
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
  console.log(loc, 'ok');
}
