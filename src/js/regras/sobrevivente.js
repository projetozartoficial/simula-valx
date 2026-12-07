"use strict";
/* Restos da classe Sobrevivente do Simula Ordem. O Simula VALX não tem essa classe (nenhuma ficha
   entra aqui), mas a ficha ainda chama estas funções pelo nome. */
const estagioDe = f => Math.max(1, Math.min(5, +f.estagio || 1));
const ehSobrevivente = f => !!f && f.classe === "Sobrevivente";
/* Números da ficha do Sobrevivente (SaH): PV, PC, Foco por estágio, limite de PC sempre 1. */
function ajustarSobrevivente(f, D) {
  if (!f || f.classe !== "Sobrevivente") return;
  const e = estagioDe(f),
    A = f.attr;
  const durao = f.trilha === "Durão";
  D.pvMax =
    8 + A.VIG + (e - 1) * 2 + (+f.bonusPV || 0) + (durao && e >= 2 ? 4 : 0) + (durao && e >= 3 ? 2 : 0);
  D.peMax = 2 + A.PRE + (e - 1) + (+f.bonusPE || 0);
  D.sanMax = 8 + (e - 1) * 2 + (+f.bonusSAN || 0);
  D.limPE = 1;
  D.peRod = 1;
  D.dtRit = 11 + A.PRE;
  D.circ = f.trilha === "Esotérico" && e >= 4 ? 1 : 0; // Iniciado: uma habilidade de 1º nível
}
/* Troca de estágio na ficha (o campo s_est é desenhado em tabPrincipal). */
function bindEstagio(f, id) {
  const s = $("#s_est");
  if (!s || !f) return;
  s.onchange = () => mudarNivel(f, id, ESTAGIO_NEX[+s.value]); // subir de nível guiado (ficha/subir-nex)
}
