import asyncio,sys
from playwright.async_api import async_playwright
# Entrada em mesa com senha: senha curta é recusada; senha errada não entra; tentativas seguidas
# esperam 5 s; a mesa toda aceita no máximo 30 tentativas por hora; a senha não fica gravada no membro.
# (No modo de teste o banco imita as regras do Firestore; as regras de verdade têm o teste em
#  testes/regras-firestore/, que roda no emulador do Firebase.)
U="http://localhost:8765/index.html";SP=sys.argv[1] if len(sys.argv)>1 else "."
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=await b.new_context(viewport={"width":1300,"height":850});ctx.set_default_timeout(8000)
    await ctx.add_init_script("localStorage.setItem('ms_cookies',JSON.stringify({v:'recusado'}));localStorage.setItem('ms_nome',JSON.stringify('Davi'));localStorage.setItem('ms_ajuda','true')")
    A=await ctx.new_page();errs=[];A.on("pageerror",lambda e:errs.append(str(e)[:120]))
    await A.goto(U+"#teste");await A.wait_for_timeout(500)
    ok=[]
    # senha de 3 letras: não cria
    await A.fill("#nmMesa","Fechada");await A.select_option("#acMesa","senha");await A.fill("#snMesa","abc");await A.check("#csMesa");await A.click("#fNova button.primary");await A.wait_for_timeout(600)
    curta=await A.evaluate("!S.mesaId");print("senha 'abc' recusada:",curta);ok.append(curta)
    await A.wait_for_timeout(2700);await A.fill("#nmMesa","Fechada");await A.select_option("#acMesa","senha");await A.fill("#snMesa","segredo1");await A.check("#csMesa");print("form:",await A.evaluate("[$('#acMesa').value,$('#snMesa').value,$('#nmMesa').value,$('#csMesa').checked]"));await A.click("#fNova button.primary");await A.wait_for_timeout(1200)
    code=await A.evaluate("S.mesaId");print("mesa criada:",code,await A.evaluate("[location.hash,document.querySelector('#toastHost').textContent]"))
    B=await ctx.new_page();B.on("pageerror",lambda e:errs.append("B "+str(e)[:120]))
    await B.goto(U+"#teste");await B.wait_for_timeout(400);await B.goto(U+"#mesa-"+code);await B.wait_for_timeout(1500)
    async def tenta(s):
      await B.fill("#pNome","Bia");await B.fill("#pSenha",s)
      if await B.locator("#csPorta").count() and not await B.is_checked("#csPorta"): await B.check("#csPorta")
      await B.click("#fPorta button.primary");await B.wait_for_timeout(700)
      return await B.evaluate("!!S.mesaId")
    e1=await tenta("errada1");print("senha errada entrou:",e1);ok.append(not e1)
    e2=await tenta("segredo1");print("senha certa logo depois (antes de 5 s) entrou:",e2);ok.append(not e2)
    await B.wait_for_timeout(5300)
    e3=await tenta("segredo1");print("senha certa depois de 5 s entrou:",e3);ok.append(e3)
    mem=await A.evaluate(f"(async()=>await S.db.get('mesas/{code}/membros/'+(await S.db.getCol('mesas/{code}/membros')).find(m=>m.nome==='Bia').id))()")
    print("membro gravado:",mem);ok.append(mem is not None and "senha" not in mem)
    # limite da mesa: depois de 30 tentativas na hora, nem a senha certa entra
    C=await ctx.new_page();await C.goto(U+"#teste");await C.wait_for_timeout(400)
    await C.evaluate(f"(async()=>{{await S.db.set('mesas/{code}/tentativas/_mesa',{{ts:Date.now()-60000,n:30,desde:Date.now()-60000}})}})()")
    await C.goto(U+"#mesa-"+code);await C.wait_for_timeout(1500)
    await C.fill("#pNome","Caio");await C.fill("#pSenha","segredo1");await C.check("#csPorta");await C.click("#fPorta button.primary");await C.wait_for_timeout(700)
    e4=await C.evaluate("!!S.mesaId");print("31ª tentativa na hora (senha certa) entrou:",e4);ok.append(not e4)
    print("OK" if all(ok) else "FALHOU "+str(ok))
    print("ERRS",errs);await b.close()
asyncio.run(main())
