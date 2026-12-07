import asyncio,sys
from playwright.async_api import async_playwright
# Kit de habilidades: toda habilidade tem um resumo (regras/rituais-resumo) e toda regra tem texto
# (regras/descricoes). A Ultimate fica num quadro próprio e só sai com a barra de ultimate cheia.
SP=sys.argv[1] if len(sys.argv)>1 else ".";U="http://localhost:8765/index.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=await b.new_context(viewport={"width":1280,"height":820});errs=[]
    await ctx.add_init_script("localStorage.setItem('ms_ajuda','true');if(!localStorage.getItem('ms_cookies'))localStorage.setItem('ms_cookies',JSON.stringify({v:'recusado'}));if(!localStorage.getItem('ms_nome'))localStorage.setItem('ms_nome',JSON.stringify('Jogador'))")
    A=await ctx.new_page();A.on("pageerror",lambda e:errs.append(str(e)))
    await A.goto(U+"#teste");await A.wait_for_timeout(500)
    await A.fill("#nmMesa","Kit");await A.check("#csMesa");await A.click("#fNova button.primary");await A.wait_for_timeout(700)
    sem=await A.evaluate("allRituais().filter(r=>!r.hb&&!r.desc).map(r=>r.n)")
    sobra=await A.evaluate("Object.keys(RITUAL_RESUMO).filter(n=>!RITUAIS_LIVRO.some(r=>r[0]===n))")
    print("habilidades:",await A.evaluate("RITUAIS_LIVRO.length"),"| sem resumo:",sem,"| resumo de habilidade que não existe:",sobra)
    # toda regra com nome tem o texto dela
    semDesc=await A.evaluate("""[...Object.values(ORIGENS).map(o=>o[1]),...Object.values(CLASSES).flatMap(c=>[c.poder,...c.poderes,...Object.values(c.trilhas).flat()]),...PODERES_PARANORMAIS.map(p=>p[0])].filter(n=>!descRegra(n))""")
    print("regras sem texto:",semDesc)
    ults=await A.evaluate("allRituais().filter(r=>r.c===4).map(r=>[r.n,pontosUlt(novaFicha(),r.n)])")
    print("ultimates:",len(ults),ults[:3])
    await A.evaluate("(()=>{const f=novaFicha();Object.assign(f,{nome:'Brim',dono:S.uid,classe:'Controlador',nex:20,rituais:['Labareda','Ataque Orbital']});S.fichas.fO=f;saveFicha('fO',true);S.openFicha='fO';S.sheetTab='rituais';openTool('agentes')})()");await A.wait_for_timeout(500)
    cards=await A.evaluate("[...document.querySelectorAll('.rcard .rres')].map(x=>x.textContent)")
    print("cartões:",[c[:40] for c in cards])
    await A.select_option("#ritSel","Orbe de Cura");await A.wait_for_timeout(200)
    res=await A.evaluate("document.querySelector('#ritRes').textContent");print("escolheu Orbe de Cura:",res[:50])
    # Ultimate sem barra cheia: não sai
    n0=await A.evaluate("S.log.length")
    await A.click("[data-conj='Ataque Orbital']");await A.wait_for_timeout(300)
    semBarra=await A.evaluate("S.log.length")==n0
    # enche a barra com os botões e usa
    for i in range(7): await A.click("[data-ult='1']");await A.wait_for_timeout(60)
    cheia=await A.evaluate("S.fichas.fO.ult")
    await A.screenshot(path=SP+"/kit_ultimate.png")
    await A.click("[data-conj='Ataque Orbital']");await A.wait_for_timeout(400)
    log=await A.evaluate("(S.log[S.log.length-1]||{}).titulo||''")
    depois=await A.evaluate("[S.fichas.fO.ult,cur(S.fichas.fO,'pe'),derivados(S.fichas.fO).peMax]")
    print("sem barra não usa:",semBarra,"| barra:",cheia,"| registro:",log,"| depois (ult, PC, PC máx):",depois)
    # limites: Controlador NR 20 conhece 3 + 3 = 6 do kit e 1 Ultimate; NR 20 ainda é nível 1
    L=await A.evaluate("(()=>{const L=limitesFicha(S.fichas.fO);return [L.rituais.max,L.rituais.usados,L.ultimates.max,L.ultimates.usados,L.rituais.circulo]})()")
    print("limites (kit máx, kit usados, ult máx, ult usadas, nível):",L)
    ok=(not sem and not sobra and not semDesc and len(ults)>=15 and any("fogo" in c for c in cards) and res==await A.evaluate("RITUAL_RESUMO['Orbe de Cura']")
        and semBarra and cheia==7 and log.startswith("ULTIMATE") and depois[0]==0 and depois[1]==depois[2] and L==[6,1,1,1,1])
    print("OK" if ok else "FALHOU")
    print("ERRS",errs);await b.close()
asyncio.run(main())
