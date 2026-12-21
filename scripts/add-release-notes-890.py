import json, io, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
path = os.path.join(ROOT, 'release-notes.json')

with io.open(path, encoding='utf-8') as f:
    data = json.load(f)

data['8.9.0'] = {
    "date": "2026-12-21",
    "en": "[added] <strong>Auto-protect</strong>: detects sites that block F12/right-click/copy and enables protection by itself — now visible as a toggle in the popup.\n[added] <strong>Managed sites</strong>: per-domain control — enable or remove protection for any site, plus an Extreme mode for stubborn cases.\n[added] <strong>Detected-sites history</strong>: see how many sites were caught blocking developer tools.\n[changed] Bigger, clearer ON/OFF switch with proper hover, focus and screen-reader labels.\n[changed] Turning protection OFF on a site is now respected — auto mode won't silently re-enable it.\n[privacy] Only anonymous counters leave your device (installs, protections, ratings). No accounts, no browsing data.",
    "pt_BR": "[added] <strong>Auto-protect</strong>: detecta sites que bloqueiam F12/clique direito/cópia e ativa a proteção sozinho — agora visível como um toggle no popup.\n[added] <strong>Sites gerenciados</strong>: controle por domínio — ative ou remova a proteção de qualquer site, com modo Extreme para os casos difíceis.\n[added] <strong>Histórico de sites detectados</strong>: veja quantos sites foram flagrados bloqueando ferramentas de desenvolvedor.\n[changed] Botão ON/OFF maior e mais claro, com hover, foco e nomes acessíveis para leitores de tela.\n[changed] Desligar a proteção num site agora é respeitado — o auto modo não reativa sozinho.\n[privacidade] Só contadores anônimos saem do seu dispositivo (instalações, proteções, avaliações). Sem contas, sem dados de navegação."
}

with io.open(path, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=2)
    f.write('\n')

print('ok', list(data.keys()))
