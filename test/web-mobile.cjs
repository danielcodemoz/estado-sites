const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const targets=['monolog','mediapulse','folderx','pautarapida','dex','simlab'];
(async()=>{
  const browser=await chromium.launch();
  try {
    for(const width of [320,390,1280])for(const slug of targets){
      const page=await browser.newPage({viewport:{width,height:844},reducedMotion:'reduce',
        colorScheme:width===390?'dark':'light',locale:'pt-PT',serviceWorkers:'block'});
      page.setDefaultTimeout(10000);
      try{
        await page.route('**/*', route=>route.request().method()!=='GET'||route.request().resourceType()==='media'?route.abort():route.continue());
        await page.goto('https://'+slug+'.danielpro.dev/',{waitUntil:'domcontentloaded',timeout:25000});
        const box=page.locator(slug==='pautarapida'?'.sample-grade > div':slug==='dex'?'#demo':'#try-'+slug+' section').first();
        await box.waitFor({state:'visible'});
        await box.scrollIntoViewIfNeeded();
        await page.evaluate(()=>document.fonts.ready);
        if(slug==='monolog'){
          const note=box.locator('textarea');
          await note.fill('Maputo');
          await box.locator('button.main').click();
          assert.equal(await note.inputValue(),'');
        }
        if(slug==='mediapulse'){
          await box.locator('select').selectOption({index:0});
          await box.locator('button.main').click();
          await box.locator('progress[value="100"]').waitFor();
        }
        if(slug==='folderx')await box.locator('button.main').click();
        if(slug==='simlab'){
          await box.locator('select').selectOption({index:1});
          assert.match(await box.locator('output').innerText(),/4.94/);
        }
        if(slug==='dex'){
          await page.locator('.search input').fill('/calc 12 + 8');
          assert.ok((await page.locator('.results').innerText()).includes('20'));
        }
        const result=await box.evaluate(el=>[innerWidth,document.documentElement.scrollWidth,el.clientWidth,el.scrollWidth]);
        console.log('LAYOUT',slug,...result);
        assert.equal(result[0],width);
        assert.ok(result[1]<=width+1 && result[3]<=result[2]+1);
      } catch(error){console.error('CHECK',slug,width,error.message.slice(0,160));process.exitCode=1;}
      finally{await page.close()}
    }
  } finally {await browser.close()}
})();
