const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  // 1) Abrir tabela
  await page.goto("https://sidra.ibge.gov.br/tabela/1209");

  await page.waitForTimeout(3000);

  // 2) Selecionar 60 anos ou mais
  const idade60 = page.locator("SELETOR_AQUI");
  await idade60.click();

  // >>>>>> AQUI <<<<<<
  // Cola aqui os novos comandos (ano / brasil / uf)

  // === 1) SELECIONAR ANO 2010 ===
  const ano2010 = page.locator(
    "#panel-P-collapse > div.janela-borda-dados.panel-body > div > div.wrapper-lista > div > div > div > div > div:nth-child(2) > div > div > div > button"
  );
  await ano2010.click();
  await page.waitForTimeout(800);
  console.log("Ano 2010 selecionado.");

  // === 2) DESMARCAR 'Brasil' ===
  const brasil = page.locator("#arvore-355e-1 > div > div > div > button");
  await brasil.click();
  await page.waitForTimeout(800);
  console.log("Brasil desmarcado.");

  // === 3) MARCAR 'Unidade da Federação' ===
  const uf = page.locator("#arvore-435e-1 > div > div > div > button");
  await uf.click();
  await page.waitForTimeout(800);
  console.log("UF selecionada.");

})();
