import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 } });
  const page = await ctx.newPage();
  await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 15000 });
  await page.waitForTimeout(2000);

  // Test 1: Scroll down fast → video should play forward
  console.log('=== Test: Scroll down ===');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(300);
  
  let state = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { time: v?.currentTime, rate: v?.playbackRate, paused: v?.paused };
  });
  console.log(`Before scroll: time=${state.time?.toFixed(1)}s rate=${state.rate} paused=${state.paused}`);

  // Simulate scroll wheel by rapidly changing scroll position
  for (let i = 0; i < 20; i++) {
    await page.evaluate((step) => window.scrollTo({ top: step * 50, behavior: 'instant' }), i);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(400);

  state = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { time: v?.currentTime, rate: v?.playbackRate, paused: v?.paused };
  });
  console.log(`After scroll down: time=${state.time?.toFixed(1)}s rate=${state.rate} paused=${state.paused}`);
  const movedForward = (state.time || 0) > 0;
  console.log(`Video advanced: ${movedForward ? '✅' : '⚠️ (may need more scroll)'}`);
  
  // Test 2: Scroll back up → video should play backward  
  console.log('\n=== Test: Scroll up ===');
  for (let i = 20; i >= 0; i--) {
    await page.evaluate((step) => window.scrollTo({ top: step * 50, behavior: 'instant' }), i);
    await page.waitForTimeout(16);
  }
  await page.waitForTimeout(400);

  state = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { time: v?.currentTime, rate: v?.playbackRate, paused: v?.paused };
  });
  console.log(`After scroll up: time=${state.time?.toFixed(1)}s rate=${state.rate} paused=${state.paused}`);

  // Test 3: No scroll → should pause
  console.log('\n=== Test: Idle pause ===');
  await page.waitForTimeout(500);
  state = await page.evaluate(() => {
    const v = document.querySelector('video');
    return { time: v?.currentTime, rate: v?.playbackRate, paused: v?.paused };
  });
  console.log(`After idle: time=${state.time?.toFixed(1)}s rate=${state.rate} paused=${state.paused}`);
  console.log(`Paused on idle: ${state.paused ? '✅' : '⚠️'}`);

  // Test 4: Layout check
  const layout = await page.evaluate(() => {
    const hero = document.querySelector('[class*="hero"]');
    const canvas = document.querySelector('[class*="canvas"]');
    return {
      heroOk: hero?.getBoundingClientRect().width === window.innerWidth,
      canvasOk: canvas?.getBoundingClientRect().width <= window.innerWidth,
    };
  });
  console.log(`\nLayout: hero=${layout.heroOk ? '✅' : '❌'} canvas=${layout.canvasOk ? '✅' : '❌'}`);

  await browser.close();
})();
