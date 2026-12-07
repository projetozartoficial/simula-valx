"use strict";
/* Limites da ficha pelas regras: quantos pontos de atributo, perícias, graus, poderes, habilidades e
   itens o agente pode ter no NR dele. A ficha usa isto para travar o que passaria do limite e para
   mostrar "o que falta escolher". Tudo de regra de limite fica neste arquivo.

   Como funciona a trava: permitido(f, mudança) aplica a mudança numa cópia da ficha e compara os
   problemas() antes e depois. Se algum problema aparece ou aumenta, a mudança não passa. Tirar
   alguma coisa sempre passa, mesmo numa ficha que já estava acima do limite. */

/* As regras valem para agentes. NPCs, criaturas e fichas liberadas pelo mestre ficam livres. */
function regrasAtivas(f) {
  return !!f && !f.npc && !f.criatura && !f.rapido && !f.regrasLivres;
}
/* NR, estágio, prestígio, bônus e extras: só o mestre muda (ou o dono, fora de mesa ou com a ficha liberada). */
function podeAjustarNivel(f) {
  return canEditFicha(f) && (S.isM || !!S.solo || !regrasAtivas(f));
}
/* Extras que o mestre deu na ficha (homebrew, recompensa): f.extra = { attr, pericias, graus, ... } */
const EXTRAS = [
  ["attr", "Pontos de atributo"],
  ["pericias", "Perícias treinadas"],
  ["graus", "Graus de treinamento"],
  ["poderes", "Técnicas da função"],
  ["paranormais", "Dons radiantes"],
  ["rituais", "Habilidades"],
  ["ultimates", "Ultimates"]
];
const extraDe = (f, k) => +(f.extra || {})[k] || 0;
const contar = (lista, nome) => (lista || []).filter(x => x === nome).length;
/* Textos da progressão da função já alcançados (NR da ficha ou outro). */
function progAte(f, nex = +f.nex || 5) {
  const c = CLASSES[f.classe] || CLASSES.Combatente;
  return Object.entries(c.prog)
    .filter(([n]) => +n <= nex)
    .map(([, t]) => t);
}

/* Quantas habilidades (fora a Ultimate) a função conhece no NR: kit = [no começo, a cada quantos NR ganha 1]. */
function kitDaFuncao(c, nex) {
  const [base, cada] = c.kit || [2, 2];
  return base + Math.floor((nexN(nex) - 1) / cada);
}
/* A habilidade é uma Ultimate (nível 4)? */
function ehUltimate(nome) {
  const r = allRituais().find(x => x.n === nome);
  return !!r && r.c === 4;
}
/* Todos os números de limite da ficha. */
function limitesFicha(f) {
  const c = CLASSES[f.classe] || CLASSES.Combatente;
  const nex = +f.nex || 5;
  const sob = ehSobrevivente(f);
  const INT = Math.max(0, +f.attr.INT || 0);
  const prog = progAte(f);
  const quantos = re => prog.filter(t => re.test(t)).length;
  const D = derivados(f);

  // Atributos: 4 pontos na criação (Sobrevivente: 3), +1 a cada "aumento de atributo".
  // Máximo 3 na criação; cada aumento deixa um atributo passar disso, até 5.
  const aumentos = quantos(/aumento de atributo/i);
  const attr = {
    total: (sob ? 3 : 4) + aumentos + extraDe(f, "attr"),
    usados: ATTRS.reduce((s, k) => s + (+f.attr[k] || 0), 0) - 5,
    max: Math.min(5, 3 + aumentos + Math.max(0, extraDe(f, "attr"))),
    aumentos
  };

  // Perícias treinadas: origem (2) + função (fixas + à escolha + INT) + especialização Esperto + extras.
  // Graus (veterano/expert): em cada "grau de treinamento", grauTreino + INT perícias sobem um grau.
  // Treinamento em Perícia: 2 por poder, para treinar ou (a partir de NR 35%) subir um grau.
  const og = ORIGENS[f.origem] || [[]];
  const graus = PERICIAS.map(([p]) => grau(f, p));
  const per = {
    base:
      (og[0].length || 2) +
      c.fixas.length +
      c.escolhaFixa.length +
      c.livres +
      INT +
      (sob && f.trilha === "Esperto" && nex >= 10 ? 1 : 0) +
      extraDe(f, "pericias"),
    usadas: graus.filter(g => g >= 5).length,
    flex: 2 * contar(f.poderes, "Treinamento em Perícia"),
    grausBase: quantos(/grau de treinamento/i) * ((c.grauTreino || 0) + INT) + extraDe(f, "graus"),
    grausUsados: graus.reduce((s, g) => s + Math.max(0, (g - 5) / 5), 0),
    veteranoLiberado: nex >= 35,
    expertLiberado: nex >= 70
  };
  const excT = Math.max(0, per.usadas - per.base);
  const excG = Math.max(0, per.grausUsados - per.grausBase);
  per.flexUsado = excT + (nex >= 35 ? excG : 0);
  per.flexSobra = per.flex - per.flexUsado;
  per.max = per.base + Math.max(0, per.flex - (nex >= 35 ? excG : 0)); // treinadas possíveis agora
  per.grausMax = per.grausBase + (nex >= 35 ? Math.max(0, per.flex - excT) : 0);

  // Técnicas da função: um em cada "poder de <função>" e mais um na versatilidade (NR 50%).
  // Dons radiantes: um por Despertar Radiante.
  const poderes = {
    max:
      quantos(/técnica de (duelista|controlador|iniciador|sentinela)/i) +
      quantos(/versatilidade/i) +
      extraDe(f, "poderes"),
    usados: (f.poderes || []).length
  };
  const paranormais = {
    max: contar(f.poderes, "Despertar Radiante") + extraDe(f, "paranormais"),
    usados: (f.paranormais || []).length
  };

  // Habilidades do kit: pela função (kitDaFuncao); Aprender Habilidade dá 1;
  // Sobrevivente Esotérico (Iniciado, estágio 4) dá 1. Nível máximo vem de derivados().
  const rituais = {
    max:
      kitDaFuncao(c, nex) +
      contar(f.paranormais, "Aprender Habilidade") +
      (sob && f.trilha === "Esotérico" && nex >= 40 ? 1 : 0) +
      extraDe(f, "rituais"),
    usados: (f.rituais || []).filter(n => !ehUltimate(n)).length,
    circulo: D.circ
  };
  // Ultimate: todo agente sabe 1 (fora da conta do kit).
  const ultimates = {
    max: 1 + extraDe(f, "ultimates"),
    usados: (f.rituais || []).filter(ehUltimate).length
  };

  // Itens por categoria (patente; Sobrevivente: 1 de categoria I) e carga (até o dobro do limite).
  const lim = D.pat;
  const itens = {
    cat: [0, 1, 2, 3, 4].map(i =>
      i === 0 ? Infinity : (sob ? [0, 1, 0, 0, 0][i] : lim[2 + i]) + (+f["catx" + i] || 0)
    ),
    uso: D.usoCat,
    carga: D.carga,
    usados: D.usados
  };
  return { attr, per, poderes, paranormais, rituais, ultimates, itens, trilhaLiberada: nex >= 10, nex, D };
}

/* O que está acima do que as regras permitem. Cada problema tem um número (quanto passou) e um texto. */
function problemas(f) {
  const P = {};
  if (!regrasAtivas(f)) return P;
  const L = limitesFicha(f);
  const c = CLASSES[f.classe] || CLASSES.Combatente;
  const add = (k, n, texto, aba) => {
    if (n > 0) P[k] = { n, texto, aba };
  };
  const { attr, per } = L;
  add(
    "attr",
    attr.usados - attr.total,
    `Atributos: ${attr.usados - attr.total} ponto(s) acima do permitido`,
    "principal"
  );
  const acima = ATTRS.filter(k => f.attr[k] > attr.max);
  add(
    "attrMax",
    acima.reduce((s, k) => s + f.attr[k] - attr.max, 0),
    `${acima.join(", ")} acima de ${attr.max}${attr.aumentos ? "" : " (máximo na criação)"}`,
    "principal"
  );
  add(
    "attrZero",
    ATTRS.filter(k => f.attr[k] <= 0).length - 1,
    "Só um atributo pode ser reduzido a 0",
    "principal"
  );
  add(
    "pericias",
    per.flexUsado - per.flex,
    `Perícias: ${per.flexUsado - per.flex} treino(s) ou grau(s) acima do permitido`,
    "pericias"
  );
  const grauCedo = PERICIAS.filter(([p]) => {
    const g = grau(f, p);
    return (g >= 10 && !per.veteranoLiberado) || (g >= 15 && !per.expertLiberado);
  }).length;
  add("grauNex", grauCedo, "Veterano só a partir de NR 35% e expert a partir de 70%", "pericias");
  add(
    "poderes",
    L.poderes.usados - L.poderes.max,
    `Poderes: ${L.poderes.usados - L.poderes.max} acima do permitido`,
    "habilidades"
  );
  const deFora = (f.poderes || []).filter(p => !c.poderes.includes(p));
  add(
    "poderClasse",
    deFora.length,
    `${deFora.join(", ")}: não é poder de ${f.classe.toLowerCase()}`,
    "habilidades"
  );
  add(
    "paranormais",
    L.paranormais.usados - L.paranormais.max,
    `Dons radiantes: ${L.paranormais.usados - L.paranormais.max} acima (cada um vem de um Despertar Radiante)`,
    "habilidades"
  );
  add(
    "rituais",
    L.rituais.usados - L.rituais.max,
    `Habilidades: ${L.rituais.usados - L.rituais.max} acima do permitido`,
    "rituais"
  );
  add(
    "ultimates",
    L.ultimates.usados - L.ultimates.max,
    `Ultimates: ${L.ultimates.usados - L.ultimates.max} acima (cada agente tem ${L.ultimates.max})`,
    "rituais"
  );
  const altos = allRituais().filter(
    r => (f.rituais || []).includes(r.n) && r.c < 4 && r.c > L.rituais.circulo
  );
  add(
    "circulo",
    altos.length,
    `${altos.map(r => r.n).join(", ")}: nível acima do ${L.rituais.circulo || "permitido"}${L.rituais.circulo ? "º" : ""}`,
    "rituais"
  );
  add("trilha", f.trilha && !L.trilhaLiberada ? 1 : 0, "Especialização só a partir de NR 10%", "principal");
  ["I", "II", "III", "IV"].forEach((cat, i) => {
    const n = L.itens.uso[i + 1] - L.itens.cat[i + 1];
    add("cat" + (i + 1), n, `Itens de categoria ${cat}: ${n} acima do limite da patente`, "inventario");
  });
  add(
    "carga",
    L.itens.usados - L.itens.carga * 2,
    `Carga: ${L.itens.usados} espaços, acima do dobro do limite (${L.itens.carga * 2})`,
    "inventario"
  );
  return P;
}

/* A mudança pode ser feita? mudar(cópia) altera a cópia da ficha. Devolve { ok, motivo }. */
function permitido(f, mudar) {
  if (!regrasAtivas(f)) return { ok: true };
  const { foto, ...resto } = f; // a foto não entra na conta e deixa a cópia pesada
  const copia = JSON.parse(JSON.stringify(resto));
  mudar(copia);
  const antes = problemas(f),
    depois = problemas(copia);
  for (const k in depois)
    if (depois[k].n > ((antes[k] || {}).n || 0)) return { ok: false, motivo: depois[k].texto };
  return { ok: true };
}
/* Para os botões: tenta a mudança; se a regra não deixa, avisa o motivo e devolve false. */
function trava(f, mudar) {
  const r = permitido(f, mudar);
  if (!r.ok) toast(r.motivo + ".");
  return r.ok;
}

/* O que ainda falta escolher (para a caixa no topo da ficha e o aviso de NR novo). */
function pendencias(f) {
  if (!regrasAtivas(f)) return [];
  const L = limitesFicha(f);
  const out = [];
  const add = (n, um, varios, aba) => {
    if (n > 0) out.push({ n, texto: n === 1 ? um : `${n} ${varios}`, aba });
  };
  add(L.attr.total - L.attr.usados, "1 ponto de atributo", "pontos de atributo", "principal");
  add(L.per.base - L.per.usadas, "1 perícia para treinar", "perícias para treinar", "pericias");
  add(
    L.per.grausBase - L.per.grausUsados,
    "1 grau de treinamento (subir uma perícia)",
    "graus de treinamento",
    "pericias"
  );
  add(
    L.per.flexUsado < L.per.flex ? L.per.flex - L.per.flexUsado : 0,
    "1 perícia do Treinamento em Perícia",
    "perícias do Treinamento em Perícia",
    "pericias"
  );
  if (L.trilhaLiberada && !f.trilha) out.push({ n: 1, texto: "a especialização", aba: "principal" });
  add(
    L.poderes.max - L.poderes.usados,
    `1 técnica de ${f.classe.toLowerCase()}`,
    `técnicas de ${f.classe.toLowerCase()}`,
    "habilidades"
  );
  add(L.paranormais.max - L.paranormais.usados, "1 dom radiante", "dons radiantes", "habilidades");
  add(L.rituais.max - L.rituais.usados, "1 habilidade do kit", "habilidades do kit", "rituais");
  add(L.ultimates.max - L.ultimates.usados, "a Ultimate", "Ultimates", "rituais");
  if (L.nex >= 50 && !f.afinidade && !ehSobrevivente(f) && (f.paranormais || []).length)
    out.push({ n: 1, texto: "a afinidade (NR 50%)", aba: "habilidades" });
  return out;
}

/* Caixa "O que falta escolher" e os avisos de regra, no topo da ficha. */
function regrasFichaHTML(f) {
  if (!regrasAtivas(f) || !canEditFicha(f)) return "";
  const pend = pendencias(f);
  const prob = Object.values(problemas(f));
  if (!pend.length && !prob.length) return "";
  const aba = (x, cls) =>
    `<button type="button" class="pend ${cls}" data-irpara="${x.aba}">${esc(x.texto)}</button>`;
  return `<div class="regras-ficha">
    ${pend.length ? `<div><span class="label">Falta escolher</span><div class="pends">${pend.map(x => aba(x, "")).join("")}</div></div>` : ""}
    ${prob.length ? `<div><span class="label" style="color:var(--red-hi)">Acima do que as regras deixam</span><div class="pends">${prob.map(x => aba(x, "ruim")).join("")}</div><div class="muted small">Tire o que passou do limite ou peça ao mestre para liberar.</div></div>` : ""}
  </div>`;
}

/* Caixa do mestre na aba Principal: regras livres nesta ficha e extras. */
function regrasMestreHTML(f) {
  if (f.npc || f.criatura || f.rapido) return "";
  const pode = S.isM || !!S.solo;
  return `<details class="more"><summary>Regras da ficha${pode ? "" : " (o mestre ajusta)"}</summary><div class="stack" style="margin-top:8px;gap:8px">
    <label class="check"><input type="checkbox" id="regLivres" ${f.regrasLivres ? "checked" : ""} ${pode ? "" : "disabled"}> Regras livres nesta ficha (sem travas)</label>
    <p class="muted small" style="margin:0">Com as travas, a ficha só deixa pôr o que o NR permite. Para homebrew ou recompensa, dê extras:</p>
    <div class="row" style="flex-wrap:wrap;gap:8px">${EXTRAS.map(
      ([k, n]) =>
        `<div class="field" style="width:132px"><label class="label" for="ex_${k}">${n}</label><input type="number" id="ex_${k}" data-extra="${k}" value="${extraDe(f, k)}" min="-10" max="30" ${pode ? "" : "disabled"}></div>`
    ).join("")}</div></div></details>`;
}

/* Um item novo (categoria cat, esp espaços) cabe? Devolve "" ou o motivo curto, para as listas de itens. */
function itemNaoCabe(f, L, cat, esp) {
  if (!regrasAtivas(f)) return "";
  const k = CAT_N[cat];
  if (k >= 1 && k <= 4 && L.itens.uso[k] + 1 > L.itens.cat[k]) return `categoria ${cat} cheia`;
  if (L.itens.usados + (+esp || 0) > L.itens.carga * 2) return "pesado demais";
  return "";
}

/* ---------- função, origem e especialização ----------
   Função e origem: o jogador escolhe na criação (NR 5%, ou estágio 1). Especialização: escolhe uma vez, a partir de
   NR 10%. Depois disso, só o mestre troca. Antes de trocar, o site mostra o que a troca muda na ficha. */
const NOME_ESCOLHA = { classe: "a função", origem: "a origem", trilha: "a especialização" };
/* Por que esta escolha está travada para quem está olhando ("" = pode trocar). */
function motivoTroca(f, campo) {
  if (!regrasAtivas(f) || podeAjustarNivel(f)) return "";
  if (campo === "trilha") {
    if (+f.nex < 10)
      return `A especialização só é escolhida em ${ehSobrevivente(f) ? "estágio 2" : "NR 10%"}.`;
    if (f.trilha) return "A especialização já foi escolhida. Só o mestre troca.";
    return "";
  }
  if (+f.nex > 5) return "Função e origem só mudam na criação (NR 5%). Depois, só o mestre troca.";
  return "";
}
/* O que a troca muda na ficha: poderes de fora da função, especialização que some, o que fica acima do limite. */
function efeitosDaTroca(f, campo, valor) {
  const { foto, ...resto } = f;
  const c = JSON.parse(JSON.stringify(resto));
  c[campo] = valor;
  if (campo === "classe") c.trilha = "";
  const out = [];
  if (campo === "classe" && f.trilha) out.push(`A especialização ${f.trilha} sai (cada função tem as suas).`);
  const antes = problemas(f),
    depois = problemas(c);
  for (const k in depois) if (depois[k].n > ((antes[k] || {}).n || 0)) out.push(depois[k].texto + ".");
  const L0 = limitesFicha(f),
    L1 = limitesFicha(c);
  const dif = (a, b, nome) => {
    if (b > a) out.push(`+${b - a} ${nome}.`);
  };
  dif(L0.per.base, L1.per.base, "perícia(s) para treinar");
  dif(L0.poderes.max, L1.poderes.max, "técnica(s)");
  dif(L0.rituais.max, L1.rituais.max, "habilidade(s)");
  return out;
}
/* Trocar função, origem ou trilha: confere se pode, mostra o que muda e pede confirmação. */
async function trocarEscolha(f, id, campo, valor) {
  const motivo = motivoTroca(f, campo);
  if (motivo) {
    toast(motivo);
    renderPanel();
    return;
  }
  if (valor === (f[campo] || "")) return;
  const efeitos = regrasAtivas(f) ? efeitosDaTroca(f, campo, valor) : [];
  const definitiva = regrasAtivas(f) && !podeAjustarNivel(f) && campo === "trilha"; // o jogador não volta atrás
  if (efeitos.length || definitiva) {
    const texto = [...efeitos, definitiva ? "Depois de escolhida, só o mestre troca a especialização." : ""]
      .filter(Boolean)
      .join(" ");
    const titulo = f[campo]
      ? `Trocar ${NOME_ESCOLHA[campo]} para ${valor || "nenhuma"}?`
      : `Escolher ${NOME_ESCOLHA[campo]} ${valor}?`;
    const ok = await confirmBox(titulo, texto, f[campo] ? "Trocar" : "Escolher");
    if (!ok) {
      renderPanel();
      return;
    }
  }
  f[campo] = valor;
  if (campo === "classe") f.trilha = "";
  saveFicha(id);
  renderPanel();
  renderBoard();
}
