import asyncio,sys
from playwright.async_api import async_playwright
# Conteúdo do cenário: documentos do Protocolo (dossiê, briefing, Kingdom, transmissão, scanner), objetos de
# VALORANT no criador de mapas (os de Ordem fora da paleta) e os mapas prontos do VALX montando sem erro.
SP=sys.argv[1] if len(sys.argv)>1 else ".";U="http://localhost:8765/index.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    A=await b.new_page(viewport={"width":1280,"height":900});errs=[];A.on("pageerror",lambda e:errs.append(str(e)))
    await A.goto(U+"#teste");await A.wait_for_timeout(700)
    ok=[]
    docs=await A.evaluate("""['dossie','briefing','kingdom','transmissao','amaldicoado'].map(m=>{const h=docHtml({modelo:m,titulo:'T',campos:{},texto:'abc [[segredo]]'});return [m,h.includes('m-'+m),!h.includes('segredo')]})""")
    print("documentos:",docs);ok.append(all(x[1] and x[2] for x in docs))
    pal=await A.evaluate("""(()=>{const cat=MA_CATS[0];const vx=MA_OBJS.filter(o=>o.cat===cat).length;const fora=MA_OBJS.filter(o=>!MA_CATS.includes(o.cat)).map(o=>o.id);return {cat,vx,fora,para:MA_CATS.includes('Paranormal')}})()""")
    print("paleta:",pal);ok.append(pal["cat"]=="Protocolo VALORANT" and pal["vx"]>=18 and "circ_sangue" in pal["fora"] and not pal["para"])
    mapas=await A.evaluate("""(()=>['Bombsite (A e B)','Laboratório da Kingdom','Bazar com teleportes','Doca congelada','Fenda Ômega','Clareira da fenda','Base do Protocolo'].map(n=>{const m=MA_MODELOS.find(x=>x.nome===n);if(!m)return [n,'falta'];const M=m.fn();const ruins=M.objs.filter(o=>!MA_OBJ[o.t]).map(o=>o.t);const G=gradeDoMapa(M);return [n,M.objs.length,ruins.length,!!G]}))()""")
    print("mapas:",mapas);ok.append(all(isinstance(x[1],int) and x[1]>5 and x[2]==0 and x[3] for x in mapas))
    # nenhum mapa pronto usa objeto que saiu da paleta
    velhos=await A.evaluate("""MA_MODELOS.filter(m=>m.fn).flatMap(m=>m.fn().objs.filter(o=>VX_FORA_DA_PALETA.includes(o.t)).map(o=>m.nome+':'+o.t))""")
    print("objetos de Ordem nos mapas prontos:",velhos[:8]);ok.append(all(v.split(':')[0] in ['Paróquia','Cemitério à noite','Hospital'] for v in velhos))
    await A.evaluate("(async()=>{const c=document.createElement('canvas');document.body.appendChild(c);await maImagem(mbBazar())})()");await A.wait_for_timeout(500)
    print("OK" if all(ok) else "FALHOU "+str(ok))
    print("ERRS",errs);await b.close()
asyncio.run(main())
