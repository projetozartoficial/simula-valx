"""Monta o firestore.rules do projeto Firebase que o Simula Ordem e o Simula VALX dividem.

As regras do Ordem continuam iguais (mesas/, portas/, usuarios/) e as do VALX (firebase/regras-valx.rules,
com as correções de segurança da auditoria de dez/2026) entram dentro de sistemas/valx/. Uso:

    python3 firebase/juntar-regras.py

Se as regras do Simula Ordem mudarem, copie o firestore.rules dele para firebase/regras-simula-ordem.rules
e rode de novo. Depois cole o firestore.rules gerado no Firebase (Firestore → Regras → Publicar).
"""
import os
import re

pasta = os.path.dirname(os.path.abspath(__file__))
ordem = open(os.path.join(pasta, "regras-simula-ordem.rules"), encoding="utf-8").read()
ini = ordem.index("match /databases/{database}/documents {")
corpo_ini = ini + len("match /databases/{database}/documents {")
corpo_fim = ordem.rindex("}", 0, ordem.rindex("}"))  # fecha o match /databases
corpo = ordem[corpo_ini:corpo_fim]
valx = open(os.path.join(pasta, "regras-valx.rules"), encoding="utf-8").read()
valx = "\n".join(l for l in valx.split("\n") if not l.startswith("//"))  # cabeçalho do arquivo
valx = re.sub(r"documents/(mesas|portas|usuarios)/", r"documents/sistemas/valx/\1/", valx)
valx = re.sub(r"\n    function logado[^\n]*", "", valx)  # já existe no bloco do Ordem
valx = "\n".join(("  " + l if l.strip() else l) for l in valx.split("\n"))
bloco = "\n    // ===== Simula VALX: a mesma coisa, dentro de sistemas/valx/ =====\n    match /sistemas/valx {" + valx + "\n    }\n"
saida = ordem[:corpo_fim] + bloco + ordem[corpo_fim:]
open(os.path.join(pasta, "..", "firestore.rules"), "w", encoding="utf-8").write(saida)
print("firestore.rules montado (Simula Ordem + Simula VALX)")
