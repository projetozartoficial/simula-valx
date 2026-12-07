"use strict";
/* Suplementos: listas gerais (poderes gerais, de onde veio cada regra) e a ordem das técnicas na ficha.
   Hoje o Simula VALX não tem suplementos; quando tiver, a fonte de cada regra entra em FONTE_DE. */
const PODERES_GERAIS = []; // [nome, fonte]
const FONTE_DE = {}; // nome -> fonte (para mostrar nas listas)
const FONTE_CLASSE = {};
Object.values(CLASSES).forEach(c => c.poderes.forEach(p => (FONTE_CLASSE[p] = 1)));
function fonteTag(n) {
  const f = FONTE_DE[n];
  return f ? " [" + f + "]" : "";
}
/* Estágios da classe Sobrevivente do Simula Ordem: o Simula VALX não tem essa classe, mas
   regras/sobrevivente.js ainda lê estas tabelas. */
const ESTAGIO_NEX = { 1: 5, 2: 10, 3: 15, 4: 40, 5: 45 };
const NEX_ESTAGIO = { 5: 1, 10: 2, 15: 3, 40: 4, 45: 5 };
/* poderes gerais podem ser escolhidos por qualquer função */
Object.values(CLASSES).forEach(c =>
  PODERES_GERAIS.forEach(([n]) => {
    if (!c.poderes.includes(n)) c.poderes.push(n);
  })
);
Object.values(CLASSES).forEach(c =>
  c.poderes.sort((a, b) =>
    a === "Despertar Radiante" || a === "Treinamento em Perícia"
      ? 1
      : b === "Despertar Radiante" || b === "Treinamento em Perícia"
        ? -1
        : a.localeCompare(b, "pt")
  )
);
