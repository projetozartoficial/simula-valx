#!/bin/sh
# Monta o index.html juntando as partes de src/ na ordem de src/ordem.txt.
# Uso: sh build.sh
set -e
cd "$(dirname "$0")"
arquivos() { grep -v '^\s*#' src/ordem.txt | grep "\.$1\$"; }
for f in $(grep -v '^\s*#' src/ordem.txt | grep .); do
  [ -f "src/$f" ] || { echo "Falta o arquivo src/$f (listado em src/ordem.txt)"; exit 1; }
done
{
  cat src/pagina/cabecalho.html
  echo "    <style>"
  for f in $(arquivos css); do cat "src/$f"; done
  echo "    </style>"
  echo "  </head>"
  echo "  <body>"
  cat src/pagina/corpo.html
  for f in $(arquivos js); do
    echo "<script>"
    cat "src/$f"
    echo "</script>"
  done
  echo "  </body>"
  echo "</html>"
} > index.html
# carimba a versão (o site avisa "nova versão" quando ela muda)
V=$(TZ=America/Sao_Paulo date +"%d/%m %Hh%M%S")
sed -i "s#const VERSAO_SITE=\"[^\"]*\";#const VERSAO_SITE=\"$V\";#" index.html
# Content-Security-Policy: o hash de cada <script> do site (depois de carimbar a versão)
if command -v python3 >/dev/null 2>&1; then
  python3 - <<'PY'
import base64, hashlib, re
p = "index.html"
s = open(p, encoding="utf-8").read()
hashes = sorted({
    "'sha256-" + base64.b64encode(hashlib.sha256(m.encode("utf-8")).digest()).decode() + "'"
    for m in re.findall(r"<script>(.*?)</script>", s, flags=re.S)
})
fontes = "https://www.gstatic.com https://apis.google.com https://www.google.com https://www.youtube.com https://s.ytimg.com"
csp = f"script-src {' '.join(hashes)} {fontes}; object-src 'none'; base-uri 'self'; form-action 'self'"
s = s.replace("__CSP__", csp, 1)
open(p, "w", encoding="utf-8").write(s)
PY
else
  sed -i 's#<meta http-equiv="Content-Security-Policy" content="__CSP__" />##' index.html
  echo "Aviso: sem python3, o index.html saiu SEM a Content-Security-Policy."
fi
echo "index.html montado ($(grep -v '^\s*#' src/ordem.txt | grep -c .) arquivos, versão $V)"
