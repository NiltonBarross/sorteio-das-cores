import {test, expect} from '@playwright/test';
import {writeFileSync} from 'node:fs';

test('sala completa: quatro aparelhos, convites copiados novamente e cor no papel do pote', async ({browser, baseURL}, testInfo) => {
  const contexts = [];
  const pageFor = async mobile => {
    const context = await browser.newContext({baseURL, viewport:mobile ? {width:390,height:844} : {width:1440,height:1000}, permissions:['clipboard-read','clipboard-write']});
    contexts.push(context);
    return context.newPage();
  };
  const admin = await pageFor(false);
  const errors = [];
  admin.on('pageerror',error => errors.push(error.message));
  try {
    await admin.goto('/');
    await admin.getByRole('button',{name:'Nova sala',exact:true}).click();
    await admin.getByLabel('Nome da sala').fill(`Teste E2E ${Date.now()}`);
    await admin.getByRole('button',{name:'Criar sala',exact:true}).click();
    await expect(admin.getByRole('heading',{name:'Seu acesso de administração'})).toBeVisible();
    const session = await admin.evaluate(() => JSON.parse(localStorage.getItem('clube-das-cores-sessao')));
    if (process.env.E2E_BASE_URL) writeFileSync('.openai/local-e2e-remote-room.json',JSON.stringify({id:session.id}));
    await admin.getByRole('button',{name:'Fechar',exact:true}).click();
    await admin.getByRole('button',{name:'Convidar',exact:true}).click();
    await expect(admin.getByRole('heading',{name:'Convites individuais',exact:true})).toBeVisible({timeout:15000});
    const links = [];
    for (const name of ['Sara','Taiane','Larissa','Carla']) {
      await admin.getByRole('button',{name:`Copiar link de ${name}`,exact:true}).click();
      links.push(await admin.evaluate(() => navigator.clipboard.readText()));
    }
    const pages = await Promise.all(links.map(async link => {
      const page = await pageFor(true);
      page.on('pageerror',error => errors.push(error.message));
      await page.goto(link);
      await page.getByRole('button',{name:'Entrar na sala',exact:true}).click();
      await expect(page.getByRole('heading',{name:'Seu link pessoal'})).toBeVisible();
      await page.getByRole('button',{name:'Fechar',exact:true}).click();
      await page.getByRole('button',{name:'Estou pronta',exact:true}).click();
      await expect(page.getByRole('button',{name:'Desmarcar prontidão',exact:true})).toBeVisible();
      return page;
    }));
    await admin.getByRole('button',{name:'Fechar',exact:true}).click();
    await admin.getByRole('button',{name:'Convidar',exact:true}).click();
    await expect(admin.getByText('Já entrou',{exact:true})).toHaveCount(4);
    for (let i=0;i<2;i++) {
      await admin.getByRole('button',{name:'Copiar link de Sara',exact:true}).click();
      expect(await admin.evaluate(() => navigator.clipboard.readText())).toBe(links[0]);
    }
    await admin.screenshot({path:testInfo.outputPath('admin-links-desktop.png'),fullPage:true});
    await admin.getByRole('button',{name:'Fechar',exact:true}).click();
    await expect(admin.getByRole('button',{name:'Iniciar sorteio',exact:true})).toBeEnabled();
    await admin.getByRole('button',{name:'Iniciar sorteio',exact:true}).click();
    const participant = pages[0];
    await expect(participant.getByRole('button',{name:'Sortear minha cor',exact:true})).toBeVisible({timeout:15000});
    await participant.screenshot({path:testInfo.outputPath('pote-mobile.png'),fullPage:true});
    await participant.evaluate(() => {
      window.drawPhases=[];
      const stage=document.querySelector('.drawing-stage');
      new MutationObserver(() => window.drawPhases.push(stage.dataset.phase)).observe(stage,{attributes:true,attributeFilter:['data-phase']});
    });
    await participant.getByRole('button',{name:'Sortear minha cor',exact:true}).click();
    await expect(participant.locator('.paper-result h3')).toBeVisible({timeout:20000});
    expect(await participant.evaluate(() => window.drawPhases)).toEqual(expect.arrayContaining(['mixing','opening','flying','landed','unfolding']));
    const result = await participant.locator('.paper-result h3').innerText();
    await expect(participant.getByRole('button',{name:'Revelar minha amiga'})).toHaveCount(0);
    await participant.screenshot({path:testInfo.outputPath('cor-mobile.png'),fullPage:true});
    await participant.reload();
    await expect(participant.locator('.paper-result h3')).toHaveText(result);
    const reopened = await pageFor(true);
    await reopened.goto(links[0]);
    await reopened.getByRole('button',{name:'Entrar na sala',exact:true}).click();
    await reopened.getByRole('button',{name:'Fechar',exact:true}).click();
    await expect(reopened.locator('.paper-result h3')).toHaveText(result);
    await participant.reload();
    await expect(participant.locator('.paper-result h3')).toHaveText(result);
    expect(await participant.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(errors).toEqual([]);
  } finally { await Promise.all(contexts.map(context => context.close())); }
});

test('simulação desktop revela apenas a cor e permite repetir', async ({page},testInfo) => {
  await page.setViewportSize({width:1440,height:1000});
  await page.goto('/?modo=simulacao');
  await page.getByRole('button',{name:'Sortear minha cor',exact:true}).click();
  await expect(page.locator('.paper-result h3')).toBeVisible({timeout:15000});
  await expect(page.getByRole('button',{name:'Revelar minha amiga'})).toHaveCount(0);
  await page.screenshot({path:testInfo.outputPath('cor-desktop.png'),fullPage:true});
  await page.getByRole('button',{name:'Sortear de novo',exact:true}).click();
  await expect(page.getByRole('button',{name:'Sortear minha cor',exact:true})).toBeEnabled();
});
