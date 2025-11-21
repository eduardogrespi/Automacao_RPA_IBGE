const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");

(async () => {
  // Inicia com headless: false para você ver a mágica (ou o erro) acontecendo
  const browser = await chromium.launch({ headless: false });
  const page = await browser.newPage();

  console.log("--- PASSO 1: Acessando Home ---");
  await page.goto("https://sidra.ibge.gov.br/");

  console.log("--- PASSO 2: Busca ---");
  // Tenta clicar na lupa
  try {
    await page.getByRole('link', { name: '' }).click();
  } catch (e) {
    await page.locator(".js-search-trigger").click();
  }

  const campoBusca = page.getByRole('textbox', { name: 'pesquisar' });
  await campoBusca.click();
  await campoBusca.fill("1209");
  await page.waitForTimeout(500); // Respira fundo
  
  // Clica no OK para ir para a tabela
  await page.getByRole('button', { name: 'OK' }).click();

  console.log("--- PASSO 3: Lidando com o Maldito Popup ---");
  
  // 1. Espera a URL mudar (garantia que saiu da busca)
  await page.waitForURL(/.*\/Tabela\/1209/);

  // 2. Tenta esperar o loading sumir, mas se demorar, IGNORA e segue
  try {
    // Espera até 5 segundos pelo loading sumir. Se não sumir, o robô vai atropelar.
    await page.waitForSelector('.loading-logo, .blockUI', { state: 'detached', timeout: 5000 });
  } catch (e) {
    console.log("AVISO: O loading travou ou demorou. Ativando modo força bruta.");
  }

  // Daqui pra baixo, TODOS os cliques usam { force: true } para atravessar o popup
  
  console.log("--- PASSO 4: Filtros (Na Marra) ---");

  // === GRUPO DE IDADE ===
  // Localiza o texto visível e clica forçado
  const abaIdade = page.locator('text="Grupo de idade"').first();
  await abaIdade.click({ force: true }); 

  // Desmarcar Total (se existir)
  const btnTotal = page.locator(".item-lista", { hasText: /^Total$/ }).locator(".sidra-toggle").first();
  if (await btnTotal.count() > 0) {
     await btnTotal.click({ force: true });
     console.log("-> Total desmarcado na força.");
  }

  // Marcar 60+
  const btn60 = page.locator(".item-lista", { hasText: "60 anos ou mais" }).locator(".sidra-toggle").first();
  await btn60.click({ force: true });
  console.log("-> 60+ marcado.");


  // === TERRITÓRIO ===
  const abaTerritorio = page.locator('text="Nível Territorial"').first();
  await abaTerritorio.click({ force: true });

  // Desmarcar Brasil
  await page.getByRole('link', { name: 'Brasil' }).first().click({ force: true });
  await page.waitForTimeout(500); // Tempo pro menu animar
  
  const btnBrasil = page.locator("#panel-P-collapse .sidra-toggle").first();
  if (await btnBrasil.isVisible()) {
      await btnBrasil.click({ force: true });
      console.log("-> Brasil desmarcado.");
  }

  // Marcar UF
  await page.getByRole('link', { name: 'Unidade da Federação' }).click({ force: true });
  // Selecionar Tudo (Botão preto)
  await page.locator("button").filter({ hasText: "Selecionar tudo" }).last().click({ force: true });
  console.log("-> UFs selecionadas.");


  console.log("--- PASSO 5: Download ---");
  // Garante pasta
  const pastaDados = path.resolve(__dirname, "dados");
  if (!fs.existsSync(pastaDados)) fs.mkdirSync(pastaDados);

  // Clica em Ações (botão de download)
  await page.locator("#btnAcoes").click({ force: true });

  // Seleciona o formato CSV no dropdown
  // O seletor do seu erro anterior era um SELECT id="formato"
  const select = page.locator('select#formato');
  // Tenta selecionar via select option padrão
  if (await select.isVisible()) {
      await select.selectOption('br.csv');
  } else {
      // Se o select estiver escondido por CSS customizado, tenta clicar no texto visual
      await page.getByText("CSV").click({ force: true }).catch(() => {});
  }

  // Prepara o gatilho de download
  const downloadPromise = page.waitForEvent("download");

  // Clica no botão "Baixar" do popup
  await page.getByRole('button', { name: 'Baixar' }).click({ force: true });

  const download = await downloadPromise;
  const caminhoArquivo = path.join(pastaDados, "populacao_60mais_1209.csv");
  await download.saveAs(caminhoArquivo);

  console.log(`\n>>> VITÓRIA! Arquivo salvo em: ${caminhoArquivo} <<<\n`);
  
  await page.waitForTimeout(3000);
  await browser.close();
})();