# NEXUS — Experiência Digital Secreta

Sistema fictício de inteligência digital em HTML5, CSS3 e JavaScript puro. Autenticação, central de comando, gerador de identidade, missões com XP, estatísticas e um arquivo confidencial que só abre depois de 3 missões. O progresso é salvo no `localStorage`.

## Estrutura

```
NEXUS/
├── index.html
├── css/style.css
├── js/
│   ├── app.js        # estado, navegação, telas, sons e efeitos
│   ├── missions.js   # catálogo de missões
│   └── profile.js    # gerador de identidade
└── assets/
    ├── images/
    └── sounds/       # os sons são gerados via Web Audio, sem arquivos
```

## Personalização

No topo de `js/app.js`, edite o objeto `CONFIG`: `nome` (exibido no painel), `codigo` (padrão `SERASFINE`) e `minMissoes`. Novas missões entram em `js/missions.js`.

## Executar no VS Code

1. Abra a pasta `NEXUS` no VS Code.
2. Instale a extensão **Live Server** e clique em **Go Live**, ou simplesmente abra o `index.html` no navegador.

## Publicar gratuitamente na Vercel

1. Envie a pasta para um repositório no GitHub (com o `index.html` na raiz).
2. Na Vercel: **Add New → Project**, importe o repositório, **Framework Preset: Other**, sem Build Command, e clique em **Deploy**.

Para testar do zero, use o botão **REINICIAR** do sistema.
