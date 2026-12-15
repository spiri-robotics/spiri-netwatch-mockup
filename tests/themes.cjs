// Optional browser check. Run with Playwright and its Chromium browser installed.
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const {resolve} = require('node:path');
const {chromium} = require('playwright');

test('OpenBridge themes keep chart series distinct and consistent across views', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  t.after(()=>browser.close());
  const page = await browser.newPage({reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  const url = pathToFileURL(resolve(__dirname,'../index.html')).href;
  await page.goto(url);
  for (const theme of ['bright','day','dusk','night']) {
    await page.selectOption('#theme',theme);
    await page.waitForSelector('#timeBars rect');
    const colors = await page.evaluate(()=>{
      const style = (selector,pseudo)=>getComputedStyle(document.querySelector(selector),pseudo);
      return {
        user:style('#lgU').stroke, notice:style('#lgNotice').stroke,
        key:style('#timeKey span','::before').backgroundColor,
        tree:style('#tree .bar .u').backgroundColor,
        bars:style('#timeBars rect[fill="var(--nw-user-color)"]').fill,
        preview:style('.bp-page').backgroundColor, background:style('#overviewPane').backgroundColor,
        nav:style('#views a[aria-current]').color,
        selected:style('html').getPropertyValue('--on-selected-active-color').trim()
      };
    });
    for (const area of ['key','tree','bars']) assert.equal(colors[area],colors.user,theme+' '+area);
    assert.equal(colors.preview,colors.background,theme);
    assert.equal(colors.nav,colors.selected,theme);
    // Protect the blue and green meanings even when Night changes the primary UI accent.
    const [r,g,b] = colors.user.match(/\d+/g).map(Number);
    const [nr,ng,nb] = colors.notice.match(/\d+/g).map(Number);
    assert(b>g && b>r && ng>nr && ng>nb,theme);
    await page.click('[data-view=sessions]');
    await page.waitForSelector('#sessionRows .sessionRate svg');
    const lines=await page.locator('#sessionRows .sessionRate svg').evaluateAll(
      items=>items.slice(0,2).map(svg=>getComputedStyle(svg).color));
    assert.deepEqual(lines,[colors.user,colors.notice],theme);
    await page.click('[data-view=overview]');
  }
  assert.deepEqual(errors,[]);
});

test('Daylight caution and warning paths and dots use OpenBridge POI outlines', async t => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  t.after(()=>browser.close());
  const page = await browser.newPage({reducedMotion:'reduce'});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'#view=rules');
  await page.selectOption('#theme','day');
  const rule = page.locator('#watchList tr').filter({hasText:'Geographically distinct'});
  await rule.locator('.on').check();
  for (const [action,fill,edge] of [['mark','alert-caution','alert-caution-outline'],['warning','alert-warning','on-warning']]) {
    await rule.locator('.act').selectOption(action);
    await page.click('[data-view=overview]');
    await page.waitForSelector("#cv");
    // Observe the actual drawing commands while the overview settles without replacing the canvas.
    const painted = await page.evaluate(async ([fill,edge])=>{
      const context = document.querySelector('#cv').getContext('2d');
      const color = name=>{
        const probe = document.createElement('canvas').getContext('2d');
        probe.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--'+name+'-color');
        return probe.fillStyle;
      };
      const inside=color(fill), outside=color(edge);
      const result={line:false,arc:false,dot:false,ring:false};
      let previous, circle;
      const original={};
      for (const key of ['beginPath','arc','stroke','fill']) {
        original[key]=context[key];
        context[key]=function(...args) {
          if (key==='beginPath') {previous=null;circle=false;}
          if (key==='arc') circle=true;
          if (key==='stroke') {
            if (this.strokeStyle===inside && previous===this.lineWidth+2)
              result[circle?'ring':this.getLineDash().length?'arc':'line']=true;
            previous=this.strokeStyle===outside?this.lineWidth:null;
          }
          if (key==='fill' && circle && previous===2 && this.fillStyle===inside) result.dot=true;
          return original[key].apply(this,args);
        };
      }
      for (let i=0; i<20 && !Object.values(result).every(Boolean); i++) await new Promise(requestAnimationFrame);
      Object.assign(context,original);
      return result;
    },[fill,edge]);
    assert.deepEqual(painted,{line:true,arc:true,dot:true,ring:true},action);
    await page.click('[data-view=rules]');
  }
  assert.deepEqual(errors,[]);
});
