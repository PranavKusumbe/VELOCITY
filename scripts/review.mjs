import {spawn} from 'node:child_process'
import {mkdir,writeFile} from 'node:fs/promises'
import {chromium} from 'playwright-core'
import binary from '@sparticuz/chromium'
import {AxeBuilder} from '@axe-core/playwright'
import assert from 'node:assert/strict'
import {setTimeout as wait} from 'node:timers/promises'
const url='http://127.0.0.1:3221'
const server=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','3221','-H','127.0.0.1'],{stdio:'inherit'})
let browser
try{
 await mkdir('reviews',{recursive:true})
 await wait(1800)
 const executablePath=process.env.CHROME_PATH||await binary.executablePath()
 browser=await chromium.launch({executablePath,args:binary.args.filter(a=>a!=='--single-process'),headless:true})
 const context=await browser.newContext()
 const p=await context.newPage()
 p.setDefaultTimeout(8000)
 p.on('pageerror',e=>console.log('Page error',e.message))
 for(const route of ['','design','experience','configure']){
 await p.goto(url+'/'+route,{timeout:30000})
 await p.waitForTimeout(1000)
 for(const width of [320,375,390,768,1024,1440,1920,2560]){
 const height=width<750?844:width===768?1024:Math.max(800,Math.round(width*.625))
 await p.setViewportSize({width,height})
 await p.waitForTimeout(200)
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width,route+' overflow '+width)
 if(width===390||width===1440){
 await p.waitForTimeout(550)
 await p.screenshot({path:'reviews/'+(route||'home')+width+'.jpg',quality:85})
 }
 }
 console.log('Image check',route,await p.evaluate(()=>Array.from(document.images).filter(i=>i.complete&&!i.naturalWidth).map(i=>i.alt)))
 console.log('Widths passed',route||'home')
 const issues=(await new AxeBuilder({page:p}).analyze()).violations
 console.log('Axe',route||'home',JSON.stringify(issues.map(x=>[x.id,x.nodes.length])))
 await p.setViewportSize({width:1440,height:900})
 if(route==='design'){await p.locator('.dot').last().click();await p.getByRole('heading',{name:'Carbon fibre'}).waitFor()}
 if(route==='experience'){
 await p.getByText('Track',{exact:true}).click()
 const pedal=p.locator('.hold')
 await pedal.scrollIntoViewIfNeeded();await pedal.focus();await p.keyboard.down('Space');await wait(900)
 assert.ok(parseInt(await p.locator('.digits').innerText())>0)
 await p.keyboard.up('Space')
 }
 if(route==='configure'){
 for(const label of ['Racing Red','Saddle','Save configuration','Reset','Restore'])await p.getByRole('button',{name:label}).click()
 assert.match(await p.locator('.summary').innerText(),/1,970,000/)
 await p.reload({timeout:25000})
 await p.getByText('$1,970,000').waitFor()
 }
 }
 console.log('Interaction checks passed')
 if(process.env.VERCEL_ENV==='preview'){
const sheet=await context.newPage()
 await sheet.setContent('<canvas width="960" height="460"></canvas>')
 let index=0
 for (const name of ['home','design','experience','configure']){
 for(const w of [1440,390]){
 const raw=await (await import('node:fs/promises')).readFile('reviews/'+name+w+'.jpg','base64')
 await sheet.evaluate(async({index,raw})=>{
 const ctx=document.querySelector('canvas').getContext('2d')
 const img=new Image()
 img.src='data:image/jpeg;base64,'+raw;await img.decode()
 const mobile=index%2
 ctx.drawImage(img, (Math.floor(index/2)%2)*480+(mobile?370:0),Math.floor(index/4)*230,mobile?106:368,230)
 },{index,raw})
 index++
 }}
 const data=await sheet.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.62).split(',')[1])
 for(let j=0;j<data.length;j+=1600)console.log('V1shot'+j+':'+data.slice(j,j+1600))
 await sheet.close()
}
 await browser.close()
 const {default:lighthouse}=await import('lighthouse')
 const {launch}=await import('chrome-launcher')
 const chrome=await launch({chromePath:executablePath,chromeFlags:[...binary.args,'--headless','--no-sandbox']})
 try{
 const {lhr}=await lighthouse(url,{port:chrome.port,throttlingMethod:'provided',onlyCategories:['performance','accessibility'],logLevel:'error'})
 console.log('Lighthouse mobile',lhr.categories.performance.score,lhr.categories.accessibility.score,lhr.runtimeError,lhr.runWarnings,lhr.audits['largest-contentful-paint'].errorMessage)
 }finally{await chrome.kill()}
}finally{await browser?.close();server.kill()}
