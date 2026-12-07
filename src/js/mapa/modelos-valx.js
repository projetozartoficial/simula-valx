"use strict";
/* Criador de mapas: mapas prontos do Simula VALX (originais, no clima das partidas de VALORANT).
   Laboratório da Kingdom, bazar com teleportes e doca congelada. Entram logo depois do Bombsite na
   lista MA_MODELOS. Fica depois de mapa/modelos.js. */

// abre uma passagem de n quadrados numa parede (o = "h" ou "v")
function vxAbrir(B, o, x, y, n) {
  for (let i = 0; i < n; i++) B.open(o, o === "h" ? x + i : x, o === "h" ? y : y + i);
}

/* Laboratório da Kingdom: recepção, corredor, laboratórios, contenção de radianita, servidores e segurança */
function mbKingdomLab() {
  const B = mbNovo(40, 28);
  const R = maRng(71);
  const st = "metal";
  // recepção (sul) e corredor central
  B.room(14, 20, 25, 26, "o", "concreto");
  B.room(4, 14, 35, 18, "g", st);
  vxAbrir(B, "h", 18, 20, 4);
  B.door("h", 19, 27, "portad");
  B.door("h", 20, 27, "portad");
  // laboratórios (norte)
  B.room(4, 2, 13, 12, "a", st);
  B.room(15, 2, 24, 12, "a", st);
  B.room(26, 2, 35, 12, "t", st); // contenção de radianita
  B.door("h", 8, 13, "portam");
  B.door("h", 19, 13, "portam");
  B.door("h", 30, 13, "portat");
  // segurança e servidores (sul, dos lados da recepção)
  B.room(4, 20, 12, 26, "k", st);
  B.room(27, 20, 35, 26, "k", st);
  B.door("h", 8, 20, "portam");
  B.door("h", 31, 20, "portam");
  // paredes de vidro nos laboratórios
  B.wall("h", 5, 13, 2, "vidro");
  B.wall("h", 16, 13, 2, "vidro");
  B.wall("h", 22, 13, 2, "vidro");
  // recepção
  B.obj("balcaodp", 19.5, 22.6);
  B.obj("esperacad", 15.8, 25);
  B.obj("esperacad", 23.6, 25);
  B.obj("planta", 14.8, 20.8);
  B.obj("planta", 25.2, 20.8);
  B.obj("catraca", 19.5, 20.6);
  B.obj("catraca", 20.5, 20.6);
  // corredor
  B.obj("vx_camera", 4.6, 14.6);
  B.obj("vx_camera", 35.4, 14.6, { r: 180 });
  B.obj("extintor", 13.5, 14.4);
  B.obj("vx_caixote", 33, 17.4);
  // laboratório 1: bancadas e espécime
  B.obj("bancadal", 6.5, 4);
  B.obj("bancadal", 11, 4);
  B.obj("tanque", 6, 9);
  B.obj("tanque", 8.5, 9, { v: 1 });
  B.obj("vx_radianita", 11.5, 9.5, { v: 2 });
  B.obj("papeis", 9, 4.6);
  // laboratório 2: terminais e drones
  B.obj("vx_terminal", 19.5, 3);
  B.obj("vx_terminal", 17, 7, { r: 270 });
  B.obj("vx_drone", 21.5, 7.5);
  B.obj("vx_drone", 22.8, 9.5);
  B.obj("bancadal", 19.5, 10.4);
  // contenção de radianita
  B.obj("vx_fenda", 30.5, 6.5, { e: 1.2 });
  B.obj("vx_barreira", 30.5, 9.8, { e: 1.1 });
  B.obj("vx_caixa_rad", 27.5, 3.5);
  B.obj("vx_caixa_rad", 33.5, 3.5);
  B.obj("vx_radianita", 27.5, 10.5);
  B.obj("vx_radianita", 33.5, 10.5);
  B.obj("vx_torreta", 34.4, 11.6, { v: 0 });
  // segurança
  B.obj("monitor", 8, 21.2);
  B.obj("armas", 4.8, 25.4, { r: 90 });
  B.obj("vx_torreta", 11.4, 25.4, { v: 1 });
  // servidores
  for (let i = 0; i < 3; i++) B.obj("servidor", 29 + i * 2.3, 22.3);
  B.obj("vx_terminal", 31, 25.4, { r: 180 });
  // luzes
  for (const [x, y] of [
    [8.5, 7],
    [19.5, 7],
    [12, 16],
    [27, 16],
    [19.5, 23]
  ])
    B.obj("luzbranca", x, y, { lr: 1 });
  B.obj("luzazul", 30.5, 7, { lr: 1.2 });
  B.obj("luzverm", 8, 23, { lr: 0.8 });
  B.obj("luzazul", 31, 23, { lr: 0.8 });
  for (let i = 0; i < 6; i++) B.obj("sujeira", 5 + R() * 30, 15 + R() * 3);
  B.txt("KINGDOM", 19.5, 25.9, { tam: 0.5, cor: "#e0a03c" });
  B.txt("Laboratório 1", 8.5, 12.6, { tam: 0.32 });
  B.txt("Laboratório 2", 19.5, 12.6, { tam: 0.32 });
  B.txt("Contenção", 30.5, 12.6, { tam: 0.32, cor: "#ff4655" });
  B.txt("Segurança", 8, 26.5, { tam: 0.32 });
  B.txt("Servidores", 31, 26.5, { tam: 0.32 });
  const M = B.done();
  M.amb = "sombrio";
  return M;
}

/* Bazar com teleportes: cidade de areia com dois bombsites ligados por teleportadores */
function mbBazar() {
  const B = mbNovo(48, 36, "D");
  const R = maRng(53);
  const st = "tijolo";
  // borda do mapa
  B.wall("h", 0, 0, 48, "pedra");
  B.wall("h", 0, 36, 48, "pedra");
  B.wall("v", 0, 0, 36, "pedra");
  B.wall("v", 48, 0, 36, "pedra");
  // bombsites (A a oeste, B a leste)
  B.room(2, 4, 14, 15, "e", st);
  B.room(33, 4, 45, 15, "e", st);
  vxAbrir(B, "h", 5, 16, 5); // A: saída para o sul
  vxAbrir(B, "v", 15, 6, 3); // A: saída para o leste
  vxAbrir(B, "h", 38, 16, 5);
  vxAbrir(B, "v", 33, 6, 3);
  // casas do meio (bloqueiam o centro: sem meio direto, como no mapa dos teleportes)
  B.room(17, 9, 30, 20, "M", st);
  B.door("v", 17, 14, "porta");
  B.door("v", 31, 14, "porta");
  B.room(17, 23, 23, 28, "k", st);
  B.room(25, 23, 31, 28, "k", st);
  B.door("h", 20, 23, "porta");
  B.door("h", 28, 23, "porta");
  // mercado coberto (corredor do ataque)
  B.room(6, 26, 14, 31, "q", st);
  B.room(34, 26, 42, 31, "q", st);
  vxAbrir(B, "h", 8, 26, 4);
  vxAbrir(B, "h", 36, 26, 4);
  B.door("v", 15, 28, "cortina");
  B.door("v", 34, 28, "cortina");
  // teleportes
  B.obj("vx_teleporte", 4.5, 12.5);
  B.obj("vx_teleporte", 43.5, 12.5, { v: 1 });
  B.obj("vx_teleporte", 21, 33, { v: 0 });
  B.obj("vx_teleporte", 27, 33, { v: 1 });
  // zonas de plantar
  B.obj("vx_zona", 9, 8, { v: 0 });
  B.obj("vx_zona", 39, 8, { v: 1 });
  // cobertura nos sites
  B.obj("vx_caixote", 6, 6, { v: 1 });
  B.obj("vx_caixote", 7, 6, { v: 1 });
  B.obj("caixotes", 12.5, 12.5);
  B.obj("vx_sacos", 11, 5);
  B.obj("vx_caixote", 41, 6, { v: 1 });
  B.obj("caixotes", 35.5, 12.5);
  B.obj("vx_sacos", 37, 5);
  B.obj("barril", 44.3, 5, { v: 0 });
  // casas
  B.obj("mesar", 21, 12);
  B.obj("tapete", 26, 16);
  B.obj("estante", 28.5, 10);
  B.obj("cama", 18.5, 18.5);
  B.obj("caixas", 20, 26);
  B.obj("caixas", 28.5, 26.5);
  // mercado
  for (let i = 0; i < 3; i++) {
    B.obj("bancada", 8 + i * 2.5, 29.5);
    B.obj("bancada", 36 + i * 2.5, 29.5);
  }
  B.obj("vx_orbe", 24, 21.8);
  B.obj("vx_radianita", 24, 34.5, { v: 3 });
  // palmeiras de vaso e areia
  for (const [x, y] of [
    [16, 3],
    [32, 3],
    [16, 33],
    [32, 22],
    [3, 20],
    [45, 20]
  ])
    B.obj("planta", x, y);
  for (let i = 0; i < 10; i++) B.obj("sujeira", 2 + R() * 44, 2 + R() * 32);
  B.obj("vx_spawn", 24, 2.5, { v: 1 });
  B.obj("vx_spawn", 24, 31.5, { v: 0 });
  B.txt("SITE A", 8.5, 14.6, { tam: 0.6, cor: "#ff4655" });
  B.txt("SITE B", 39.5, 14.6, { tam: 0.6, cor: "#35d0e8" });
  B.txt("Teleporte A ↔ meio", 4.5, 10.4, { tam: 0.3 });
  B.txt("Teleporte B ↔ meio", 43.5, 10.4, { tam: 0.3 });
  B.txt("Teleportes do ataque", 24, 35.2, { tam: 0.3 });
  B.txt("Spawn de defesa", 24, 4.6, { tam: 0.36 });
  B.txt("Spawn de ataque", 24, 30.2, { tam: 0.36 });
  B.txt("Mercado", 10.5, 31.6, { tam: 0.32 });
  B.txt("Mercado", 38.5, 31.6, { tam: 0.32 });
  const M = B.done();
  M.amb = "sombrio";
  return M;
}

/* Doca congelada: porto de gelo com contêineres empilhados, água gelada e dois bombsites */
function mbDoca() {
  const B = mbNovo(48, 34, "N");
  const R = maRng(29);
  // água gelada a oeste e ao sul
  B.fill(0, 0, 3, 33, "W");
  B.fill(4, 0, 4, 33, "w");
  B.fill(0, 31, 47, 33, "W");
  B.fill(5, 30, 47, 30, "w");
  // cais de metal
  B.fill(5, 2, 9, 29, "t");
  // Site A: pátio de contêineres (oeste)
  B.room(11, 2, 22, 13, "K", "metal");
  vxAbrir(B, "v", 11, 5, 4);
  vxAbrir(B, "h", 14, 14, 5);
  vxAbrir(B, "v", 23, 9, 3);
  // Site B: galpão de pesca (leste)
  B.room(31, 3, 44, 14, "C", "madeira");
  B.door("v", 31, 7, "portao");
  B.door("v", 31, 8, "portao");
  B.door("h", 37, 15, "portao");
  B.door("h", 38, 15, "portao");
  B.door("h", 39, 15, "portao");
  // cabine do meio
  B.room(24, 16, 29, 21, "m", "madeira");
  B.door("h", 26, 16, "porta");
  B.door("h", 27, 22, "porta");
  B.wall("v", 24, 18, 2, "janela");
  B.wall("v", 30, 18, 2, "janela");
  // contêineres
  B.obj("conteiner", 14, 4.5, { v: 1 });
  B.obj("conteiner", 19.5, 4.5, { v: 0 });
  B.obj("conteiner", 13.5, 11, { v: 2, r: 90 });
  B.obj("conteiner", 26, 6, { v: 1, r: 90 });
  B.obj("conteiner", 13, 24, { v: 0 });
  B.obj("conteiner", 18, 27, { v: 2 });
  B.obj("conteiner", 36, 21, { v: 1 });
  B.obj("conteiner", 42, 25, { v: 0, r: 90 });
  B.obj("vx_caixote", 20, 11.5, { v: 0 });
  B.obj("vx_caixote", 21, 11.5, { v: 0 });
  B.obj("vx_sacos", 20.5, 8.5);
  // galpão
  B.obj("rede", 34, 5);
  B.obj("barco", 40, 11, { r: 90 });
  B.obj("caixotes", 33, 12.5);
  B.obj("prateleira", 42.8, 5, { r: 90 });
  B.obj("vx_caixote", 41.5, 7.5, { v: 2 });
  // zonas de plantar
  B.obj("vx_zona", 17, 8, { v: 0 });
  B.obj("vx_zona", 35.5, 8, { v: 1 });
  // cais e porto
  B.obj("cabeco", 6, 6);
  B.obj("cabeco", 6, 16);
  B.obj("cabeco", 6, 26);
  B.obj("boia", 2, 12);
  B.obj("empilhadeira", 28, 26);
  B.obj("vx_terminal", 27, 19);
  B.obj("vx_orbe", 22, 18);
  B.obj("vx_radianita", 45, 29, { v: 1 });
  for (let i = 0; i < 8; i++) B.obj("sujeira", 10 + R() * 36, 2 + R() * 27);
  for (const [x, y] of [
    [16.5, 8],
    [37.5, 8],
    [26.5, 18.5],
    [8, 20],
    [30, 27]
  ])
    B.obj("luzbranca", x, y, { lr: 1.1 });
  B.obj("vx_spawn", 46, 18, { v: 1, r: 90 });
  B.obj("vx_spawn", 26.5, 28, { v: 0 });
  B.txt("SITE A", 16.5, 13.4, { tam: 0.6, cor: "#ff4655" });
  B.txt("SITE B", 37.5, 14.4, { tam: 0.6, cor: "#35d0e8" });
  B.txt("Cais", 7, 29, { tam: 0.36 });
  B.txt("Cabine", 26.5, 21.5, { tam: 0.32 });
  const M = B.done();
  M.amb = "noite";
  return M;
}

MA_MODELOS.splice(
  2,
  0,
  {
    nome: "Laboratório da Kingdom",
    desc: "Recepção, corredor, dois laboratórios, contenção de radianita com barreira, sala de segurança e servidores.",
    fn: mbKingdomLab
  },
  {
    nome: "Bazar com teleportes",
    desc: "Cidade de areia com Site A e Site B nas pontas, casas no meio e teleportadores ligando os sites ao meio.",
    fn: mbBazar
  },
  {
    nome: "Doca congelada",
    desc: "Porto de gelo com cais de metal, contêineres, galpão de pesca, cabine no meio e dois bombsites.",
    fn: mbDoca
  }
);
