import asyncio,sys
from playwright.async_api import async_playwright
# Ataque de XSS de verdade: um jogador mal-intencionado (B) grava direto no banco, sem passar pela tela,
# dados com HTML/JS nos campos que viram atributos (foto, arte, cor, capa, tipo) e em textos. Depois o mestre
# (A) e o jogador abrem as telas. Se algum script rodar, window.__xss sobe; se algum <img src=x> injetado
# aparecer na página, conta também. Tudo no modo de teste (banco só na memória do navegador).
U="http://localhost:8765/index.html";SP=sys.argv[1] if len(sys.argv)>1 else "."
Q='x" onerror="window.__xss=(window.__xss||0)+1" data-a="'
T='<img src=x onerror="window.__xss=(window.__xss||0)+1"><svg onload="window.__xss=(window.__xss||0)+1">'
C='red;}"><img src=x onerror="window.__xss=(window.__xss||0)+1">'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=await b.new_context(viewport={"width":1400,"height":900});ctx.set_default_timeout(8000)
    await ctx.add_init_script("localStorage.setItem('ms_cookies',JSON.stringify({v:'recusado'}));localStorage.setItem('ms_nome',JSON.stringify('Davi'));localStorage.setItem('ms_ajuda','true');window.alert=()=>{window.__xss=(window.__xss||0)+1}")
    A=await ctx.new_page();errs=[];A.on("pageerror",lambda e:errs.append("A "+str(e)[:120]))
    csp=[];A.on("console",lambda m:csp.append(m.text) if "Content Security Policy" in m.text else None)
    await A.goto(U+"#teste");await A.wait_for_timeout(500)
    await A.fill("#nmMesa","Alvo");await A.check("#csMesa");await A.click("#fNova button.primary");await A.wait_for_timeout(800)
    code=(await A.evaluate("location.hash"))[1:]
    B=await ctx.new_page();B.on("pageerror",lambda e:errs.append("B "+str(e)[:120]))
    await B.goto(U+"#teste");await B.wait_for_timeout(400);await B.goto(U+"#"+code);await B.wait_for_timeout(2000)
    if await B.locator("#fPorta").count():
      await B.fill("#pNome","Atacante");await B.check("#csPorta");await B.click("#fPorta button.primary");await B.wait_for_timeout(1500)
    await B.evaluate("window.P0=()=>P()");await A.evaluate("window.P0=()=>P()")
    ub=await B.evaluate("S.uid");print("B entrou:",await B.evaluate("!!S.mesaId"),ub)
    # B (jogador) grava direto no banco o que as regras deixam um jogador gravar
    await B.evaluate(f"""(async()=>{{const Q={Q!r},T={T!r},C={C!r};const P=P0();
      const f=novaFicha();Object.assign(f,{{nome:T,dono:S.uid,foto:Q,fotos:{{machucado:Q}},notas:T,origem:T,trilha:T}});f.itens=[{{nome:T,cat:Q,esp:1}}];f.armas[0].nome=T;
      await S.db.set(P+'/fichas/fx',f);
      await S.db.set(P+'/tokens/tx',{{dono:S.uid,nome:T,url:Q,cor:C,forma:'redondo',fav:false,criada:1}});
      await S.db.add(P+'/log',{{autor:S.uid,quem:T,titulo:T,det:T,tipo:'chat',ts:Date.now(),msg:T}});
      await S.db.add(P+'/privado',{{autor:S.uid,para:'todos',quem:T,paraNome:T,tipo:'doc',titulo:T,ts:Date.now(),doc:{{modelo:'foto',titulo:T,texto:T,img:Q,campos:{{elemento:C}}}},img:Q}});
      await S.db.add(P+'/mural',{{autor:S.uid,tipo:'nota',texto:T,titulo:T,x:100,y:100,cor:Q,ts:Date.now()}});
      await S.db.add(P+'/homebrew',{{autor:S.uid,tipo:'item',nome:T,desc:T,cat:Q,ts:Date.now()}});
      await S.db.set(P+'/pedidos/'+S.uid,{{nome:T,fichaId:'fx',ts:Date.now()}});
      await S.db.set(P+'/membros/'+S.uid,{{nome:T,ts:Date.now()}});
    }})()""");await B.wait_for_timeout(1200)
    # o mestre (A) também pode ser o atacante contra os jogadores: capa, cena, porta, arte do bestiário, combate
    await A.evaluate(f"""(async()=>{{const Q={Q!r},T={T!r},C={C!r};const P=P0();
      const mesa=await S.db.get(P);await S.db.set('portas/'+S.mesaId,{{...(await S.db.get('portas/'+S.mesaId)||{{}}),nome:T,desc:T,capa:Q,mestre:S.uid,listada:true}});
      await S.db.set(P+'/cenas/cx',{{nome:T,thumb:Q,url:Q,grade:true,portas:[{{o:Q,t:Q,cor:C,x:1,y:1}}],ordem:1}});
      await S.db.set(P+'/cenaImg/cx',{{url:Q}});
      await S.db.set(P,{{...mesa,cenaAtiva:'cx'}});
      await S.db.set(P+'/arteBest/a1',{{n:'Radívoro',url:Q}});
      await S.db.set(P+'/estado/combate',{{lista:[{{nome:T,tipo:Q,ini:10}}],vez:0,rodada:1}});
      await S.db.set(P+'/npcs/nx',{{...novaFicha(),nome:T,npc:true,rapido:true,visivel:true,foto:Q,rtipo:T,dono:S.uid}});
    }})()""");await A.wait_for_timeout(1500)
    # confere que os dados do ataque chegaram mesmo nas duas telas (senão o teste não prova nada)
    print("chegou no mestre:",await A.evaluate("[!!S.fichas.fx,!!(S.tokens||{}).tx||Object.keys(S.tokens||{}).length,S.log.length]"),
          "| chegou no jogador:",await B.evaluate("[!!S.fichas.fx,!!S.fichas.nx,S.mesa&&S.mesa.cenaAtiva]"))
    async def varrer(pg,nome):
      for tool in ["agentes","documentos","cenas","tokens","rolagens","combate","homebrew","escudo","trilha","regras"]:
        try:
          await pg.evaluate(f"openTool('{tool}')");await pg.wait_for_timeout(250)
        except Exception as e: pass
      for fid in ["fx","nx"]:
        for tab in ["principal","combate","rituais","habilidades","inventario","notas"]:
          try:
            await pg.evaluate(f"S.fichas['{fid}']&&(S.openFicha='{fid}',S.sheetTab='{tab}',openTool('agentes'))");await pg.wait_for_timeout(120)
          except Exception: pass
      await pg.wait_for_timeout(500)
      x=await pg.evaluate("(window.__xss||0)")
      inj=await pg.evaluate("document.querySelectorAll('img[src=\"x\"],[data-a],svg[onload]').length")
      print(f"{nome}: scripts rodaram={x} elementos injetados={inj}")
      return x+inj
    tot=await varrer(A,"mestre")+await varrer(B,"jogador")
    # um visitante qualquer abrindo a porta da mesa (capa e nome vindos do banco)
    V=await ctx.new_page();V.on("pageerror",lambda e:errs.append("V "+str(e)[:120]))
    await V.goto(U+"#teste");await V.wait_for_timeout(400);await V.goto(U+"#"+code);await V.wait_for_timeout(1800)
    vx=await V.evaluate("(window.__xss||0)+document.querySelectorAll('img[src=\"x\"],[data-a],svg[onload]').length");print("visitante na porta da mesa:",vx);tot+=vx
    # e um visitante na lista de mesas públicas (capa e nome de mesas de outras pessoas)
    W=await ctx.new_page();await W.goto(U+"#teste");await W.wait_for_timeout(1500)
    wx=await W.evaluate("(window.__xss||0)+document.querySelectorAll('img[src=\"x\"],[data-a],svg[onload]').length")
    print("visitante no lobby:",wx,"| mesas públicas na tela:",await W.evaluate("document.querySelectorAll('#lobby [data-mesa]').length"));tot+=wx
    # segunda camada: mesmo se um dia faltar um esc() em algum lugar, a CSP não deixa o script rodar
    await A.evaluate("document.body.insertAdjacentHTML('beforeend','<img src=x onerror=\"window.__csp=1\"><svg onload=\"window.__csp=1\"></svg>');const s=document.createElement('script');s.textContent='window.__csp=1';document.body.appendChild(s)")
    await A.wait_for_timeout(600)
    bloq=await A.evaluate("window.__csp===undefined")
    print("CSP bloqueou script injetado de propósito:",bloq,"| avisos da CSP:",len(csp),"| a página do site rodou com a CSP:",await A.evaluate("typeof openTool==='function'"))
    if not bloq: tot+=1
    print("OK" if tot==0 else "FALHOU: XSS funcionou")
    print("ERRS",errs[:6]);await b.close()
asyncio.run(main())
