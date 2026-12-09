import assert from 'node:assert/strict';
import {chromium,devices} from 'playwright-core';
import {pathToFileURL} from 'node:url';
const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
const url = pathToFileURL(process.cwd()+'/dist/persian-search-match.html').href;
let passes=0;
try {
 for (const [name,options] of [['Desktop',{viewport:{width:1280,height:900}}],['Mobile',{...devices['Pixel 7'],viewport:{width:360,height:780}}]]) {
  const context=await browser.newContext({...options,offline:true});
  const page=await context.newPage();
  const errors=[],remote=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.on('request',r=>{if(r.url().startsWith('http')) remote.push(r.url());});
  await page.goto(url);
  const input=page.getByRole('textbox',{name:'جست‌وجو در جدول'});
  await input.waitFor();
  assert.equal(await page.locator('html').getAttribute('dir'),'rtl');
  assert.equal(await page.locator('tbody tr').count(),9);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(name==='Mobile') assert(await page.locator('.table-wrap').evaluate(el=>el.scrollWidth>el.clientWidth));
  console.log(name+': offline render, RTL, and contained table layout');passes++;
  await input.fill('علي');
  assert.deepEqual(await page.locator('tbody mark').allTextContents(),['علی','علی']);
  const example=page.getByRole('button',{name:'بدون نیم‌فاصله'});
  if(name==='Mobile') await example.tap(); else await example.click();
  assert.deepEqual(await page.locator('tbody mark').allTextContents(),['دانش\u200cآموز']);
  assert.equal(await example.getAttribute('aria-pressed'),'true');
  assert(await input.evaluate(el=>el===document.activeElement));
  console.log(name+': aliases and exact original-text highlighting');passes++;
  await page.getByRole('button',{name:'شماره با ارقام فارسی'}).click();
  assert.deepEqual(await page.locator('tbody mark').allTextContents(),['00218']);
  await input.fill('218');
  assert.equal(await page.locator('tbody mark').count(),0);
  await page.getByText('نتیجه‌ای نیست.',{exact:false}).waitFor();
  await page.getByRole('button',{name:'پاک کردن'}).click();
  assert.equal(await input.inputValue(),'');
  assert.equal(await page.locator('tbody tr').count(),9);
  assert(await input.evaluate(el=>el===document.activeElement));
  assert.deepEqual(errors,[]);
  assert.deepEqual(remote,[]);
  console.log(name+': exact ID, empty state, clear, no JS errors or network');passes++;
  await context.close();
 }
 console.log(`${passes}/6 browser checks passed in Chromium ${browser.version()}`);
} finally {await browser.close();}
