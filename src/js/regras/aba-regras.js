"use strict";
/* Painel Regras: o sistema do Simula VALX inteiro, em abas (o livro de regras do site). */
/* ===================== REGRAS ===================== */
function regrasHTML() {
  const tabs = [
    ["cenario", "Cenário"],
    ["testes", "Testes"],
    ["criacao", "Criação"],
    ["classes", "Funções"],
    ["nex", "NR"],
    ["combate", "Combate"],
    ["rituais", "Habilidades"],
    ["equip", "Equipamento"],
    ["interludio", "Interlúdio"],
    ["condicoes", "Condições"],
    ["ameacas", "Ameaças"],
    ["agentes", "Agentes oficiais"]
  ];
  const t = S.ruleTab;
  const desc = n => (descRegra(n) ? `<div class="muted small">${esc(descRegra(n))}</div>` : "");
  const body = {
    cenario: `<p><b>Simula VALX</b> é um RPG de mesa no universo do Protocolo VALORANT. Os jogadores são <b>agentes</b> do Protocolo: gente com talento, treino e, às vezes, poderes de radianita, que resolve o que nenhum governo consegue.</p>
    <p><b>Duas Terras.</b> Existem duas Terras espelhadas: a <b>Terra Alpha</b> e a <b>Terra Ômega</b>. Quase tudo existe nas duas, inclusive cada agente e cada mapa. A Terra Ômega perdeu a radianita e está em crise, se desfazendo; para sobreviver, tenta roubar a da Terra Alpha pelas fendas entre os mundos.</p>
    <p><b>O lado do agente.</b> Na criação, cada agente escolhe de qual Terra é: ${Object.entries(LADOS)
      .map(([l, t]) => `<b>Terra ${l}</b> (${esc(t.replace(/\.$/, ""))})`)
      .join(" ou ")}. A mesma história pode ser jogada dos dois lados.</p>
    <p><b>Radianita.</b> O mineral que dá poder às armas, aos aparelhos e aos Radiantes. Toda habilidade do kit é ligada a uma <b>vertente</b>: ${ELEMENTOS.map(e => `<span class="tag">${e}</span>`).join(" ")}. Radianita pura é a vertente mais rara e perigosa.</p>
    <p><b>Os números da ficha.</b> <b>PV</b> (vida), <b>PC</b> (pontos de Carga, gastos em habilidades e técnicas), <b>Foco</b> (sangue-frio; cai com pressão, clarões e horrores da fenda) e <b>NR</b> (Nível de Radianita, de 5% a 99%, que mede a experiência e a sincronia do agente com a radianita). <b>RR</b> é a pontuação de rank, que define a patente (de Ferro a Radiante) e o equipamento que o Protocolo libera.</p>`,
    testes: `<p>Role 1d20 por ponto do atributo e fique com o maior; com atributo 0, role 2d20 e fique com o menor. Some o grau de treinamento (treinado +5, veterano +10, expert +15) e outros bônus. Igualar ou superar a DT é sucesso.</p><table class="t"><thead><tr><th>Dificuldade</th><th>DT</th></tr></thead><tbody>${DT_REF.map(([n, v]) => `<tr><td>${n}</td><td>${v}</td></tr>`).join("")}</tbody></table>`,
    criacao: `<p>Atributos começam em 1, com 4 pontos para distribuir (máximo 3 na criação); reduzir um atributo para 0 dá 1 ponto extra. Escolha o lado (Terra Alpha ou Ômega), a origem (2 perícias treinadas e um poder) e a função (perícias, proficiências, mecânica própria e o kit de habilidades com a Ultimate). Começa com Faca Tática e Classic. Cada ponto de Intelecto dá uma perícia treinada a mais.</p><table class="t"><thead><tr><th>Origem</th><th>Perícias</th><th>Poder</th></tr></thead><tbody>${Object.entries(
      ORIGENS
    )
      .map(
        ([n, [p, po]]) =>
          `<tr><td>${n}</td><td>${p.join(" e ") || "à escolha do mestre"}</td><td><b>${po}</b>${desc(po)}</td></tr>`
      )
      .join("")}</tbody></table>`,
    classes: `<div class="scroll-x"><table class="t"><thead><tr><th>Função</th><th>PV</th><th>PC</th><th>Foco</th><th>Perícias</th><th>Proficiências</th></tr></thead><tbody>${Object.entries(
      CLASSES
    )
      .map(
        ([n, c]) =>
          `<tr><td>${n}</td><td>${c.pv}+VIG (+${c.pvN}+VIG)</td><td>${c.pe}+PRE (+${c.peN}+PRE)</td><td>${c.san} (+${c.sanN})</td><td>${c.fixasTxt ? c.fixasTxt + " + " : ""}${c.livres} + INT</td><td>${c.prof.join(", ")}</td></tr>`
      )
      .join("")}</tbody></table></div><p class="muted small">Entre parênteses: ganho a cada novo NR.</p>
      ${Object.entries(CLASSES)
        .map(
          ([
            n,
            c
          ]) => `<details class="more"><summary><b>${n}</b> · ${esc(c.mecNome)}</summary><div class="stack" style="margin-top:6px">
        <p class="small" style="margin:0">${esc(descRegra(c.poder))}</p>
        <div class="sub">Especializações (NR 10%, 40%, 65% e 99%)</div>
        ${Object.entries(c.trilhas)
          .map(
            ([t, hs]) =>
              `<div><b>${t}</b><ul class="small" style="margin:4px 0">${hs.map(h => `<li><b>${h}:</b> ${esc(descRegra(h))}</li>`).join("")}</ul></div>`
          )
          .join("")}
        <div class="sub">Técnicas</div>
        <ul class="small" style="margin:0">${c.poderes.map(p => `<li><b>${p}:</b> ${esc(descRegra(p))}</li>`).join("")}</ul></div></details>`
        )
        .join("")}
      <details class="more"><summary><b>Dons radiantes</b> (com a técnica Despertar Radiante)</summary><ul class="small">${PODERES_PARANORMAIS.map(([n, e]) => `<li><b>${n}</b>${e !== "—" ? ` (${e})` : ""}: ${esc(descRegra(n))}</li>`).join("")}</ul></details>`,
    nex: `<p>O NR começa em 5% e sobe de 5 em 5 até 99%. A cada aumento, PV, PC e Foco crescem conforme a função. O limite de PC por turno é igual ao NR dividido por 5 (1 em 5%, 20 em 99%).</p><div class="scroll-x"><table class="t"><thead><tr><th>NR</th><th>Limite PC</th>${Object.keys(
      CLASSES
    )
      .map(c => `<th>${c}</th>`)
      .join("")}</tr></thead><tbody>${NEX_OPTS.map(
      n =>
        `<tr><td>${n}%</td><td>${nexN(n)}</td>${Object.values(CLASSES)
          .map(c => `<td>${c.prog[n] || ""}</td>`)
          .join("")}</tr>`
    ).join("")}</tbody></table></div>`,
    combate: `<p>Ataque corpo a corpo: Luta (FOR). À distância: Pontaria (AGI). O teste é contra a Defesa do alvo (10 + AGI + bônus). Crítico: o d20 mantido dentro da margem de ameaça multiplica os dados de dano. Armas sem proficiência: −2d20 no ataque.</p><p>Escudos (leve, pesado, regenerativo) somam Defesa e alguns dão resistência a dano (RD). Fumaças e paredes bloqueiam a linha de visão: quem está dentro ou atrás tem camuflagem total.</p>
    <p>Ao chegar a 0 PV, o agente fica morrendo; mais de três rodadas morrendo na mesma cena e ele cai de vez. Com 0 de Foco, entra em colapso e o mestre decide o que ele faz.</p>
    <p><b>Rodada tática.</b> Para missões com Spike: plantar ou desarmar é uma ação completa (Sabotagem DT 15; desarmar leva 2 rodadas, ou 1 com Kit de desarme). A Spike explode 10 rodadas depois de plantada.</p>`,
    rituais: `<p><b>Kit.</b> Todo agente tem um kit de habilidades e uma <b>Ultimate</b>. Habilidades têm nível 1 a 3 e custam PC: nível 1 = ${CUSTO_CIRCULO[1]} PC, nível 2 = ${CUSTO_CIRCULO[2]} PC, nível 3 = ${CUSTO_CIRCULO[3]} PC. As formas <b>Ampliada</b> e <b>Máxima</b> somam um custo extra e pedem o nível indicado. DT para resistir: 10 + limite de PC + Presença.</p>
    <p><b>Quantas habilidades.</b> ${Object.entries(CLASSES)
      .map(
        ([n, c]) =>
          `${n}: ${c.kit[0]} no começo e +1 a cada ${c.kit[1] * 5}% de NR, níveis 2 e 3 em NR ${c.circ[1][0]}% e ${c.circ[0][0]}%`
      )
      .join("; ")}.</p>
    <p><b>Ultimate.</b> Não gasta Carga: gasta a barra de ultimate. A barra enche com ${ULT_EVENTOS.map(([n]) => n.toLowerCase()).join(", ")} (+1 cada). Cada Ultimate pede de 6 a 9 pontos (sem número, ${ULT_MAX}). Usou, a barra zera. Toda Ultimate começa disponível desde o NR 5%; as formas mais fortes pedem NR 40% e 75%.</p>
    <div class="scroll-x"><table class="t"><thead><tr><th>Habilidade</th><th>Vertente</th><th>Nível</th><th>Execução</th><th>Alcance</th><th>Efeito</th></tr></thead><tbody>${allRituais()
      .map(
        r =>
          `<tr><td><b>${esc(r.n)}</b></td><td>${esc(r.el)}</td><td>${r.c === 4 ? `ULT (${ULT_PONTOS[r.n] || ULT_MAX})` : r.c}</td><td>${esc(r.ex)}</td><td>${esc(r.al)}</td><td class="small">${esc(r.desc || "")}${r.res ? ` <i>${esc(r.res)}</i>` : ""}</td></tr>`
      )
      .join("")}</tbody></table></div>`,
    equip: `<div class="scroll-x"><table class="t"><thead><tr><th>Arma</th><th>Cat.</th><th>Dano</th><th>Crítico</th><th>Alcance</th><th>Tipo</th><th>Esp.</th></tr></thead><tbody>${ARMAS_LIVRO.map(a => `<tr><td>${a[0]}</td><td>${a[3]}</td><td>${a[4]}</td><td>${a[5]}</td><td>${a[6]}</td><td>${a[7]}</td><td>${a[8]}</td></tr>`).join("")}</tbody></table></div>
    <table class="t"><thead><tr><th>Patente</th><th>RR</th><th>Crédito</th><th>I</th><th>II</th><th>III</th><th>IV</th></tr></thead><tbody>${PATENTES.map(p => `<tr><td>${p[1]}</td><td>${p[0]}</td><td>${p[2]}</td><td>${p[3]}</td><td>${p[4] || "—"}</td><td>${p[5] || "—"}</td><td>${p[6] || "—"}</td></tr>`).join("")}</tbody></table>
    <p class="muted small">Carga: 5 espaços por ponto de Força (2 com Força 0). Acima disso, sobrecarregado; nunca acima do dobro.</p>`,
    interludio: `<p>Ações de interlúdio: ${INTERLUDIO.join(", ")}. Dormir recupera PV e PC iguais ao limite de PC; Relaxar recupera Foco da mesma forma. Descanso precário: metade; confortável: dobro; na base do Protocolo: triplo.</p>`,
    condicoes: `<table class="t"><tbody>${Object.entries(CONDICOES_LIVRO)
      .map(([a, b]) => `<tr><td><b>${a}</b></td><td>${b}</td></tr>`)
      .join("")}</tbody></table>`,
    agentes: `<p>Os agentes oficiais entram na mesa como NPCs (NPCs → Novo NPC → modelo "Agentes oficiais do Protocolo"). Cada um existe na Terra Alpha e na Terra Ômega.</p><div class="scroll-x"><table class="t"><thead><tr><th>Agente</th><th>Função</th><th>Kit</th></tr></thead><tbody>${NPC_MODELOS.filter(
      m => m.agente
    )
      .map(
        m =>
          `<tr><td><b>${esc(m.nome)}</b></td><td>${esc(m.tipo.split(" · ")[1] || "")}</td><td class="small">${esc((m.notas.match(/Kit: ([^.]*)\./) || [0, ""])[1])}</td></tr>`
      )
      .join("")}</tbody></table></div>`,
    ameacas: `<div class="scroll-x"><table class="t"><thead><tr><th>Ameaça</th><th>Vertente</th><th>VD</th><th>Def.</th><th>PV</th><th>Ataque</th></tr></thead><tbody>${AMEACAS.map(a => `<tr><td>${a[0]}</td><td>${a[1] || "Pessoa ou animal"}</td><td>${a[2]}</td><td>${a[3]}</td><td>${a[4] ?? "?"}</td><td>${a[6] ? `${a[6][1]}d20+${a[6][2]} · ${a[6][3]}` : "—"}</td></tr>`).join("")}</tbody></table></div>`
  };
  return `<div class="tabs2">${tabs.map(([k, n]) => `<button data-rt="${k}" aria-pressed="${t === k}">${n}</button>`).join("")}</div><div class="stack">${body[t] || body.cenario}</div>
   <p class="muted small">Simula VALX é um sistema de RPG de fã, gratuito e sem fins lucrativos, feito pelo Grupo Zart. VALORANT, os agentes, mapas e armas são da Riot Games; este projeto não tem ligação oficial com ela.</p>`;
}
function bindRegras() {
  $$("[data-rt]").forEach(
    b =>
      (b.onclick = () => {
        S.ruleTab = b.dataset.rt;
        renderPanel();
      })
  );
}
