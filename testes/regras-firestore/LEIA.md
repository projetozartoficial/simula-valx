# Teste das regras do Firestore (emulador)

Ataca as regras de `firestore.rules` (painel do mestre, ficha de outra pessoa, virar mestre, adivinhar a
senha da mesa, listar mesas privadas, falar como o mestre) num banco de mentira, no seu computador.
Não toca no Firebase de verdade.

Precisa de Node 18+ e Java 11+. Nesta pasta:

```
npm install
npm test
```

O `npm test` liga o emulador do Firestore, roda `teste.mjs` e desliga. No fim aparece
"Tudo certo" ou quais ataques passaram.
