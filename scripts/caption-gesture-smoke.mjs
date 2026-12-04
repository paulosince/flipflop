import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {preview} from 'vite';

const server=await preview({preview:{host:'127.0.0.1',port:4174,strictPort:true}});
let browser;
try {
  browser=await chromium.launch({
    headless:true,
    ...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{})
  });
  const page=await browser.newPage({
    viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'
  });
  page.setDefaultTimeout(6000);
  await page.route(/^https:/,route=>route.abort());
  const cdp=await page.context().newCDPSession(page);
  await page.goto('http://127.0.0.1:4174/flipflop/',{waitUntil:'domcontentloaded'});
  const card=page.locator('#feed > .post-card').first();
  const face=()=>card.locator('.deck-stack > .post-visual:not([inert])');
  async function index(value){
    await page.waitForFunction(expected=>
      document.querySelector('#feed > .post-card:first-child .deck-stack > .post-visual:not([inert])')?.dataset.index===String(expected),value);
  }
  async function swipe(locator,dx,dy){
    const box=await locator.boundingBox();
    assert.ok(box,'swipe target must be visible');
    const x=Math.round(box.x+box.width/2),y=Math.round(box.y+box.height/2);
    const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]});
    await send('touchStart',x,y);
    for(let i=1;i<=10;i++)await send('touchMove',x+dx*i/10,y+dy*i/10);
    await send('touchEnd');
  }
  async function installLongCaption(){
    // Keep a stable overflow fixture even if editors shorten this post later.
    await face().locator('.slide-subtitle').evaluate(text=>{
      const extra=document.createElement('span');
      extra.className='slide-more-text';
      extra.hidden=true;
      extra.textContent='\n\n'+('Uma linha longa para conferir a rolagem da legenda. '.repeat(120));
      text.replaceChildren('A primeira linha fica sempre visível.',extra);
      text.closest('[data-slide-caption]').querySelector('[data-caption-more]').hidden=false;
    });
    return face().locator('[data-caption-more]');
  }

  await index(0);
  await swipe(face().locator('.slide-title'),-140,0);
  await index(1);

  const disclosure=await installLongCaption();
  await disclosure.tap();
  assert.equal(await disclosure.getAttribute('aria-expanded'),'true','a tap on mais expands the text');
  const text=face().locator('.slide-subtitle');
  await swipe(text,0,-110);
  await page.waitForFunction(()=>document.querySelector('#feed > .post-card:first-child .post-visual:not([inert]) .slide-subtitle')?.scrollTop>0);
  await index(1);
  assert.equal(await page.locator('dialog[open]').count(),0);
  await swipe(text,-140,0);
  await index(2);

  const secondDisclosure=await installLongCaption();
  await secondDisclosure.tap();
  assert.equal(await secondDisclosure.getAttribute('aria-expanded'),'true');
  const oldButton=await secondDisclosure.elementHandle();
  await swipe(secondDisclosure,145,0);
  await index(1);
  assert.equal(await oldButton.getAttribute('aria-expanded'),'true','a swipe starting on menos does not also click it');
  // Let native momentum and tap suppression from the preceding swipe finish.
  await page.waitForTimeout(450);
  await disclosure.tap();
  await page.waitForFunction(()=>document.querySelector('#feed > .post-card:first-child .post-visual:not([inert]) [data-caption-more]')?.getAttribute('aria-expanded')==='false');
  assert.equal(await disclosure.getAttribute('aria-expanded'),'false','a tap on menos still collapses the text');
  assert.equal(await page.locator('dialog[open]').count(),0);
  await card.locator('.story-bars [data-page="0"]').tap();
  await index(0);
  await face().locator('.scene-image').tap({position:{x:120,y:130}});
  await page.locator('.magazine-reader[open]').waitFor();
  console.log('Mobile touch smoke passed: collapsed caption, vertical scroll, expanded caption, disclosure swipe/taps, reader tap.');
} finally {
  await browser?.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
