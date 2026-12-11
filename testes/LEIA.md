# Testes do Simula VALX

Cada arquivo `.py` abre o site num navegador de verdade (em modo de teste, sem Firebase), usa um recurso
como um mestre ou jogador usaria e imprime o que viu. Se a página der erro de JavaScript, o teste falha.

```sh
sh testes/rodar.sh
```

O comando monta o `index.html`, liga um servidor local, roda todos os testes e mostra `OK` ou `FALHOU`
para cada um. Roda vários ao mesmo tempo (um por núcleo do processador, até 4); `JUNTOS=1 sh testes/rodar.sh`
roda um de cada vez, e `OUT=testes/saida sh testes/um-teste.sh testes/<nome>.py` roda um teste só. A saída de cada teste e as fotos de tela ficam em `testes/saida/` (essa pasta não vai para
o GitHub).

Precisa de Python 3 com `playwright` e `Pillow`, e do Google Chrome em `/usr/bin/google-chrome`.

## Lint

```sh
sh testes/lint.sh
```

Confere o JavaScript com o ESLint (`npm i -g eslint`): variável que não existe, nome repetido, código que
nunca roda, variável criada e não usada. Como o site é todo global, ele olha o `index.html` montado e mostra
cada aviso no arquivo de `src/` de onde veio (`src/js/ficha/npcs.js:375`). As regras ficam em
`testes/lint/eslint.config.mjs`. Hoje sai limpo: mantenha assim.

| Teste | O que confere |
| --- | --- |
| `aviso-versao-nova` | O aviso "Saiu uma versão nova do site" |
| `backup` | Baixar e restaurar fichas e mesa |
| `baixar-todos-personagens` | Meus personagens: Baixar todos e importar de volta substituindo, com a arte |
| `classe-origem-trilha` | Função e origem livres só na criação, especialização escolhida uma vez; aviso do que a troca muda |
| `combate` | Painel de combate sem erros |
| `copiar-cena` | Copiar cena e mapa para outra mesa do mesmo mestre |
| `edicao-ao-mesmo-tempo` | Mestre e jogador mexendo na mesma ficha juntos: nenhum apaga o outro |
| `dar-ficha` | Dar uma ficha a um jogador e tirar; o token acompanha |
| `documentos-no-mapa` | Pôr documento no mapa, ler, arrastar e tirar |
| `documentos-na-mesa` | Papéis no mapa: girados, por cima um do outro, carimbo, caneta, controles só do mestre |
| `documentos-passar` | Jogador passa documento adiante; mestre recolhe |
| `documentos-renomear` | Renomear documento da biblioteca |
| `documentos-tarjas-mural` | Estilos de tarja, áudio, grifos, anotações e mural de pistas |
| `escudo-e-botoes` | Botões do lobby, do escudo, de agentes e documentos |
| `ficha-do-jogador` | Ficha de jogador: dono, pedir de volta |
| `foto-da-ficha` | Pôr e recortar a foto do agente |
| `foto-npc-no-token` | Jogador vê a foto do NPC no token |
| `layout-no-celular` | Nenhum painel cortado ou vazando no celular; a barra de cima do mapa cabe na tela; botões e abas com altura de dedo |
| `locais-escondidos` | Esconder salas no criador de mapas e revelar na mesa |
| `menus-notas-relatorio` | Menus Opções e Mais, anotações do mestre, Sobrevivente, relatório de erros |
| `meus-personagens` | Personagens fora de mesa: criar, levar e trazer |
| `mover-tokens` | Quem pode mover qual token |
| `mural-no-celular` | Mural de pistas no celular |
| `musicas-livres` | Músicas livres da trilha sonora |
| `npcs` | NPCs: ficha rápida, pastas, duplicar, rolagens |
| `ocultos-para-jogador` | NPCs, criaturas e tokens ocultos não aparecem para o jogador (mapa, Tokens, Combate, registro) |
| `passagens` | Passagens entre cenas (andares) |
| `portas` | Portas que abrem e fecham |
| `portas-trancadas` | Trancar e destrancar portas |
| `rituais-resumo` | Kit: toda habilidade e toda regra têm texto; a Ultimate só sai com a barra cheia e zera a barra |
| `dano-bonus-tipo` | Danos extras da arma, vários tipos (ex.: +2 Energia, +1d6 Sangue), na linha e na rolagem; dado aparece fora de mesa |
| `melhorias-ficha-dados` | Poderes que mudam números, barra pela metade, fotos por estado, graus, deslocamento, visual/som do dado, data no registro, bestiário por elemento e criaturas completadas depois (Aniquilação a Kian, com PV) |
| `arte-criaturas` | Arte das criaturas sem imagem: todo elemento desenha, cada nome dá uma criatura diferente |
| `artes-em-lote` | Artes do bestiário: várias de uma vez pelo nome do arquivo; o backup leva as artes; mesa nova do mestre já começa com elas; o jogador só baixa a arte da criatura que entra em cena |
| `pessoas-no-bestiario` | Pessoas e animais do bestiário entram como NPC; filtro "Pessoas e animais"; elementos misturados nos dois filtros |
| `conteudo-valx` | Documentos do Protocolo, objetos de VALORANT na paleta (os de Ordem fora) e os mapas prontos do VALX |
| `seguranca-xss` | Ataque de XSS: dados com HTML/JS gravados direto no banco (foto, cor, capa, cena, combate, textos) não rodam para o mestre, o jogador nem quem vê o lobby; a CSP bloqueia script injetado |
| `seguranca-mesa` | Senha da mesa: mínimo de 6 letras, errada não entra, 5 s entre tentativas, 30 por hora na mesa, senha não fica no membro |
| `regras-da-ficha` | Travas da ficha (atributos, perícias, técnicas, kit, itens), extras do mestre e subir de NR |
| `jogar-sozinho` | Jogar sozinho, combate rápido: monta a mesa com mapa, aliados bots e inimigos; alcance conferido no mapa; bots andam sem atravessar parede, atacam e passam a vez; resistências no dano; vitória e outro combate; bots fora de Meus personagens (e o que sobrou de versões antigas sai sozinho); "Tirar da lista" em Meus personagens |
| `missao-sozinho` | Jogar sozinho, missão: dossiê, cartão do mestre, testes com ajuda do aliado, pista vira documento, falha custa, confronto com a criatura da pista, fim e nova missão; com IA (Gemini falso): texto da IA, Flash-Lite, ação escrita vira teste, limite do dia volta para o texto padrão |
| `privacidade-legal` | Aviso de cookies na primeira visita, YouTube só com cookies aceitos, as cinco páginas legais, rodapé com o responsável, consentimento obrigatório para criar mesa, links legais dentro da mesa sem sair dela, Esc e foco de volta nas janelas, Pular para o conteúdo, alt nas imagens, contraste mínimo de 4,5:1 e Meus dados (baixar e apagar) |

As regras do Firestore de verdade têm um teste próprio, no emulador do Firebase: `testes/regras-firestore/`
(veja o LEIA.md de lá).
