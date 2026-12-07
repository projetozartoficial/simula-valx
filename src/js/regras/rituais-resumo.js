"use strict";
/* Uma frase do que cada habilidade do kit faz (mostrada no cartão da habilidade e ao aprender). */
const RITUAL_RESUMO = {
  // Tecnologia
  "Drone de Reconhecimento":
    "Você pilota um drone voador: enquanto sustenta, vê pelo drone e pode marcar 1 ser (fica detectado). Ampliada: o drone dispara um dardo que revela todos em 6 m.",
  "Fio-Armadilha":
    "Um fio invisível entre duas paredes. Quem passa leva o dano, fica detectado e lento por 1 rodada (Reflexos evita).",
  "Câmera Espiã":
    "Gruda uma câmera numa parede. Você vê por ela com uma ação de movimento e pode marcar quem estiver à vista.",
  "Carga Explosiva":
    "Arremessa uma carga que explode e empurra você ou os alvos 3 m. Use em você mesmo para um salto explosivo.",
  "Granada de Fragmentação":
    "Explode em quatro estilhaços: dano na área e quem falhar em Reflexos fica caído.",
  "Torreta Automática":
    "Instala uma torreta que atira (Pontaria +5) no primeiro inimigo que entrar no alcance médio a cada rodada.",
  "Robô de Alarme": "Um robô vigia a área; quem entrar em 6 m fica vulnerável por 2 rodadas e detectado.",
  "Flecha Rastreadora":
    "Atira uma flecha que pulsa duas vezes: todos na área ficam detectados até o fim da rodada. Ampliada: pulsa três vezes.",
  "Pulso Supressor":
    "Uma onda que deixa suprimidos todos os inimigos na área (Vontade evita): sem habilidades por 2 rodadas.",
  Nanoenxame: "Granadas escondidas no chão. Ao ativar, causam dano por rodada a quem ficar na área.",
  // Fluxo
  Impulso:
    "Você dispara 9 m numa direção sem provocar ataques de oportunidade. Ampliada: 15 m e +5 na Defesa até o próximo turno.",
  "Corrente Ascendente": "Uma rajada de vento te ergue até 6 m de altura; pode planar caindo devagar.",
  "Bola Curva":
    "Um clarão que faz curva e explode atrás da quina: quem olhar fica cego por 1 rodada (Reflexos evita).",
  Labareda:
    "Uma parede de fogo que bloqueia visão. Quem atravessa leva dano; você recupera 1d6 PV se ficar nela.",
  "Parede d'Água":
    "Uma parede de água corrente que corta visão; quem atravessa fica lento (Fortitude evita).",
  "Ricochete Elétrico":
    "Um raio que salta entre até dois inimigos. Quem falhar em Fortitude fica atordoado até o fim do próximo turno.",
  "Mãos Quentes":
    "Uma bola de fogo que cobre o chão em chamas: inimigos levam dano, você se cura na mesma quantidade.",
  "Via Expressa":
    "Duas paredes de energia em linha reta que cortam visão; você e aliados correm o dobro dentro delas.",
  "Poço Gravitacional": "Uma estrela que suga todos na área para o centro e os deixa vulneráveis.",
  "Maré Revolta":
    "Uma onda que atravessa paredes e deixa atordoados todos na área que falharem em Fortitude.",
  // Sombra
  "Manto Sombrio":
    "Uma esfera de fumaça escura que bloqueia toda a visão de dentro para fora e de fora para dentro.",
  Paranoia:
    "Uma sombra atravessa paredes em linha: todos atingidos ficam cegos e surdos por 1 rodada (Reflexos evita).",
  "Passos Tenebrosos": "Você some e reaparece num ponto à vista em alcance médio no fim do turno.",
  "Passos Falsos":
    "Cria passos falsos que andam sozinhos; inimigos acham que você está lá (Percepção evita).",
  "Olhar Voraz": "Um olho flutuante que deixa ofuscados todos que olham para ele. Destruído com 1 tiro.",
  Espreitador: "Uma criatura de pesadelo corre até o alvo mais próximo e o deixa ofuscado e detectado.",
  Agonia: "Um pulso de pesadelo: quem falhar em Vontade sofre o dano e fica surdo e lento por 2 rodadas.",
  "Distorção Dimensional":
    "Você entra noutra dimensão: invisível e imune a dano, mas não ataca. Sai quando quiser.",
  Assombrar:
    "Um olho de sombra cai do céu e revela todos na área (ficam detectados) e marca o caminho deles.",
  // Vida
  "Orbe de Cura": "Cura um aliado ou você mesmo. Curar outra pessoa dá +2 de cura.",
  Regeneração: "Uma onda verde cura todos os aliados em 6 m (você não).",
  "Orbe de Lentidão": "Um campo de cristal que deixa lentos todos na área (Fortitude reduz para 1 rodada).",
  Fôlego: "Você ganha +3 m de deslocamento e +1 ação de movimento por 2 rodadas.",
  Predador:
    "Uma criatura (lobo, bichinho ou falcão) que você guia; ao alcançar alguém, morde e deixa atordoado (Reflexos evita).",
  Devorar:
    "Consome uma alma (de um inimigo que você derrubou na cena) e recupera PV, podendo passar do máximo até +25.",
  "Orbe de Barreira": "Ergue uma muralha de cristal com 60 PV que bloqueia passagem e tiros.",
  "Nuvem Venenosa": "Uma nuvem tóxica que bloqueia visão e deixa vulneráveis os que ficam nela.",
  "Cortina Tóxica":
    "Uma cortina enorme de gás que corta o mapa ao meio; quem atravessa fica vulnerável e leva dano.",
  "Enxame Vivo": "Criaturas que explodem em esporos: dano e quem falhar fica cego por 1 rodada.",
  // Radianita
  "Pulso Radiante": "Um disparo de radianita pura nas mãos.",
  "Âncora de Fenda": "Fixa uma âncora; depois, com uma ação de movimento, teleporta para ela.",
  "Escudo de Radianita": "Reação a um ataque: RD igual a 5 × nível da habilidade contra aquele golpe.",
  "Fenda Instável": "Rasga a fenda entre Alpha e Ômega: dano e quem falhar em Vontade fica confuso 1 rodada.",
  // Ultimates
  "Tempestade de Lâminas":
    "Cinco facas flutuantes. A cada rodada, faça um ataque de Pontaria com cada uma que quiser (dano por faca); abater recarrega todas.",
  "Lança-Foguetes": "Um foguete devastador que explode numa área enorme.",
  Renascimento:
    "Marca onde você está. Por 2 rodadas, se cair ou o tempo acabar, você volta ali com PV cheios.",
  Imperatriz: "Fúria radiante: +2d20 em Pontaria, +5 em dano e Devorar sem custo até o fim da cena.",
  "Ataque Orbital": "Um laser do céu que causa o dano no começo de cada um dos seus 2 turnos.",
  "Salto das Sombras": "Você se teleporta para qualquer ponto do mapa da cena.",
  "Poço Peçonhento":
    "Uma cúpula de gás à sua volta: inimigos dentro ficam vulneráveis, cegos para fora e levam dano por rodada.",
  "Fúria do Caçador":
    "Até três rajadas de energia que atravessam paredes em linha reta e revelam quem acertam.",
  "Onda Trovão": "Um terremoto em cone que deixa todos atordoados e caídos (Fortitude reduz para só caídos).",
  "Comando Nulo":
    "Você fica sobrecarregado: todos os inimigos em 18 m ficam suprimidos. Se cair, um aliado pode te reerguer.",
  Ressurreição: "Um aliado que caiu nesta cena volta à luta com metade dos PV.",
  "Bloqueio Total":
    "Um dispositivo que, se não for destruído (60 PV) em 3 rodadas, deixa todos os inimigos na área imóveis.",
  "Assalto Neural": "Revela a localização de todos os inimigos vivos (detectados) por 2 rodadas.",
  "Véu da Noite": "Um olho que marca inimigos. Com uma reação, revela e deixa surdo quem foi marcado.",
  "Ainda Não Morri":
    "Ao cair, você volta com 30 PV temporários. Se não ajudar a derrubar um inimigo em 2 rodadas, cai de novo.",
  Contrato: "Você e o alvo vão para uma arena só de vocês dois até um cair. Ninguém de fora interfere.",
  Suspensão: "Um comando que faz levitar todos na área: ficam indefesos por 1 rodada (Fortitude evita).",
  "Sobrecarga Total":
    "Até o fim da cena: deslocamento dobrado e um raio elétrico como ataque (Pontaria) com o dado da habilidade.",
  Evolução:
    "Até o fim da cena: imune a dano de habilidades (só armas te ferem), +1 ataque por rodada e cura 10 PV fora de combate.",
  "Tour de Force":
    "Um fuzil de precisão radiante: ataques de Pontaria com o dado da habilidade. Abater cria um campo lento de 6 m."
};
