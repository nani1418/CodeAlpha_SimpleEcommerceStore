const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

async function recordDemo() {
  console.log('🎥 Launching browser recorder...');
  
  const videosDir = path.join(__dirname, 'videos');
  if (!fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir, { recursive: true });
  }

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: {
      dir: videosDir,
      size: { width: 1280, height: 720 }
    }
  });

  const page = await context.newPage();

  console.log('🌐 Step 1: Navigating to E-Commerce Store at http://localhost:3000...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  console.log('🔍 Step 2: Hovering Hero & Scrolling to Catalog...');
  await page.click('a[href="#catalog"]');
  await page.waitForTimeout(2000);

  console.log('🎧 Step 3: Filtering Audio & Sound Category...');
  await page.click('button[data-category="audio"]');
  await page.waitForTimeout(2500);

  console.log('👁️ Step 4: Quick View Product Modal...');
  await page.click('.product-card .quick-view-overlay button');
  await page.waitForTimeout(3000);

  console.log('✖️ Closing Modal...');
  await page.click('#closeProductModal');
  await page.waitForTimeout(1500);

  console.log('🛒 Step 5: Adding Items to Cart...');
  const addBtns = await page.$$('.add-to-cart-btn');
  if (addBtns.length > 0) await addBtns[0].click();
  await page.waitForTimeout(1000);
  if (addBtns.length > 1) await addBtns[1].click();
  await page.waitForTimeout(1500);

  console.log('🛍️ Step 6: Opening Cart Drawer & Applying Coupon ALPHA10...');
  await page.click('#cartTriggerBtn');
  await page.waitForTimeout(2000);
  await page.fill('#couponInput', 'ALPHA10');
  await page.click('#applyCouponBtn');
  await page.waitForTimeout(2000);

  console.log('💳 Step 7: Proceeding to Multi-step Checkout...');
  await page.click('#checkoutBtn');
  await page.waitForTimeout(2000);

  console.log('📝 Filling Shipping Information...');
  await page.fill('#shipFullName', 'Alex Rivera');
  await page.fill('#shipEmail', 'demo@codealpha.com');
  await page.fill('#shipAddress', '123 Tech Blvd, Suite 400');
  await page.fill('#shipCity', 'San Francisco');
  await page.fill('#shipPostal', '94107');
  await page.waitForTimeout(1500);

  await page.click('#toStep2Btn');
  await page.waitForTimeout(2000);

  console.log('🔒 Placing Order...');
  await page.click('#placeOrderBtn');
  await page.waitForTimeout(4000);

  console.log('🎉 Final Receipt Screen Verified!');
  await page.waitForTimeout(2000);

  const video = page.video();
  await context.close();
  await browser.close();

  if (video) {
    const videoPath = await video.path();
    const targetPath = path.join(__dirname, 'CodeAlpha_ECommerce_Demo.webm');
    fs.copyFileSync(videoPath, targetPath);
    console.log(`✅ Video recorded and saved to: ${targetPath}`);
  }
}

recordDemo().catch(err => {
  console.error('❌ Video recording failed:', err);
  process.exit(1);
});
