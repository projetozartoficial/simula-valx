// Ataques contra as regras do Firestore do Simula VALX, no emulador (nada toca o banco de verdade).
// Cada linha tenta uma coisa que o site NÃO pode deixar (ou que precisa deixar) e diz se passou.
import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import {
  doc, getDoc, setDoc, updateDoc, getDocs, collection, query, where, writeBatch, serverTimestamp, Timestamp
} from "firebase/firestore";
import { readFileSync } from "node:fs";

const env = await initializeTestEnvironment({
  projectId: "demo-valx",
  firestore: { rules: readFileSync(new URL("../../firestore.rules", import.meta.url), "utf8"), host: "127.0.0.1", port: 8080 }
});
const V = "sistemas/valx/";
await env.withSecurityRulesDisabled(async c => {
  const db = c.firestore();
  const set = (p, d) => setDoc(doc(db, V + p), d);
  await set("mesas/M1", { nome: "Fechada", mestre: "mestre", acesso: "senha", cenaAtiva: "c1" });
  await set("portas/M1", { nome: "Fechada", mestre: "mestre", acesso: "senha", listada: false });
  await set("mesas/M1/segredo/senha", { valor: "segredo1" });
  await set("mesas/M1/membros/jog", { nome: "Jog", ts: 1 });
  await set("mesas/M1/membros/outro", { nome: "Outro", ts: 1 });
  await set("mesas/M1/fichas/fJog", { nome: "A", dono: "jog" });
  await set("mesas/M1/fichas/fOutro", { nome: "B", dono: "outro" });
  await set("mesas/M1/docs/d1", { texto: "só o mestre" });
  await set("mesas/M1/cenas/c2", { nome: "cena escondida" });
  await set("mesas/M2", { nome: "Livre", mestre: "mestre", acesso: "livre" });
  await set("portas/M2", { nome: "Livre", mestre: "mestre", acesso: "livre", listada: true });
  await set("usuarios/jog/fichas/x", { a: 1 });
  await setDoc(doc(db, "mesas/ORDEM1"), { nome: "mesa do Simula Ordem", mestre: "mestre" });
});
const mestre = env.authenticatedContext("mestre").firestore();
const jog = env.authenticatedContext("jog").firestore();
const estranho = env.authenticatedContext("estranho").firestore();
const novo = env.authenticatedContext("novo").firestore();
const semLogin = env.unauthenticatedContext().firestore();
const d = (db, p) => doc(db, V + p);

let falhas = 0;
async function t(item, nome, p) {
  try {
    await p;
    console.log(`ok     [${item}] ${nome}`);
  } catch (e) {
    falhas++;
    console.log(`FALHOU [${item}] ${nome}: ${e.message}`);
  }
}
const tentar = (db, uid, senha, n, desde) => {
  const b = writeBatch(db);
  b.set(d(db, "mesas/M1/tentativas/" + uid), { ts: serverTimestamp(), senha });
  b.set(d(db, "mesas/M1/tentativas/_mesa"), { ts: serverTimestamp(), n, desde: desde || serverTimestamp() });
  return b.commit();
};

// 1. painel do mestre: o servidor confere quem é o mestre
await t(1, "jogador não lê documentos do mestre", assertFails(getDoc(d(jog, "mesas/M1/docs/d1"))));
await t(1, "jogador não lê cena que não está sendo exibida", assertFails(getDoc(d(jog, "mesas/M1/cenas/c2"))));
await t(1, "jogador não mexe no combate", assertFails(setDoc(d(jog, "mesas/M1/estado/combate"), { lista: [] })));
await t(1, "jogador não lê a senha da mesa", assertFails(getDoc(d(jog, "mesas/M1/segredo/senha"))));
await t(1, "jogador não vira mestre da mesa", assertFails(updateDoc(d(jog, "mesas/M1"), { mestre: "jog" })));
await t(1, "jogador não bloqueia ninguém", assertFails(setDoc(d(jog, "mesas/M1/bloqueados/outro"), { ts: 1 })));
// 2. trocar o ID
await t(2, "jogador não edita a ficha de outro", assertFails(updateDoc(d(jog, "mesas/M1/fichas/fOutro"), { nome: "x" })));
await t(2, "jogador edita a própria ficha", assertSucceeds(updateDoc(d(jog, "mesas/M1/fichas/fJog"), { nome: "ok" })));
await t(2, "jogador não passa a ficha dele para outro dono", assertFails(updateDoc(d(jog, "mesas/M1/fichas/fJog"), { dono: "outro" })));
await t(2, "quem não é da mesa não lê a mesa", assertFails(getDoc(d(estranho, "mesas/M1"))));
await t(2, "quem não é da mesa não lê as fichas", assertFails(getDoc(d(estranho, "mesas/M1/fichas/fJog"))));
await t(2, "ninguém lê os personagens de outra pessoa", assertFails(getDoc(d(estranho, "usuarios/jog/fichas/x"))));
// 9. virar admin no cadastro
await t(9, "entrar com papel de mestre é recusado", assertFails(setDoc(d(estranho, "mesas/M2/membros/estranho"), { nome: "E", ts: 1, papel: "mestre" })));
await t(9, "entrar só com nome funciona (mesa livre)", assertSucceeds(setDoc(d(estranho, "mesas/M2/membros/estranho"), { nome: "E", ts: 1 })));
await t(9, "criar mesa com outro como mestre é recusado", assertFails(setDoc(d(estranho, "mesas/M9"), { nome: "x", mestre: "mestre" })));
// 10. adivinhar a senha da mesa
await t(10, "entrar sem tentativa é recusado", assertFails(setDoc(d(novo, "mesas/M1/membros/novo"), { nome: "N", ts: 1 })));
await t(10, "tentativa com senha errada é gravada (conta no limite)", assertSucceeds(tentar(novo, "novo", "errada1", 1)));
await t(10, "com a senha errada, não entra", assertFails(setDoc(d(novo, "mesas/M1/membros/novo"), { nome: "N", ts: 1 })));
const g1 = (await env.withSecurityRulesDisabled(c => getDoc(doc(c.firestore(), V + "mesas/M1/tentativas/_mesa")))) ;
await t(10, "outra tentativa antes de 5 s é recusada", assertFails(tentar(novo, "novo", "segredo1", 2, g1.data().desde)));
await new Promise(r => setTimeout(r, 5200));
await t(10, "depois de 5 s, nova tentativa", assertSucceeds(tentar(novo, "novo", "segredo1", 2, g1.data().desde)));
await t(10, "senha certa, entra (e só com nome e hora)", assertSucceeds(setDoc(d(novo, "mesas/M1/membros/novo"), { nome: "N", ts: 1 })));
await t(10, "membro não guarda a senha", assertFails(setDoc(d(novo, "mesas/M1/membros/novo"), { nome: "N", ts: 1, senha: "segredo1" })));
await env.withSecurityRulesDisabled(c =>
  setDoc(doc(c.firestore(), V + "mesas/M1/tentativas/_mesa"), { ts: Timestamp.now(), n: 30, desde: Timestamp.now() })
);
const g2 = (await env.withSecurityRulesDisabled(c => getDoc(doc(c.firestore(), V + "mesas/M1/tentativas/_mesa")))).data();
await t(10, "31ª tentativa na hora é recusada", assertFails(tentar(estranho, "estranho", "segredo1", 31, g2.desde)));
await t(10, "senha da mesa com menos de 6 letras é recusada", assertFails(setDoc(d(mestre, "mesas/M1/segredo/senha"), { valor: "abc" })));
await t(10, "senha da mesa com 8 letras funciona", assertSucceeds(setDoc(d(mestre, "mesas/M1/segredo/senha"), { valor: "segredo2" })));
// 14. banco aberto
await t(14, "sem login não lê nada", assertFails(getDoc(d(semLogin, "portas/M2"))));
await t(14, "listar TODAS as mesas (privadas junto) é recusado", assertFails(getDocs(collection(estranho, V + "portas"))));
await t(14, "listar só as públicas funciona", assertSucceeds(getDocs(query(collection(estranho, V + "portas"), where("listada", "==", true)))));
await t(14, "abrir a porta de uma mesa pelo código funciona", assertSucceeds(getDoc(d(estranho, "portas/M1"))));
await t(14, "caminho fora das regras é fechado", assertFails(setDoc(doc(estranho, "sistemas/valx/qualquer/x"), { a: 1 })));
await t(14, "o VALX não enxerga mesas do Simula Ordem", assertFails(getDoc(doc(estranho, "mesas/ORDEM1"))));
// registro: ninguém fala como o mestre
await t(12, "jogador não posta no registro como 'Mestre'", assertFails(setDoc(d(jog, "mesas/M1/log/l1"), { autor: "jog", quem: "Mestre", titulo: "x" })));
await t(12, "jogador posta com o próprio nome", assertSucceeds(setDoc(d(jog, "mesas/M1/log/l2"), { autor: "jog", quem: "Jog", titulo: "x" })));

await env.cleanup();
console.log(falhas ? `\n${falhas} teste(s) falharam.` : "\nTudo certo: as regras seguraram todos os ataques.");
process.exit(falhas ? 1 : 0);
