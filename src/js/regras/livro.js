"use strict";
/* Regras do Simula VALX: atributos, perícias, funções, origens, armas, habilidades e ameaças.
   Sistema de fã do Protocolo VALORANT, feito na base de d20 do Simula Ordem. Os textos de cada regra
   ficam em regras/descricoes.js; aqui ficam os nomes e os números. */
/* ===================== SISTEMA — Simula VALX (Protocolo VALORANT RPG) ===================== */
const ATTRS = ["AGI", "FOR", "INT", "PRE", "VIG"];
const ATTR_NOME = { AGI: "Agilidade", FOR: "Força", INT: "Intelecto", PRE: "Presença", VIG: "Vigor" };
// [perícia, atributo, regras]
const PERICIAS = [
  ["Acrobacia", "AGI", "carga"],
  ["Controle Remoto", "INT", "só treinada"],
  ["Artes", "PRE", "só treinada"],
  ["Atletismo", "FOR", ""],
  ["Atualidades", "INT", ""],
  ["Ciências", "INT", "só treinada"],
  ["Sabotagem", "AGI", "só treinada · carga · kit"],
  ["Diplomacia", "PRE", ""],
  ["Enganação", "PRE", ""],
  ["Fortitude", "VIG", ""],
  ["Furtividade", "AGI", "carga"],
  ["Iniciativa", "AGI", ""],
  ["Intimidação", "PRE", ""],
  ["Intuição", "PRE", ""],
  ["Investigação", "INT", ""],
  ["Luta", "FOR", ""],
  ["Medicina", "INT", "kit"],
  ["Ciência Radiante", "INT", "só treinada"],
  ["Percepção", "PRE", ""],
  ["Pilotagem", "AGI", "só treinada"],
  ["Pontaria", "AGI", ""],
  ["Profissão", "INT", "só treinada"],
  ["Reflexos", "AGI", ""],
  ["Comunicação", "PRE", ""],
  ["Sobrevivência", "INT", ""],
  ["Tática", "INT", "só treinada"],
  ["Tecnologia", "INT", "só treinada · kit"],
  ["Vontade", "PRE", ""]
];
const GRAUS = [
  [0, "—"],
  [5, "Treinado"],
  [10, "Veterano"],
  [15, "Expert"]
];

/* Lados do multiverso: cada agente é da Terra Alpha ou da Terra Ômega (f.lado). */
const LADOS = {
  Alpha: "Radianita abundante: +2 de Carga máxima.",
  Ômega: "Sobrevivente da crise: +3 de Foco máximo."
};

// Origem: [perícias treinadas, poder da origem]
const ORIGENS = {
  "Recruta do Protocolo": [["Tática", "Pontaria"], "Treino de Campo"],
  "Ex-Militar": [["Pontaria", "Tática"], "Disciplina de Quartel"],
  "Ex-Policial": [["Percepção", "Pontaria"], "Patrulha"],
  "Veterano de Guerra": [["Fortitude", "Sobrevivência"], "Calejado"],
  "Cientista da Kingdom": [["Ciências", "Ciência Radiante"], "Acesso ao Laboratório"],
  Engenheiro: [["Profissão", "Tecnologia"], "Ferramentas Favoritas"],
  Hacker: [["Tecnologia", "Investigação"], "Porta dos Fundos"],
  Mercenário: [["Iniciativa", "Intimidação"], "Contrato Fechado"],
  Contrabandista: [["Sabotagem", "Enganação"], "Rotas Clandestinas"],
  Piloto: [["Pilotagem", "Reflexos"], "Mãos no Manche"],
  Atleta: [["Acrobacia", "Atletismo"], "110%"],
  "Lutador de Rua": [["Luta", "Reflexos"], "Mão Pesada"],
  "Médico de Emergência": [["Intuição", "Medicina"], "Técnica Medicinal"],
  Caçador: [["Sobrevivência", "Percepção"], "Rastro Fresco"],
  Celebridade: [["Artes", "Diplomacia"], "Rosto Conhecido"],
  Jornalista: [["Atualidades", "Investigação"], "Fontes Confiáveis"],
  Espião: [["Furtividade", "Enganação"], "Identidade Falsa"],
  "Operador de Drones": [["Controle Remoto", "Tecnologia"], "Olhos no Céu"],
  "Radiante Desperto": [["Ciência Radiante", "Vontade"], "Faísca Radiante"],
  "Sobrevivente de Ômega": [["Vontade", "Sobrevivência"], "Cicatrizes da Crise"],
  "Agente Duplicado": [["Intuição", "Enganação"], "Rosto Espelhado"],
  Executivo: [["Diplomacia", "Profissão"], "Orçamento Aprovado"],
  Ativista: [["Comunicação", "Diplomacia"], "Voz do Povo"],
  "Gamer Profissional": [["Reflexos", "Comunicação"], "Mira Calibrada"]
};

/* Funções (no lugar das classes). mec: a mecânica especial da função
   ("atq" = gasta Carga para +ataque e dano; "perito" = gasta Carga para +dado num teste).
   circ: até que nível de habilidade a função usa em cada NR. kit: habilidades no começo e a cada quantos NR ganha mais uma. */
const CLASSES = {
  Duelista: {
    pv: 20,
    pvN: 4,
    pe: 3,
    peN: 3,
    san: 12,
    sanN: 3,
    fixasTxt: "Luta ou Pontaria, e Acrobacia ou Reflexos",
    escolhaFixa: [
      ["Luta", "Pontaria"],
      ["Acrobacia", "Reflexos"]
    ],
    fixas: [],
    livres: 1,
    prof: ["simples", "táticas", "leves"],
    grauTreino: 2,
    poder: "Entrada Agressiva",
    mec: "atq",
    mecNome: "Entrada Agressiva",
    circ: [
      [70, 3],
      [35, 2],
      [5, 1]
    ],
    kit: [2, 3],
    prog: {
      5: "Entrada agressiva (2 PC, +5)",
      10: "Habilidade de especialização",
      15: "Técnica de duelista",
      20: "Aumento de atributo",
      25: "Entrada agressiva (3 PC, +10)",
      30: "Técnica de duelista",
      35: "Grau de treinamento, habilidades de nível 2",
      40: "Habilidade de especialização",
      45: "Técnica de duelista",
      50: "Aumento de atributo, versatilidade",
      55: "Entrada agressiva (4 PC, +15)",
      60: "Técnica de duelista",
      65: "Habilidade de especialização",
      70: "Grau de treinamento, habilidades de nível 3",
      75: "Técnica de duelista",
      80: "Aumento de atributo",
      85: "Entrada agressiva (5 PC, +20)",
      90: "Técnica de duelista",
      95: "Aumento de atributo",
      99: "Habilidade de especialização"
    },
    trilhas: {
      "Ponta de Lança": ["Primeiro a Entrar", "Abrir Caminho", "Avanço Imparável", "Rei do Bombsite"],
      "Caçador de Abates": ["Mira na Cabeça", "Embalo", "Cadeia de Abates", "Ás"],
      Fantasma: ["Passos Leves", "Flanco Silencioso", "Pelas Costas", "Ninguém Viu"],
      Protagonista: ["Carga Rápida", "Pressão Total", "Ultimate Pronta", "Momento Decisivo"]
    },
    poderes: [
      "Armamento Pesado",
      "Artista Marcial",
      "Ataque de Oportunidade",
      "Combater com Duas Armas",
      "Duelo",
      "Dash Tático",
      "Incansável",
      "Jiggle Peek",
      "Pré-mira",
      "Reabastecer no Abate",
      "Saque Rápido",
      "Segurar o Gatilho",
      "Spray Controlado",
      "Tiro Certeiro",
      "Despertar Radiante",
      "Treinamento em Perícia"
    ]
  },
  Controlador: {
    pv: 14,
    pvN: 3,
    pe: 4,
    peN: 4,
    san: 18,
    sanN: 4,
    fixasTxt: "Tática e Ciência Radiante",
    escolhaFixa: [],
    fixas: ["Tática", "Ciência Radiante"],
    livres: 3,
    prof: ["simples", "leves"],
    grauTreino: 3,
    poder: "Domínio do Campo",
    mec: "circ",
    mecNome: "Domínio do Campo",
    circ: [
      [55, 3],
      [25, 2],
      [5, 1]
    ],
    kit: [3, 1],
    prog: {
      5: "Domínio do campo (habilidades de nível 1)",
      10: "Habilidade de especialização",
      15: "Técnica de controlador",
      20: "Aumento de atributo",
      25: "Domínio do campo (habilidades de nível 2)",
      30: "Técnica de controlador",
      35: "Grau de treinamento",
      40: "Habilidade de especialização",
      45: "Técnica de controlador",
      50: "Aumento de atributo, versatilidade",
      55: "Domínio do campo (habilidades de nível 3)",
      60: "Técnica de controlador",
      65: "Habilidade de especialização",
      70: "Grau de treinamento",
      75: "Técnica de controlador",
      80: "Aumento de atributo",
      85: "Domínio do campo (ultimate mais barata)",
      90: "Técnica de controlador",
      95: "Aumento de atributo",
      99: "Habilidade de especialização"
    },
    trilhas: {
      "Mestre das Fumaças": ["Fumaça Densa", "Fumaça Rápida", "Linhas Cortadas", "Céu Fechado"],
      Estrategista: ["Mapa Mental", "Leitura de Rodada", "Coordenação", "Comando de Partida"],
      Toxicologista: ["Corrosão", "Exposição Prolongada", "Área Negada", "Zona Morta"],
      "Andarilho das Sombras": ["Passo Curto", "Saída das Sombras", "Presença Difusa", "Salto Global"]
    },
    poderes: [
      "Afinidade de Vertente",
      "Callout Preciso",
      "Fumaça de Um Toque",
      "Habilidade Predileta",
      "Habilidade Potente",
      "Leitura de Mapa",
      "Molly no Pixel",
      "Mente Fria",
      "Post-plant",
      "Reserva de Carga",
      "Utilidade Extra",
      "Visão do Todo",
      "Despertar Radiante",
      "Treinamento em Perícia"
    ]
  },
  Iniciador: {
    pv: 16,
    pvN: 3,
    pe: 3,
    peN: 3,
    san: 16,
    sanN: 4,
    fixasTxt: "Percepção",
    escolhaFixa: [],
    fixas: ["Percepção"],
    livres: 5,
    prof: ["simples", "táticas", "leves"],
    grauTreino: 4,
    poder: "Leitura de Campo",
    mec: "perito",
    mecNome: "Leitura de Campo",
    circ: [
      [70, 3],
      [35, 2],
      [5, 1]
    ],
    kit: [2, 2],
    prog: {
      5: "Leitura de campo (2 PC, +1d6)",
      10: "Habilidade de especialização",
      15: "Técnica de iniciador",
      20: "Aumento de atributo",
      25: "Leitura de campo (3 PC, +1d8)",
      30: "Técnica de iniciador",
      35: "Grau de treinamento, habilidades de nível 2",
      40: "Habilidade de especialização",
      45: "Técnica de iniciador",
      50: "Aumento de atributo, versatilidade",
      55: "Leitura de campo (4 PC, +1d10)",
      60: "Técnica de iniciador",
      65: "Habilidade de especialização",
      70: "Grau de treinamento, habilidades de nível 3",
      75: "Técnica de iniciador",
      80: "Aumento de atributo",
      85: "Leitura de campo (5 PC, +1d12)",
      90: "Técnica de iniciador",
      95: "Aumento de atributo",
      99: "Habilidade de especialização"
    },
    trilhas: {
      Batedor: ["Rastro", "Varredura", "Marcar Alvo", "Nada Escapa"],
      "Quebra-Linhas": ["Clarão Calibrado", "Concussão", "Entrada Sincronizada", "Atordoar Tudo"],
      Domador: ["Companheiro", "Comando Rápido", "Matilha", "Vínculo Total"],
      Supressor: ["Interferência", "Pulso Prolongado", "Desligar", "Zona Nula"]
    },
    poderes: [
      "Balística Avançada",
      "Conhecimento Aplicado",
      "Flash para o Time",
      "Hacker de Campo",
      "Info Rápida",
      "Lineup",
      "Mãos Rápidas",
      "Mochila de Utilidades",
      "Movimento Tático",
      "Primeira Impressão",
      "Trade Garantido",
      "Despertar Radiante",
      "Treinamento em Perícia"
    ]
  },
  Sentinela: {
    pv: 18,
    pvN: 4,
    pe: 3,
    peN: 3,
    san: 16,
    sanN: 4,
    fixasTxt: "Tática, e Fortitude ou Vontade",
    escolhaFixa: [["Fortitude", "Vontade"]],
    fixas: ["Tática"],
    livres: 2,
    prof: ["simples", "táticas", "leves"],
    grauTreino: 3,
    poder: "Vigilância",
    mec: "perito",
    mecNome: "Vigilância",
    circ: [
      [70, 3],
      [35, 2],
      [5, 1]
    ],
    kit: [2, 2],
    prog: {
      5: "Vigilância (2 PC, +1d6)",
      10: "Habilidade de especialização",
      15: "Técnica de sentinela",
      20: "Aumento de atributo",
      25: "Vigilância (3 PC, +1d8)",
      30: "Técnica de sentinela",
      35: "Grau de treinamento, habilidades de nível 2",
      40: "Habilidade de especialização",
      45: "Técnica de sentinela",
      50: "Aumento de atributo, versatilidade",
      55: "Vigilância (4 PC, +1d10)",
      60: "Técnica de sentinela",
      65: "Habilidade de especialização",
      70: "Grau de treinamento, habilidades de nível 3",
      75: "Técnica de sentinela",
      80: "Aumento de atributo",
      85: "Vigilância (5 PC, +1d12)",
      90: "Técnica de sentinela",
      95: "Aumento de atributo",
      99: "Habilidade de especialização"
    },
    trilhas: {
      "Engenheiro de Defesa": ["Instalação Rápida", "Torreta Aprimorada", "Rede de Sensores", "Fortaleza"],
      Guardião: ["Mãos Curadoras", "Barreira Viva", "Proteger o Time", "Segunda Chance"],
      "Âncora do Bomb": ["Ficar no Bomb", "Ninguém Passa", "Retake", "Última Linha"],
      "Vigia de Flanco": ["Fio Atento", "Alarme Silencioso", "Emboscada", "Olhos em Tudo"]
    },
    poderes: [
      "Armamento Pesado",
      "Combate Defensivo",
      "Proteção Pesada",
      "Reflexos Defensivos",
      "Segurar Ângulo",
      "Sentido Tático",
      "Tanque de Guerra",
      "Tiro de Cobertura",
      "Utilidade Escondida",
      "Retomar Utilidade",
      "Paciência",
      "Despertar Radiante",
      "Treinamento em Perícia"
    ]
  }
};
const TRILHA_NEX = [10, 40, 65, 99];
const TIERS_ATQ = [
  [85, 5, 20],
  [55, 4, 15],
  [25, 3, 10],
  [5, 2, 5]
]; // NR, Carga, bônus
const TIERS_PERITO = [
  [85, 5, "1d12"],
  [55, 4, "1d10"],
  [25, 3, "1d8"],
  [5, 2, "1d6"]
];
const CIRC_OCULT = CLASSES.Controlador.circ;
// Custo em Carga de cada nível de habilidade. Nível 4 é a Ultimate: custa pontos de ultimate, não Carga.
const CUSTO_CIRCULO = { 1: 1, 2: 3, 3: 6, 4: 0 };
// Pontos de ultimate que a barra enche (cada ultimate pode pedir outro número em ULT_PONTOS).
const ULT_MAX = 7;
const ULT_EVENTOS = [
  ["Abate", 1],
  ["Ser derrubado", 1],
  ["Orbe de ultimate", 1],
  ["Objetivo da rodada", 1]
];

// Dons radiantes: [nome, vertente]
const PODERES_PARANORMAIS = [
  ["Afinidade Radiante", "—"],
  ["Aprender Habilidade", "—"],
  ["Resistir a <Vertente>", "—"],
  ["Interface Neural", "Tecnologia"],
  ["Visão Analítica", "Tecnologia"],
  ["Sobrecarga de Sistema", "Tecnologia"],
  ["Reflexo Cibernético", "Tecnologia"],
  ["Pés de Vento", "Fluxo"],
  ["Corpo Elétrico", "Fluxo"],
  ["Pele de Brasa", "Fluxo"],
  ["Maré Interior", "Fluxo"],
  ["Olhos da Noite", "Sombra"],
  ["Sombra Viva", "Sombra"],
  ["Passo Entre Mundos", "Sombra"],
  ["Sussurros", "Sombra"],
  ["Corpo Radiante", "Vida"],
  ["Regeneração", "Vida"],
  ["Laço com Criaturas", "Vida"],
  ["Fôlego Extra", "Vida"],
  ["Reserva Radiante", "Radianita"]
];

// Patentes (rank do Protocolo): [RR mínimo, nome, crédito, limite I, II, III, IV]
const PATENTES = [
  [0, "Ferro", "800 créditos", 2, 0, 0, 0],
  [10, "Bronze", "1.500 créditos", 2, 1, 0, 0],
  [25, "Prata", "2.400 créditos", 3, 1, 0, 0],
  [45, "Ouro", "3.000 créditos", 3, 2, 0, 0],
  [70, "Platina", "3.900 créditos", 3, 2, 1, 0],
  [100, "Diamante", "5.000 créditos", 3, 3, 1, 0],
  [140, "Ascendente", "6.500 créditos", 3, 3, 2, 1],
  [190, "Imortal", "9.000 créditos", 3, 3, 3, 1],
  [250, "Radiante", "Ilimitado", 3, 3, 3, 2]
];
const PP_EVENTOS = [
  ["Missão cumprida", 10],
  ["Informação extra recuperada", 2],
  ["Spike plantada ou desarmada", 3],
  ["Civil morto", -2],
  ["Agente do time derrubado de vez", -5]
];

/* Armas: nome, grupo, empunhadura, categoria, dano, crítico, alcance, tipo, espaços, ágil */
const TIPOS_DANO = [
  "Corte",
  "Impacto",
  "Perfuração",
  "Balístico",
  "Fogo",
  "Frio",
  "Eletricidade",
  "Químico",
  "Mental",
  "Vida",
  "Sombra",
  "Tecnologia",
  "Fluxo",
  "Radianita"
];
const TIPO_ARMA = { C: "Corte", I: "Impacto", P: "Perfuração", B: "Balístico" };
const ARMAS_LIVRO = [
  // Armas leves / secundárias
  ["Classic", "simples", "Fogo · leve", "0", "1d10", "19", "Curto", "B", 1, 0],
  ["Bandit", "simples", "Fogo · leve", "0", "1d12", "19", "Curto", "B", 1, 0],
  ["Shorty", "simples", "Fogo · leve", "0", "3d4", "x2", "Curto", "B", 1, 0],
  ["Frenzy", "simples", "Fogo · leve", "0", "2d6", "x2", "Curto", "B", 1, 0],
  ["Ghost", "simples", "Fogo · leve", "0", "1d12", "19", "Curto", "B", 1, 0],
  ["Sheriff", "simples", "Fogo · leve", "I", "2d8", "19/x3", "Médio", "B", 1, 0],
  // Submetralhadoras
  ["Stinger", "táticas", "Fogo · uma mão", "I", "2d6", "19", "Curto", "B", 1, 0],
  ["Spectre", "táticas", "Fogo · uma mão", "I", "2d6", "19/x3", "Curto", "B", 1, 0],
  // Escopetas
  ["Bucky", "táticas", "Fogo · duas mãos", "I", "4d6", "x3", "Curto", "B", 2, 0],
  ["Judge", "táticas", "Fogo · duas mãos", "II", "4d6", "x3", "Curto", "B", 2, 0],
  // Fuzis
  ["Bulldog", "táticas", "Fogo · duas mãos", "I", "2d8", "19/x3", "Médio", "B", 2, 0],
  ["Guardian", "táticas", "Fogo · duas mãos", "II", "2d10", "19/x3", "Longo", "B", 2, 0],
  ["Phantom", "táticas", "Fogo · duas mãos", "II", "2d10", "19/x3", "Médio", "B", 2, 0],
  ["Vandal", "táticas", "Fogo · duas mãos", "II", "2d10", "18/x3", "Médio", "B", 2, 0],
  ["Warden", "táticas", "Fogo · duas mãos", "II", "2d10", "19/x3", "Médio", "B", 2, 0],
  // Fuzis de precisão
  ["Marshal", "táticas", "Fogo · duas mãos", "I", "2d10", "19/x3", "Longo", "B", 2, 0],
  ["Outlaw", "táticas", "Fogo · duas mãos", "II", "3d10", "19/x3", "Longo", "B", 2, 0],
  ["Operator", "pesadas", "Fogo · duas mãos", "III", "4d10", "19/x4", "Longo", "B", 2, 0],
  // Metralhadoras / pesadas
  ["Ares", "pesadas", "Fogo · duas mãos", "II", "2d10", "19/x3", "Médio", "B", 2, 0],
  ["Odin", "pesadas", "Fogo · duas mãos", "II", "2d12", "19/x3", "Médio", "B", 2, 0],
  // Faca e corpo a corpo
  ["Faca Tática", "simples", "Corpo a corpo · leve", "0", "1d6", "19", "—", "C", 0, 1],
  ["Coronhada", "simples", "Corpo a corpo · leve", "—", "1d4/1d6", "x2", "—", "I", 0, 0],
  ["Ataque desarmado", "—", "Corpo a corpo · leve", "—", "1d3", "x2", "—", "I", 0, 0],
  ["Arma improvisada", "—", "Corpo a corpo · uma mão", "—", "1d6", "x2", "—", "I", 1, 0]
];
/* Categoria de cada arma, como no jogo (agrupa a lista de armas da ficha). */
const ARMA_CATEGORIA = {
  "Armas leves / secundárias": ["Classic", "Bandit", "Shorty", "Frenzy", "Ghost", "Sheriff"],
  Submetralhadoras: ["Stinger", "Spectre"],
  Escopetas: ["Bucky", "Judge"],
  Fuzis: ["Bulldog", "Guardian", "Phantom", "Vandal", "Warden"],
  "Fuzis de precisão": ["Marshal", "Operator", "Outlaw"],
  "Metralhadoras / pesadas": ["Ares", "Odin"],
  "Faca e corpo a corpo": ["Faca Tática", "Coronhada", "Ataque desarmado", "Arma improvisada"]
};
const MUNICOES = [
  ["Pente de pistola", "0", 1],
  ["Pente de submetralhadora", "0", 1],
  ["Pente de fuzil", "I", 1],
  ["Cartuchos", "I", 1],
  ["Munição de precisão", "I", 1],
  ["Cinto de metralhadora", "I", 1]
];
const PROTECOES = [
  ["Escudo leve", "0", 1, 3, 0],
  ["Escudo pesado", "I", 2, 5, 2],
  ["Escudo regenerativo", "II", 2, 4, 3],
  ["Barreira portátil", "I", 2, 2, 0]
]; // nome, cat, esp, defesa, RD
const ITENS_GERAIS = [
  ["Kit de perícia", "Acessórios", "0", 1],
  ["Rádio de comunicação", "Acessórios", "0", 1],
  ["Traje do Protocolo", "Acessórios", "I", 1],
  ["Granada de atordoamento", "Explosivos", "0", 1],
  ["Granada de fragmentação", "Explosivos", "I", 1],
  ["Granada de fumaça", "Explosivos", "0", 1],
  ["Granada incendiária", "Explosivos", "I", 1],
  ["Mina de proximidade", "Explosivos", "I", 1],
  ["Spike", "Itens operacionais", "II", 2],
  ["Kit de desarme", "Itens operacionais", "I", 1],
  ["Algemas de energia", "Itens operacionais", "0", 1],
  ["Arpéu", "Itens operacionais", "0", 1],
  ["Binóculos", "Itens operacionais", "0", 1],
  ["Bloqueador de sinal", "Itens operacionais", "I", 1],
  ["Kit de cura rápida", "Itens operacionais", "I", 1],
  ["Corda", "Itens operacionais", "0", 1],
  ["Lanterna tática", "Itens operacionais", "I", 1],
  ["Máscara de gás", "Itens operacionais", "0", 1],
  ["Mochila tática", "Itens operacionais", "I", 0],
  ["Óculos de visão térmica", "Itens operacionais", "I", 1],
  ["Drone de reconhecimento", "Itens operacionais", "I", 1],
  ["Pé de cabra", "Itens operacionais", "0", 1],
  ["Taser", "Itens operacionais", "I", 1],
  ["Traje antirradiação", "Itens operacionais", "I", 2],
  ["Célula de radianita", "Itens radiantes", "II", 1],
  ["Detector de radianita", "Itens radiantes", "II", 1],
  ["Âncora de portal", "Itens radiantes", "III", 1],
  ["Medidor de fenda", "Itens radiantes", "II", 1],
  ["Estabilizador Ômega", "Itens radiantes", "III", 1]
];
// Modificações (+1 categoria cada): [nome, para, efeito resumido em números]
const MODIFICACOES = [
  ["Lâmina balanceada", "corpo a corpo e disparo", "+2 em testes de ataque", { atk: 2 }],
  ["Fio serrilhado", "corpo a corpo e disparo", "+2 em rolagens de dano", { dmg: 2 }],
  ["Cano longo", "fogo", "+2 em testes de ataque", { atk: 2 }],
  ["Calibre pesado", "fogo", "+1 dado de dano", { dado: 1 }],
  ["Compensador", "fogo", "anula penalidade por rajadas", {}],
  ["Coronha leve", "fogo", "+5 para ocultar, −1 espaço", { esp: -1 }],
  ["Gatilho de cabelo", "fogo", "+2 na margem de ameaça", { marg: 2 }],
  ["Mira holográfica", "fogo", "+2 na margem de ameaça", { marg: 2 }],
  ["Luneta", "fogo", "aumenta o alcance", {}],
  ["Supressor", "fogo", "−10 a menos na penalidade de Furtividade", {}],
  ["Saque rápido", "fogo", "sacar é ação livre", {}],
  ["Mira térmica", "fogo", "ignora fumaça e camuflagem", {}],
  ["Ponta oca", "munição", "+1 no multiplicador de crítico", { mult: 1 }],
  ["Munição explosiva", "munição", "+2d6 de dano", { extra: "2d6" }],
  ["Antiexplosão", "proteção", "+5 contra efeitos de área", {}],
  ["Placas extras", "proteção", "RD 5, +1 espaço", { rd: 5, esp: 1 }],
  ["Reforçado", "proteção", "+2 Defesa, +1 espaço", { def: 2, esp: 1 }],
  ["Aprimorado", "acessório", "bônus da perícia vira +5", {}],
  ["Compacto", "acessório", "+5 para ocultar, −1 espaço", { esp: -1 }],
  ["Função adicional", "acessório", "+2 em uma perícia adicional", {}]
];
// Infusões de radianita (como as modificações, mas da vertente)
const MALDICOES = {
  arma: {
    Tecnologia: ["Rastreadora", "Sobrecarregada", "Inteligente"],
    Fluxo: ["Elétrica", "Incandescente", "Cinética"],
    Sombra: ["Silenciosa", "Sombria", "Drenante"],
    Vida: ["Vampírica", "Predadora", "Venenosa"]
  },
  proteção: {
    Tecnologia: ["Defletora", "Adaptativa", "Camuflada"],
    Fluxo: ["Voltaica", "Ágil"],
    Sombra: ["Espectral", "Repulsiva"],
    Vida: ["Regenerativa", "Viva"]
  },
  acessório: {
    Tecnologia: ["Processamento", "Foco Neural", "Mira Assistida"],
    Fluxo: ["Destreza", "Potência", "Velocidade"],
    Sombra: ["Carga Adicional"],
    Vida: ["Disposição", "Vitalidade", "Força Vital"],
    Varia: ["Proteção de Vertente"]
  }
};
// Relíquias radiantes: [nome, vertente]
const AMALDICOADOS = [
  ["Núcleo de Radianita Ômega", "Radianita"],
  ["Fragmento do Primeiro Evento", "Radianita"],
  ["Luvas de Faísca", "Fluxo"],
  ["Pena do Vendaval", "Fluxo"],
  ["Concha da Maré", "Fluxo"],
  ["Bateria Infinita", "Tecnologia"],
  ["Chip de Memória do Duplicado", "Tecnologia"],
  ["Visor de Varredura", "Tecnologia"],
  ["Máscara do Vazio", "Sombra"],
  ["Ampulheta Partida", "Sombra"],
  ["Lanterna Entre Mundos", "Sombra"],
  ["Semente Radiante", "Vida"],
  ["Coração de Radívoro", "Vida"],
  ["Frasco de Seiva", "Vida"],
  ["Âncora de Fenda", "Varia"]
];

/* Condições — efeitos resumidos */
const CONDICOES_LIVRO = {
  Abalado: "−1d20 em testes; de novo vira apavorado (pressão)",
  Agarrado: "desprevenido, imóvel, −1d20 em ataques, só armas leves (paralisia)",
  Alquebrado: "+1 PC no custo de habilidades e técnicas (mental)",
  Apavorado: "−2d20 em perícias e foge da fonte da pressão (pressão)",
  Asfixiado: "segura o fôlego por rodadas = Vigor; depois fica morrendo",
  Atordoado: "desprevenido e sem ações (concussão)",
  Caído: "−2d20 corpo a corpo, desloc. 1,5m, −5 Def. corpo a corpo, +5 Def. à distância",
  Cego: "desprevenido, lento, −2d20 em AGI/FOR, alvos com camuflagem total (clarão)",
  Confuso: "age ao acaso (1d6 no início do turno) (mental)",
  Debilitado: "−2d20 em AGI, FOR e VIG; de novo vira inconsciente",
  Desprevenido: "−5 na Defesa e −1d20 em Reflexos",
  Detectado: "revelado: inimigos sabem onde você está e você não tem camuflagem",
  Doente: "sob efeito de radiação ou doença",
  "Em chamas": "1d6 de fogo no início do turno; ação padrão apaga",
  Enjoado: "só uma ação padrão ou de movimento por rodada",
  Enredado: "lento, vulnerável, −1d20 em ataques (paralisia)",
  Envenenado: "efeito do veneno; dano recorrente se acumula",
  Esmorecido: "−2d20 em INT e PRE (mental)",
  Exausto: "debilitado, lento e vulnerável; de novo vira inconsciente (fadiga)",
  Fascinado: "−2d20 em Percepção, só observa (mental)",
  Fatigado: "fraco e vulnerável; de novo vira exausto (fadiga)",
  Fraco: "−1d20 em AGI, FOR e VIG; de novo vira debilitado",
  Frustrado: "−1d20 em INT e PRE; de novo vira esmorecido (mental)",
  Imóvel: "deslocamento 0 (paralisia)",
  Inconsciente: "indefeso e sem ações nem reações",
  Indefeso: "desprevenido, −10 na Defesa, falha em Reflexos",
  Lento: "deslocamento à metade, sem correr (paralisia)",
  Machucado: "menos da metade dos PV",
  Morrendo: "0 PV; mais de 3 rodadas morrendo na cena = morte",
  Ofuscado: "−1d20 em ataques e Percepção (clarão)",
  Paralisado: "imóvel e indefeso, só ações mentais (paralisia)",
  Pasmo: "sem ações (mental)",
  Suprimido: "não pode usar habilidades nem técnicas que gastam Carga (supressão)",
  Sangrando: "Vigor DT 20 no início do turno ou perde 1d6 PV",
  Surdo: "−2d20 em Iniciativa e Comunicação (sentidos)",
  Surpreendido: "desprevenido e sem ações",
  Vulnerável: "−5 na Defesa",
  "Em colapso": "Foco 0: o agente perde o controle; o mestre decide (pressão)"
};
const CONDICOES = Object.keys(CONDICOES_LIVRO);

/* Interlúdio */
const DESCANSO = [
  ["Precária", 0.5],
  ["Normal", 1],
  ["Confortável", 2],
  ["Base do Protocolo", 3]
];
const INTERLUDIO = [
  "Alimentar-se",
  "Dormir",
  "Treinar mira",
  "Revisar demo",
  "Manutenção",
  "Relaxar",
  "Planejar estratégia"
];
const DT_REF = [
  ["Fácil", 5],
  ["Média", 10],
  ["Difícil", 15],
  ["Desafiadora", 20],
  ["Formidável", 25],
  ["Heroica", 30],
  ["Quase impossível", 40]
];
const NEX_OPTS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99];
const ELEMENTOS = ["Tecnologia", "Fluxo", "Sombra", "Vida", "Radianita"];

/* Ameaças: nome, vertente, VD, Defesa, PV, Pressão (DT · dano mental), ataque principal [nome, dados d20, bônus, dano],
   atributos AGI FOR INT PRE VIG e, opcional, {res, vul, imu, notas}.
   Vertente vazia ("") = pessoa comum: entra como NPC (aba Pessoas). */
const AMEACAS = [
  // ---- Segurança e humanos ----
  [
    "Segurança da Kingdom",
    "",
    10,
    14,
    20,
    "",
    ["Pistola Classic", 1, 3, "1d10"],
    [1, 1, 1, 1, 1],
    { notas: "Guarda corporativo. Chama reforços (1 ação de movimento) se vir um intruso." }
  ],
  [
    "Soldado do Legião",
    "",
    20,
    16,
    30,
    "",
    ["Spectre", 2, 5, "2d6"],
    [2, 1, 1, 1, 2],
    { notas: "Mercenário bem pago. Joga granada de fumaça uma vez por cena para recuar." }
  ],
  [
    "Atirador de Elite Mercenário",
    "",
    40,
    18,
    40,
    "",
    ["Operator", 3, 10, "4d10"],
    [3, 1, 2, 1, 1],
    {
      notas:
        "Mira (movimento): o próximo tiro ganha +5 e ignora meia cobertura.\nRecua para outro ponto alto quando é visto."
    }
  ],
  [
    "Hacker do Mercado Negro",
    "",
    20,
    14,
    18,
    "",
    ["Taser", 2, 2, "1d6 eletricidade"],
    [2, 0, 3, 1, 1],
    {
      notas:
        "Invadir (padrão): desliga uma câmera, porta ou torreta em alcance médio (Tecnologia DT 20 para reverter)."
    }
  ],
  [
    "Executivo da Kingdom",
    "",
    5,
    12,
    12,
    "",
    ["Soco", 1, 0, "1d3"],
    [1, 0, 2, 3, 1],
    { notas: "Sabe de segredos da Kingdom. Tenta subornar (Diplomacia +10)." }
  ],
  [
    "Policial",
    "",
    10,
    14,
    20,
    "",
    ["Classic", 1, 5, "1d10"],
    [2, 2, 1, 1, 2],
    { notas: "Polícia local. Não sabe do Protocolo; chama reforços se a situação sair do controle." }
  ],
  [
    "Cão de Guarda",
    "",
    5,
    14,
    12,
    "",
    ["Mordida", 2, 3, "1d6+2"],
    [3, 2, 0, 1, 2],
    { notas: "Faro: +5 em Percepção para achar quem está escondido." }
  ],
  [
    "Cientista Ômega Desesperado",
    "",
    10,
    12,
    14,
    "",
    ["Pistola de dardos", 1, 2, "1d4 + Envenenado"],
    [1, 0, 3, 1, 1],
    { notas: "Veio da Terra Ômega atrás de radianita. Se render, conta onde a fenda está aberta." }
  ],
  // ---- Duas vertentes ----
  [
    "Radívoro Sombrio",
    "Vida e Sombra",
    60,
    22,
    110,
    "DT 20 · 3d6",
    ["Mordida da Fenda", 3, 12, "2d8+6"],
    [4, 2, 0, 2, 2],
    {
      res: "Vida 5; Sombra 5",
      vul: "Fluxo",
      notas: "Some numa sombra e reaparece até 9 m (movimento).\nCaça em dupla."
    }
  ],
  [
    "Sentinela da Fenda",
    "Tecnologia e Radianita",
    160,
    34,
    320,
    "DT 30 · 5d6",
    ["Raio de Contenção", 4, 18, "3d10+8"],
    [2, 3, 3, 2, 4],
    {
      res: "Balístico 10; Radianita 10",
      vul: "Eletricidade",
      imu: "Mental",
      notas:
        "Máquina da Terra Ômega que guarda as fendas.\nCampo de Contenção (padrão, 1×/cena): todos em 6 m ficam imóveis 1 rodada (Fortitude DT 30 evita)."
    }
  ],
  // ---- Tecnologia ----
  [
    "Drone de Vigilância",
    "Tecnologia",
    10,
    16,
    12,
    "",
    ["Pulso de Choque", 2, 0, "1d8 eletricidade"],
    [3, 0, 1, 0, 1],
    {
      res: "Mental",
      vul: "Eletricidade",
      imu: "condições mentais",
      notas: "Voo. Marca quem vê: o alvo fica detectado até o fim da próxima rodada."
    }
  ],
  [
    "Torreta Sentinela",
    "Tecnologia",
    20,
    18,
    30,
    "",
    ["Rajada", 2, 6, "2d6"],
    [0, 0, 0, 0, 3],
    {
      res: "Balístico 5",
      vul: "Eletricidade",
      imu: "Mental; condições mentais",
      notas: "Fixa no chão. Atira em quem entrar em alcance médio. Desliga se ficar suprimida."
    }
  ],
  [
    "Robô de Segurança Classe-K",
    "Tecnologia",
    60,
    24,
    110,
    "DT 15 · 2d6",
    ["Canhão de Pulso", 3, 12, "3d8 eletricidade"],
    [1, 4, 1, 0, 4],
    {
      res: "Balístico 10",
      vul: "Eletricidade",
      imu: "Mental",
      notas:
        "Escudo Frontal: RD 10 contra ataques pela frente.\nSobrecarga (1×/cena): explode ao chegar a 0 PV, 4d6 em 3 m (Reflexos DT 20 metade)."
    }
  ],
  [
    "Agente Ômega Sintético",
    "Tecnologia",
    120,
    30,
    220,
    "DT 25 · 4d6",
    ["Vandal Ômega", 4, 18, "2d10+10"],
    [3, 2, 3, 2, 3],
    {
      res: "Tecnologia 10",
      vul: "Fluxo",
      notas:
        "Cópia mecânica de um agente. Usa uma habilidade de nível 2 por rodada (1 PC fictício).\nAnalisar Padrão: depois de ser atacado 2 vezes pelo mesmo agente, ganha +5 na Defesa contra ele."
    }
  ],
  // ---- Fluxo ----
  [
    "Elemental de Radianita Instável",
    "Fluxo",
    40,
    19,
    70,
    "DT 15 · 3d6",
    ["Descarga", 3, 10, "2d8 eletricidade"],
    [3, 1, 0, 1, 3],
    {
      res: "Fluxo 10",
      vul: "Sombra",
      imu: "Eletricidade",
      notas:
        "Corpo de energia. Quem o toca sofre 1d6 de eletricidade.\nExplode ao morrer: 3d6 de fogo em 3 m."
    }
  ],
  [
    "Fera da Tempestade",
    "Fluxo",
    100,
    26,
    200,
    "DT 20 · 4d6",
    ["Garra Elétrica", 3, 15, "2d10+5 eletricidade"],
    [4, 3, 0, 2, 3],
    { res: "Fluxo 10", vul: "Vida", notas: "Velocidade 18 m. Investida: anda e ataca na mesma ação." }
  ],
  [
    "Colosso de Maré",
    "Fluxo",
    180,
    32,
    380,
    "DT 25 · 6d6",
    ["Onda Esmagadora", 4, 20, "3d10+10 impacto"],
    [1, 5, 0, 2, 5],
    {
      res: "Fluxo 15; Fogo",
      vul: "Eletricidade",
      notas:
        "Muralha d'Água (movimento): cria uma parede de 6 m que bloqueia visão e tiros até o próximo turno."
    }
  ],
  // ---- Sombra ----
  [
    "Eco do Vazio",
    "Sombra",
    20,
    17,
    40,
    "DT 15 · 2d6",
    ["Toque Frio", 2, 5, "1d8+3 frio"],
    [2, 1, 1, 2, 1],
    {
      res: "Sombra 5; Balístico 5",
      vul: "Fluxo",
      notas: "Some em fumaças e sombras: +10 em Furtividade nelas."
    }
  ],
  [
    "Rastejador Dimensional",
    "Sombra",
    80,
    23,
    150,
    "DT 20 · 4d6",
    ["Mordida da Fenda", 3, 15, "2d10+8"],
    [3, 2, 1, 2, 2],
    {
      res: "Sombra 10",
      vul: "Fluxo",
      notas: "Passo da Fenda (movimento): teleporta até 9 m para uma sombra que veja."
    }
  ],
  [
    "Senhor das Sombras Ômega",
    "Sombra",
    260,
    40,
    600,
    "DT 35 · 8d6",
    ["Lâmina Espectral (2×)", 5, 28, "3d8+15 frio"],
    [4, 3, 4, 5, 3],
    {
      res: "Sombra 20; Balístico 10",
      vul: "Fluxo",
      imu: "Cego; Ofuscado",
      notas:
        "Paranoia em Massa (padrão, 1×/rodada): todos em 9 m ficam cegos 1 rodada (Reflexos DT 30 evita).\nSalto Sombrio: no fim do turno, pode surgir em qualquer sombra da cena."
    }
  ],
  // ---- Vida ----
  [
    "Radívoro",
    "Vida",
    20,
    16,
    45,
    "DT 15 · 2d6",
    ["Mordida", 2, 5, "1d8+5"],
    [3, 2, 0, 1, 2],
    {
      res: "Vida 5",
      vul: "Fluxo",
      notas: "Fareja radianita: sente agentes com habilidades até 18 m.\nCaça em bando (3 a 6)."
    }
  ],
  [
    "Radívoro Alfa",
    "Vida",
    100,
    25,
    220,
    "DT 20 · 4d6",
    ["Mandíbula", 4, 15, "2d10+10"],
    [3, 4, 0, 2, 4],
    {
      res: "Vida 10",
      vul: "Fluxo",
      notas:
        "Uivo (movimento, 1×/cena): radívoros aliados ganham +1d20 em ataques por 1 rodada.\nDevorar radianita: ao derrubar um agente, recupera 20 PV."
    }
  ],
  [
    "Mutante da Fenda",
    "Vida",
    60,
    21,
    120,
    "DT 20 · 3d6",
    ["Garras Ácidas", 3, 10, "2d6+6 químico"],
    [2, 3, 0, 1, 3],
    { res: "Químico", vul: "Fluxo", notas: "Regeneração 5 por rodada (fogo interrompe)." }
  ],
  [
    "Matriarca Radívora",
    "Vida",
    300,
    42,
    800,
    "DT 35 · 8d6",
    ["Ferrão", 5, 30, "4d12+20"],
    [3, 6, 1, 3, 6],
    {
      res: "Vida 20; Balístico 10",
      vul: "Fluxo",
      imu: "Envenenado",
      notas:
        "Ninhada (completa, 1×/cena): surgem 1d4+1 Radívoros.\nCarapaça de Radianita: RD 10 até levar um ataque de Fluxo."
    }
  ],
  // ---- Radianita ----
  [
    "Anomalia Radiante",
    "Radianita",
    140,
    30,
    300,
    "DT 30 · 6d6",
    ["Pulso Puro", 4, 20, "3d10+10"],
    [3, 2, 3, 3, 3],
    {
      res: "dano 10",
      vul: "",
      imu: "condições",
      notas:
        "Nasce onde a fenda entre Alpha e Ômega rasga.\nDistorção (reação): reduz à metade o dano de uma habilidade."
    }
  ],
  [
    "O Espelho (Ômega Corrompido)",
    "Radianita",
    350,
    50,
    1200,
    "DT 40 · 10d6",
    ["Ataque Espelhado (2×)", 6, 35, "4d10+25"],
    [5, 5, 5, 5, 5],
    {
      res: "dano 20",
      imu: "Radianita; desprevenido",
      notas:
        "Copia uma habilidade que um agente usou na última rodada e a usa como se fosse dele.\nSó cai de vez se a fenda que o alimenta for fechada."
    }
  ]
];

/* Habilidades (o kit do agente): nome, vertente, nível (1–3; 4 = Ultimate), execução, alcance, alvo, duração,
   resistência, dado, forma Ampliada [Carga a mais, dado, requisito], forma Máxima [...], tipo ("dano", "cura" ou "")
   Ultimate: não gasta Carga, gasta a barra de ultimate (ULT_PONTOS diz quantos pontos; o resto pede ULT_MAX). */
const RITUAIS_LIVRO = [
  // ===== Tecnologia =====
  [
    "Drone de Reconhecimento",
    "Tecnologia",
    1,
    "padrão",
    "médio",
    "drone",
    "sustentada",
    "",
    "",
    [2, "", "nível 2"],
    null,
    ""
  ],
  [
    "Fio-Armadilha",
    "Tecnologia",
    1,
    "movimento",
    "curto",
    "1 fio entre 2 paredes",
    "cena",
    "Reflexos anula",
    "1d6",
    [2, "2d6", "nível 2"],
    null,
    "dano"
  ],
  ["Câmera Espiã", "Tecnologia", 1, "movimento", "médio", "1 câmera", "cena", "", "", null, null, ""],
  [
    "Carga Explosiva",
    "Tecnologia",
    1,
    "padrão",
    "curto",
    "área de 3 m",
    "instantânea",
    "Reflexos reduz",
    "2d6",
    [2, "3d6", "nível 2"],
    [5, "5d6", "nível 3"],
    "dano"
  ],
  [
    "Granada de Fragmentação",
    "Tecnologia",
    2,
    "padrão",
    "médio",
    "área de 6 m",
    "instantânea",
    "Reflexos reduz",
    "4d6",
    [3, "6d6", "nível 3"],
    null,
    "dano"
  ],
  [
    "Torreta Automática",
    "Tecnologia",
    2,
    "padrão",
    "curto",
    "1 torreta",
    "cena",
    "",
    "2d6",
    [3, "3d6", "nível 3"],
    null,
    "dano"
  ],
  [
    "Robô de Alarme",
    "Tecnologia",
    2,
    "movimento",
    "curto",
    "1 robô",
    "cena",
    "Reflexos anula",
    "",
    null,
    null,
    ""
  ],
  [
    "Flecha Rastreadora",
    "Tecnologia",
    2,
    "padrão",
    "longo",
    "área de 9 m",
    "1 rodada",
    "",
    "",
    [2, "", "nível 3"],
    null,
    ""
  ],
  [
    "Pulso Supressor",
    "Tecnologia",
    3,
    "padrão",
    "médio",
    "área de 6 m",
    "2 rodadas",
    "Vontade anula",
    "",
    [4, "", "Ultimate pronta"],
    null,
    ""
  ],
  [
    "Nanoenxame",
    "Tecnologia",
    3,
    "padrão",
    "médio",
    "área de 3 m",
    "sustentada",
    "Reflexos reduz",
    "4d8",
    [4, "6d8", ""],
    null,
    "dano"
  ],
  // ===== Fluxo =====
  [
    "Impulso",
    "Fluxo",
    1,
    "movimento",
    "pessoal",
    "você",
    "instantânea",
    "",
    "",
    [2, "", "nível 2"],
    null,
    ""
  ],
  ["Corrente Ascendente", "Fluxo", 1, "movimento", "pessoal", "você", "instantânea", "", "", null, null, ""],
  [
    "Bola Curva",
    "Fluxo",
    1,
    "padrão",
    "curto",
    "área de 6 m",
    "instantânea",
    "Reflexos anula",
    "",
    [2, "", "nível 2"],
    null,
    ""
  ],
  [
    "Labareda",
    "Fluxo",
    1,
    "padrão",
    "médio",
    "parede de 9 m",
    "2 rodadas",
    "Reflexos reduz",
    "1d8 fogo",
    [2, "2d8 fogo", "nível 2"],
    [5, "4d8 fogo", "nível 3"],
    "dano"
  ],
  [
    "Parede d'Água",
    "Fluxo",
    2,
    "padrão",
    "médio",
    "parede de 12 m",
    "2 rodadas",
    "Fortitude parcial",
    "",
    [3, "", "nível 3"],
    null,
    ""
  ],
  [
    "Ricochete Elétrico",
    "Fluxo",
    2,
    "padrão",
    "médio",
    "até 2 seres",
    "instantânea",
    "Fortitude parcial",
    "2d8 eletricidade",
    [3, "4d8 eletricidade", "nível 3"],
    null,
    "dano"
  ],
  [
    "Mãos Quentes",
    "Fluxo",
    2,
    "padrão",
    "curto",
    "área de 3 m",
    "2 rodadas",
    "Reflexos reduz",
    "3d6 fogo",
    [3, "5d6 fogo", "nível 3"],
    null,
    "dano"
  ],
  ["Via Expressa", "Fluxo", 2, "movimento", "médio", "corredor de 12 m", "1 rodada", "", "", null, null, ""],
  [
    "Poço Gravitacional",
    "Fluxo",
    3,
    "padrão",
    "longo",
    "área de 6 m",
    "instantânea",
    "Fortitude parcial",
    "3d6",
    [4, "5d6", ""],
    null,
    "dano"
  ],
  [
    "Maré Revolta",
    "Fluxo",
    3,
    "padrão",
    "médio",
    "área de 9 m",
    "instantânea",
    "Fortitude anula",
    "",
    null,
    null,
    ""
  ],
  // ===== Sombra =====
  [
    "Manto Sombrio",
    "Sombra",
    1,
    "padrão",
    "longo",
    "esfera de 6 m",
    "3 rodadas",
    "",
    "",
    [2, "", "nível 2"],
    null,
    ""
  ],
  [
    "Paranoia",
    "Sombra",
    1,
    "padrão",
    "médio",
    "linha de 15 m",
    "instantânea",
    "Reflexos anula",
    "",
    [2, "", "nível 2"],
    null,
    ""
  ],
  ["Passos Tenebrosos", "Sombra", 1, "movimento", "médio", "você", "instantânea", "", "", null, null, ""],
  [
    "Passos Falsos",
    "Sombra",
    1,
    "movimento",
    "médio",
    "1 cópia sonora",
    "1 rodada",
    "Percepção anula",
    "",
    null,
    null,
    ""
  ],
  [
    "Olhar Voraz",
    "Sombra",
    2,
    "movimento",
    "curto",
    "1 olho",
    "2 rodadas",
    "Reflexos parcial",
    "",
    [3, "", "nível 3"],
    null,
    ""
  ],
  [
    "Espreitador",
    "Sombra",
    2,
    "padrão",
    "médio",
    "1 ser",
    "instantânea",
    "Vontade parcial",
    "",
    null,
    null,
    ""
  ],
  [
    "Agonia",
    "Sombra",
    2,
    "padrão",
    "médio",
    "área de 6 m",
    "instantânea",
    "Vontade parcial",
    "2d6 mental",
    [3, "4d6 mental", "nível 3"],
    null,
    "dano"
  ],
  ["Distorção Dimensional", "Sombra", 3, "completa", "pessoal", "você", "2 rodadas", "", "", null, null, ""],
  [
    "Assombrar",
    "Sombra",
    3,
    "padrão",
    "longo",
    "área de 9 m",
    "instantânea",
    "Vontade parcial",
    "",
    [4, "", ""],
    null,
    ""
  ],
  // ===== Vida =====
  [
    "Orbe de Cura",
    "Vida",
    1,
    "padrão",
    "toque",
    "1 ser",
    "instantânea",
    "",
    "2d8+2",
    [2, "3d8+4", "nível 2"],
    [5, "5d8+6", "nível 3"],
    "cura"
  ],
  [
    "Regeneração",
    "Vida",
    1,
    "padrão",
    "curto",
    "aliados em 6 m",
    "instantânea",
    "",
    "1d8+2",
    [2, "2d8+3", "nível 2"],
    null,
    "cura"
  ],
  [
    "Orbe de Lentidão",
    "Vida",
    1,
    "padrão",
    "médio",
    "área de 6 m",
    "2 rodadas",
    "Fortitude parcial",
    "",
    null,
    null,
    ""
  ],
  ["Fôlego", "Vida", 1, "movimento", "pessoal", "você", "2 rodadas", "", "", null, null, ""],
  [
    "Predador",
    "Vida",
    2,
    "padrão",
    "médio",
    "1 criatura guiada",
    "sustentada",
    "Reflexos anula",
    "1d8",
    [3, "2d8", "nível 3"],
    null,
    "dano"
  ],
  [
    "Devorar",
    "Vida",
    2,
    "movimento",
    "pessoal",
    "você",
    "instantânea",
    "",
    "3d8",
    [3, "5d8", "nível 3"],
    null,
    "cura"
  ],
  [
    "Orbe de Barreira",
    "Vida",
    2,
    "padrão",
    "médio",
    "parede de 9 m",
    "cena",
    "",
    "",
    [3, "", "nível 3"],
    null,
    ""
  ],
  [
    "Nuvem Venenosa",
    "Vida",
    2,
    "padrão",
    "médio",
    "esfera de 6 m",
    "sustentada",
    "Fortitude reduz",
    "2d4 químico",
    [3, "4d4 químico", "nível 3"],
    null,
    "dano"
  ],
  [
    "Cortina Tóxica",
    "Vida",
    3,
    "padrão",
    "longo",
    "parede de 18 m",
    "sustentada",
    "Fortitude reduz",
    "3d6 químico",
    [4, "5d6 químico", ""],
    null,
    "dano"
  ],
  [
    "Enxame Vivo",
    "Vida",
    3,
    "padrão",
    "médio",
    "área de 6 m",
    "2 rodadas",
    "Reflexos parcial",
    "4d6",
    [4, "6d6", ""],
    null,
    "dano"
  ],
  // ===== Radianita =====
  [
    "Pulso Radiante",
    "Radianita",
    1,
    "padrão",
    "curto",
    "1 ser",
    "instantânea",
    "Fortitude reduz",
    "2d6",
    [2, "3d6", "nível 2"],
    [5, "5d6", "nível 3"],
    "dano"
  ],
  ["Âncora de Fenda", "Radianita", 2, "movimento", "médio", "1 âncora", "cena", "", "", null, null, ""],
  ["Escudo de Radianita", "Radianita", 2, "reação", "pessoal", "você", "instantânea", "", "", null, null, ""],
  [
    "Fenda Instável",
    "Radianita",
    3,
    "padrão",
    "médio",
    "área de 6 m",
    "instantânea",
    "Vontade parcial",
    "4d8",
    [5, "6d8", ""],
    null,
    "dano"
  ],
  // ===== Ultimates (nível 4) =====
  [
    "Tempestade de Lâminas",
    "Fluxo",
    4,
    "movimento",
    "médio",
    "5 lâminas",
    "cena",
    "",
    "2d8",
    [0, "3d8", "NR 40%"],
    [0, "4d8", "NR 75%"],
    "dano"
  ],
  [
    "Lança-Foguetes",
    "Tecnologia",
    4,
    "padrão",
    "longo",
    "área de 6 m",
    "instantânea",
    "Reflexos reduz",
    "8d6",
    [0, "10d6", "NR 40%"],
    [0, "14d6", "NR 75%"],
    "dano"
  ],
  ["Renascimento", "Fluxo", 4, "padrão", "pessoal", "você", "2 rodadas", "", "", null, null, ""],
  ["Imperatriz", "Sombra", 4, "livre", "pessoal", "você", "cena", "", "", null, null, ""],
  [
    "Ataque Orbital",
    "Tecnologia",
    4,
    "completa",
    "extremo",
    "área de 6 m",
    "2 rodadas",
    "Reflexos reduz",
    "6d8",
    [0, "8d8", "NR 40%"],
    [0, "10d8", "NR 75%"],
    "dano"
  ],
  ["Salto das Sombras", "Sombra", 4, "completa", "ilimitado", "você", "instantânea", "", "", null, null, ""],
  [
    "Poço Peçonhento",
    "Vida",
    4,
    "completa",
    "pessoal",
    "área de 9 m",
    "sustentada",
    "Fortitude reduz",
    "3d6 químico",
    [0, "4d6 químico", "NR 40%"],
    null,
    "dano"
  ],
  [
    "Fúria do Caçador",
    "Tecnologia",
    4,
    "completa",
    "extremo",
    "linha de 60 m",
    "instantânea",
    "Reflexos reduz",
    "6d10",
    [0, "8d10", "NR 40%"],
    null,
    "dano"
  ],
  [
    "Onda Trovão",
    "Fluxo",
    4,
    "padrão",
    "longo",
    "cone de 18 m",
    "instantânea",
    "Fortitude parcial",
    "",
    null,
    null,
    ""
  ],
  [
    "Comando Nulo",
    "Tecnologia",
    4,
    "padrão",
    "pessoal",
    "esfera de 18 m",
    "3 rodadas",
    "Vontade anula",
    "",
    null,
    null,
    ""
  ],
  [
    "Ressurreição",
    "Vida",
    4,
    "completa",
    "toque",
    "1 aliado caído",
    "instantânea",
    "",
    "",
    null,
    null,
    "cura"
  ],
  [
    "Bloqueio Total",
    "Tecnologia",
    4,
    "completa",
    "médio",
    "esfera de 15 m",
    "3 rodadas",
    "",
    "",
    null,
    null,
    ""
  ],
  [
    "Assalto Neural",
    "Tecnologia",
    4,
    "padrão",
    "toque",
    "1 corpo inimigo",
    "instantânea",
    "",
    "",
    null,
    null,
    ""
  ],
  ["Véu da Noite", "Sombra", 4, "padrão", "pessoal", "você", "cena", "", "", null, null, ""],
  ["Ainda Não Morri", "Vida", 4, "reação", "pessoal", "você", "2 rodadas", "", "", null, null, ""],
  ["Contrato", "Radianita", 4, "padrão", "médio", "1 ser", "até um cair", "", "", null, null, ""],
  [
    "Suspensão",
    "Fluxo",
    4,
    "padrão",
    "médio",
    "área de 6 m",
    "1 rodada",
    "Fortitude anula",
    "",
    null,
    null,
    ""
  ],
  [
    "Sobrecarga Total",
    "Fluxo",
    4,
    "livre",
    "pessoal",
    "você",
    "cena",
    "",
    "2d6 eletricidade",
    [0, "3d6 eletricidade", "NR 40%"],
    null,
    "dano"
  ],
  ["Evolução", "Radianita", 4, "livre", "pessoal", "você", "cena", "", "", null, null, ""],
  [
    "Tour de Force",
    "Tecnologia",
    4,
    "movimento",
    "longo",
    "você",
    "cena",
    "",
    "4d10",
    [0, "5d10", "NR 40%"],
    null,
    "dano"
  ]
];
// Pontos de ultimate de cada Ultimate (as que não estão aqui pedem ULT_MAX)
const ULT_PONTOS = {
  "Tempestade de Lâminas": 8,
  "Lança-Foguetes": 8,
  Renascimento: 6,
  Imperatriz: 6,
  "Ataque Orbital": 7,
  "Salto das Sombras": 7,
  "Poço Peçonhento": 9,
  "Fúria do Caçador": 8,
  "Onda Trovão": 8,
  "Comando Nulo": 7,
  Ressurreição: 8,
  "Bloqueio Total": 9,
  "Assalto Neural": 6,
  "Véu da Noite": 7,
  "Ainda Não Morri": 8,
  Contrato: 8,
  Suspensão: 8,
  "Sobrecarga Total": 7,
  Evolução: 8,
  "Tour de Force": 8
};
