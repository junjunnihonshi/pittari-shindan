// Run against the locally built preview only. All third-party requests are intercepted.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import puppeteer from 'puppeteer-core'
const base = process.env.CRO6_BASE_URL || 'http://127.0.0.1:4173'
const origin = new URL(base).origin
assert.ok(['127.0.0.1','localhost','[::1]'].includes(new URL(base).hostname),'Local preview only')
const candidates=[process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','C:/Program Files/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium','/usr/bin/google-chrome'].filter(Boolean)
const executablePath=candidates.find(p=>fs.existsSync(p))
assert.ok(executablePath,'Set CHROME_PATH to Chrome or Edge')
const browser=await puppeteer.launch({executablePath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']})
try {
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(String(e)))
 await page.setRequestInterception(true)
 page.on('request',r=>{const u=new URL(r.url());if(u.origin===origin||['data:','blob:','about:'].includes(u.protocol))void r.continue();else void r.abort()})
 await page.evaluateOnNewDocument(()=>{
   window.__cro6=[];window.gtag=(...args)=>window.__cro6.push(args)
   document.addEventListener('click',e=>{if(e.target.closest?.('.affiliate-ad a'))e.preventDefault()})
 })
 const open=async(path)=>{await page.goto(base+path,{waitUntil:'networkidle0'});await page.waitForSelector('.paid-cro-card');await page.evaluate(()=>{window.gtag=(...args)=>window.__cro6.push(args)})}
 for(const width of [320,375,390,768,1024,1280,1440,1920,2560]){
  await page.setViewport({width,height:width<768?844:900})
  await open('/lp/internet/')
  const result=await page.evaluate(()=>{const a=document.querySelector('.paid-cro-card .affiliate-ad a');const b=a.getBoundingClientRect();return {overflow:document.documentElement.scrollWidth>window.innerWidth+1,firstTop:Math.round(b.top),firstBottom:Math.round(b.bottom),links:document.querySelectorAll('.paid-cro-card .affiliate-ad a').length,robots:document.querySelector('meta[name="robots"]')?.content,canonical:!!document.querySelector('link[rel="canonical"]'),banners:document.querySelectorAll('.ad-banner').length,duplicate:document.querySelectorAll('#inet-services').length}})
  assert.ok(!result.overflow,`overflow ${width}`);assert.ok(result.links>0);assert.ok(result.robots?.includes('noindex'));assert.equal(result.canonical,false);assert.equal(result.banners,0);assert.equal(result.duplicate,1)
  console.log(`${width}px PASS ${JSON.stringify(result)}`)
 }
 await page.setViewport({width:390,height:844})
 for(const line of ['fiber','home-router','mobile-wifi']){
  await open(`/lp/internet/?line=${line}`)
  const names=await page.$$eval('.paid-cro-card h3',els=>els.map(e=>e.textContent))
  if(line!=='fiber')assert.ok(names.includes('BIGLOBE WiMAX +5G'),line)
  assert.ok(names.every(n=>!n.includes('GMO')&&!n.includes('FreeMax')),line)
 }
 await open('/lp/internet/?line=home-router')
 await page.click('.paid-cro-primary')
 for(const name of ['はい','できない','料金条件']){
  await page.evaluate(label=>{const b=[...document.querySelectorAll('.paid-cro-quick button')].find(b=>b.textContent.trim()===label);if(!b)throw Error(label);b.click()},name)
  await new Promise(r=>setTimeout(r,150))
 }
 assert.ok(await page.$eval('.paid-cro-note',e=>e.textContent.includes('簡易診断')))
 assert.equal(await page.$$eval('.paid-cro-card',els=>els.some(e=>e.innerText.includes('工事：必要な場合あり'))),false)
 await page.$eval('.paid-cro-card .affiliate-ad a',a=>a.scrollIntoView({block:'center'}))
 await new Promise(r=>setTimeout(r,1300))
 await page.click('.paid-cro-card .affiliate-ad a')
 const events=await page.evaluate(()=>window.__cro6.filter(a=>a[0]==='event'))
 for(const e of ['paid_quick_start','paid_quick_complete','offer_impression','offer_click'])assert.ok(events.some(a=>a[1]===e),`missing ${e}`)
 assert.equal(events.filter(a=>a[1]==='offer_click').length,1)
 assert.ok(events.filter(a=>a[1]==='offer_click'||a[1]==='offer_impression').every(a=>a[2].traffic_type==='paid_lp'))
 await page.goto(base+'/diagnosis/internet/',{waitUntil:'networkidle0'})
 assert.equal(await page.$('.paid-cro'),null);assert.ok(await page.$('.inet-fv'));assert.equal(await page.$('.site-header--paid-cro'),null)
 assert.ok(!await page.$eval('meta[name="robots"]',e=>e.content.includes('noindex')))
 assert.deepEqual(errors,[])
 console.log('CRO V6 browser smoke PASS; all external requests blocked')
}finally{await browser.close()}
