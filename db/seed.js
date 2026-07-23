const bcrypt = require('bcryptjs');
const { run, get, all } = require('./index');
const initDb = require('./init');

const sampleCategories = [
  { name: 'Electronics', slug: 'electronics', icon: 'fa-laptop' },
  { name: 'Audio & Sound', slug: 'audio', icon: 'fa-headphones' },
  { name: 'Fashion & Wear', slug: 'fashion', icon: 'fa-tshirt' },
  { name: 'Home & Office', slug: 'home-office', icon: 'fa-chair' },
  { name: 'Gaming', slug: 'gaming', icon: 'fa-gamepad' }
];

const sampleProducts = [
  {
    category: 'electronics',
    name: 'AeroBook Pro 15 M3 Studio',
    slug: 'aerobook-pro-15-m3-studio',
    description: 'Ultra-thin workspace power station featuring 16-inch 120Hz Retina Display, 32GB Unified Memory, and 1TB NVMe Storage.',
    price: 1299.99,
    original_price: 1499.99,
    stock: 25,
    rating: 4.9,
    review_count: 34,
    image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&q=80',
      'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=800&q=80'
    ]),
    badge: 'Featured',
    specs: JSON.stringify({
      "Processor": "M3 Ultra 12-Core",
      "RAM": "32GB LPDDR5",
      "Storage": "1TB High-Speed SSD",
      "Display": "15.6 inch 3.2K OLED 120Hz",
      "Battery": "Up to 18 Hours"
    })
  },
  {
    category: 'audio',
    name: 'Pulse FX Noise-Canceling Headphones',
    slug: 'pulse-fx-noise-canceling-headphones',
    description: 'Immersive audio experience featuring active noise-canceling (ANC), spatial sound audio tuning, and plush memory foam cushions.',
    price: 249.99,
    original_price: 299.99,
    stock: 40,
    rating: 4.8,
    review_count: 58,
    image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80',
      'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&q=80'
    ]),
    badge: 'Sale',
    specs: JSON.stringify({
      "Battery Life": "40 Hours",
      "Connectivity": "Bluetooth 5.3 & 3.5mm",
      "Drivers": "40mm Neodymium Dynamic",
      "Weight": "250g",
      "Color": "Matte Obsidian Black"
    })
  },
  {
    category: 'electronics',
    name: 'Lumix Alpha Smart Watch Series X',
    slug: 'lumix-alpha-smart-watch-series-x',
    description: 'Next-gen smartwatch with AMOLED touch display, real-time health monitoring, GPS tracking, and 7-day battery life.',
    price: 189.50,
    original_price: 220.00,
    stock: 30,
    rating: 4.7,
    review_count: 42,
    image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?w=800&q=80'
    ]),
    badge: 'New',
    specs: JSON.stringify({
      "Screen": "1.9-inch Sapphire AMOLED",
      "Sensors": "Heart Rate, SpO2, ECG, Sleep",
      "Water Resistance": "5 ATM (50m)",
      "OS Compatibility": "iOS & Android"
    })
  },
  {
    category: 'audio',
    name: 'SoundWave Portable Bass Speaker',
    slug: 'soundwave-portable-bass-speaker',
    description: '360° surround acoustic bluetooth speaker with IP67 waterproof rating, deep bass radiators, and built-in party light show.',
    price: 89.99,
    original_price: 119.99,
    stock: 60,
    rating: 4.6,
    review_count: 27,
    image_url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80'
    ]),
    badge: 'Hot',
    specs: JSON.stringify({
      "Output Power": "30W Peak",
      "Playtime": "20 Hours",
      "Waterproof": "IP67 Rated",
      "Wireless Range": "30 Meters"
    })
  },
  {
    category: 'fashion',
    name: 'Urban Tech Water-Resistant Backpack',
    slug: 'urban-tech-water-resistant-backpack',
    description: 'Ergonomic urban backpack featuring padded laptop sleeve up to 16", anti-theft hidden pockets, and built-in USB charging port.',
    price: 69.95,
    original_price: 89.95,
    stock: 50,
    rating: 4.9,
    review_count: 65,
    image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80'
    ]),
    badge: 'Popular',
    specs: JSON.stringify({
      "Capacity": "28 Liters",
      "Material": "Ballistic 900D Nylon",
      "Laptop Compartment": "Fits up to 16-inch",
      "Weight": "0.85 kg"
    })
  },
  {
    category: 'home-office',
    name: 'ErgoComfort Pro Mesh Desk Chair',
    slug: 'ergocomfort-pro-mesh-desk-chair',
    description: 'Full-body ergonomic office chair featuring adjustable dynamic lumbar support, 3D armrests, and breathable high-tension mesh.',
    price: 349.00,
    original_price: 420.00,
    stock: 15,
    rating: 4.8,
    review_count: 19,
    image_url: 'https://images.unsplash.com/photo-1580481072645-022f9a6d8310?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1580481072645-022f9a6d8310?w=800&q=80'
    ]),
    badge: 'Featured',
    specs: JSON.stringify({
      "Max Capacity": "150 kg (330 lbs)",
      "Recline Angle": "90° to 135°",
      "Base": "Heavy-Duty Aluminum Alloy",
      "Warranty": "3 Years"
    })
  },
  {
    category: 'gaming',
    name: 'Vortex RGB Mechanical Gaming Keyboard',
    slug: 'vortex-rgb-mechanical-gaming-keyboard',
    description: 'Hot-swappable mechanical keyboard with custom linear switches, per-key RGB backlighting, and solid aluminum chassis.',
    price: 119.99,
    original_price: 149.99,
    stock: 45,
    rating: 4.9,
    review_count: 51,
    image_url: 'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1511467687858-23d96c32e4ae?w=800&q=80'
    ]),
    badge: 'Hot',
    specs: JSON.stringify({
      "Switch Type": "Red Linear Mechanical",
      "Keycaps": "Double-shot PBT",
      "Polling Rate": "1000Hz (1ms)",
      "Connection": "Detachable Type-C"
    })
  },
  {
    category: 'gaming',
    name: 'CyberPrecision Wireless Gaming Mouse',
    slug: 'cyberprecision-wireless-gaming-mouse',
    description: 'Ultra-lightweight 58g gaming mouse with 26K DPI optical sensor, zero-latency wireless tech, and 80-hour battery life.',
    price: 79.99,
    original_price: 99.99,
    stock: 35,
    rating: 4.7,
    review_count: 38,
    image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&q=80'
    ]),
    badge: 'New',
    specs: JSON.stringify({
      "Sensor": "PAW3395 26,000 DPI",
      "Weight": "58 grams",
      "Battery": "80 Hours Playtime",
      "Switches": "Optical 90M Clicks"
    })
  },

  // ===== NEWLY ADDED ITEMS =====
  {
    category: 'gaming',
    name: 'Apex Ultra 34 Curved OLED Gaming Monitor',
    slug: 'apex-ultra-34-curved-oled-gaming-monitor',
    description: 'Ultrawide 34-inch 175Hz 0.03ms OLED gaming curved display with HDR True Black 400 and NVIDIA G-SYNC Ultimate.',
    price: 899.99,
    original_price: 1049.99,
    stock: 12,
    rating: 4.95,
    review_count: 23,
    image_url: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&q=80'
    ]),
    badge: 'Featured',
    specs: JSON.stringify({
      "Screen Size": "34-inch 1800R Curved OLED",
      "Refresh Rate": "175Hz",
      "Response Time": "0.03ms GTG",
      "Resolution": "3440 x 1440 WQHD"
    })
  },
  {
    category: 'audio',
    name: 'AcousticPro Studio Reference Monitors',
    slug: 'acousticpro-studio-reference-monitors',
    description: 'Active bi-amplified studio nearfield speakers providing flat frequency response for precise audio mixing and mastering.',
    price: 299.99,
    original_price: 349.99,
    stock: 20,
    rating: 4.8,
    review_count: 16,
    image_url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=800&q=80'
    ]),
    badge: 'Sale',
    specs: JSON.stringify({
      "Woofer": "5-inch Kevlar Cone",
      "Tweeter": "1-inch Silk Dome",
      "Frequency Response": "43Hz - 30kHz",
      "Amplifier Class": "Class D Bi-Amp 100W"
    })
  },
  {
    category: 'electronics',
    name: 'Titanium Multi-Device Wireless Charger',
    slug: 'titanium-multi-device-wireless-charger',
    description: '3-in-1 magnetic fast wireless charging dock for smartphone, smartwatch, and wireless earbuds with smart temperature control.',
    price: 49.99,
    original_price: 69.99,
    stock: 75,
    rating: 4.65,
    review_count: 48,
    image_url: 'https://images.unsplash.com/photo-1622445268465-843d63b2cf97?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1622445268465-843d63b2cf97?w=800&q=80'
    ]),
    badge: 'Hot',
    specs: JSON.stringify({
      "Max Output": "15W Fast Charge",
      "Compatibility": "MagSafe & Qi Enabled",
      "Material": "Anodized Aluminum & Glass",
      "Cable": "Braided USB-C to USB-C 1.5m"
    })
  },
  {
    category: 'audio',
    name: 'Streamer Pro XLR Condenser Microphone',
    slug: 'streamer-pro-xlr-condenser-microphone',
    description: 'Professional cardioid condenser microphone tailored for voiceover artists, podcasters, and content creators.',
    price: 169.99,
    original_price: 199.99,
    stock: 28,
    rating: 4.85,
    review_count: 31,
    image_url: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&q=80'
    ]),
    badge: 'Popular',
    specs: JSON.stringify({
      "Capsule": "25mm Large Diaphragm",
      "Polar Pattern": "Cardioid",
      "Connector": "3-Pin Gold-Plated XLR",
      "Includes": "Heavy-Duty Shock Mount & Pop Filter"
    })
  },
  {
    category: 'fashion',
    name: 'Cyberpunk Techwear Modular Hoodie',
    slug: 'cyberpunk-techwear-modular-hoodie',
    description: 'Weatherproof breathable fleece techwear hoodie featuring magnetic utility pockets, thumbhole cuffs, and high collar design.',
    price: 119.50,
    original_price: 139.50,
    stock: 40,
    rating: 4.75,
    review_count: 29,
    image_url: 'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=800&q=80'
    ]),
    badge: 'New',
    specs: JSON.stringify({
      "Fabric": "Heavyweight Cotton-Poly Tech Blend",
      "Waterproofing": "DWR Coated",
      "Pockets": "6 Tactical Pockets",
      "Fit": "Relaxed Urban Oversized"
    })
  },
  {
    category: 'home-office',
    name: 'Minimalist Solid Walnut Desk Organizer',
    slug: 'minimalist-solid-walnut-desk-organizer',
    description: 'Handcrafted solid American walnut wood desk tray with integrated phone stand, pen slots, and brass accent tray.',
    price: 59.00,
    original_price: 75.00,
    stock: 35,
    rating: 4.9,
    review_count: 21,
    image_url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&q=80'
    ]),
    badge: 'Featured',
    specs: JSON.stringify({
      "Wood": "100% Solid Natural Walnut",
      "Finish": "Organic Natural Wax Oil",
      "Dimensions": "28 x 18 x 2.5 cm",
      "Weight": "650g"
    })
  },
  {
    category: 'audio',
    name: 'TrueWireless Pro Active ANC Earbuds',
    slug: 'truewireless-pro-active-anc-earbuds',
    description: 'Compact wireless earbuds with adaptive noise cancellation, transparency audio mode, and wireless charging case.',
    price: 139.99,
    original_price: 169.99,
    stock: 55,
    rating: 4.7,
    review_count: 62,
    image_url: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=800&q=80'
    ]),
    badge: 'Sale',
    specs: JSON.stringify({
      "ANC Level": "Up to -35dB Reduction",
      "Total Playtime": "32 Hours with Case",
      "Water Resistance": "IPX5 Sweatproof",
      "Codecs": "AAC, SBC, LDAC High-Res"
    })
  },
  {
    category: 'home-office',
    name: 'Smart Dual-Motor Electric Standing Desk',
    slug: 'smart-dual-motor-electric-standing-desk',
    description: 'Height-adjustable standing desk with dual whisper-quiet motors, 4 memory height presets, and cable management tray.',
    price: 449.00,
    original_price: 520.00,
    stock: 10,
    rating: 4.95,
    review_count: 14,
    image_url: 'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=800&q=80',
    gallery: JSON.stringify([
      'https://images.unsplash.com/photo-1595515106969-1ce29566ff1c?w=800&q=80'
    ]),
    badge: 'Featured',
    specs: JSON.stringify({
      "Height Range": "71 cm to 119 cm",
      "Weight Capacity": "120 kg (265 lbs)",
      "Desktop Material": "Eco-Friendly Bamboo Top 140x70cm",
      "Motor": "Dual Silent Motor (<45dB)"
    })
  }
];

const sampleReviews = [
  { product_id: 1, user_name: 'Alex Rivera', rating: 5, comment: 'Phenomenal laptop! The screen quality is mind-blowing and compiles code in seconds.' },
  { product_id: 1, user_name: 'Sarah Chen', rating: 5, comment: 'Sleek, fast, silent, and battery lasts all day. Highly recommended!' },
  { product_id: 2, user_name: 'Marcus Vance', rating: 5, comment: 'The ANC cancels out all ambient noise on my flights. Very comfortable fit.' },
  { product_id: 2, user_name: 'Emily Davis', rating: 4, comment: 'Great sound reproduction and battery life. Bass is punchy!' }
];

async function seed() {
  await initDb();

  console.log('🌱 Seeding Database...');

  // 1. Seed Categories
  for (const cat of sampleCategories) {
    const existing = await get(`SELECT id FROM categories WHERE slug = ?`, [cat.slug]);
    if (!existing) {
      await run(`INSERT INTO categories (name, slug, icon) VALUES (?, ?, ?)`, [cat.name, cat.slug, cat.icon]);
    }
  }

  // 2. Seed User (Demo User)
  const existingUser = await get(`SELECT id FROM users WHERE email = ?`, ['demo@codealpha.com']);
  let demoUserId;
  if (!existingUser) {
    const hashedPassword = await bcrypt.hash('password123', 10);
    const result = await run(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`,
      ['Demo User', 'demo@codealpha.com', hashedPassword, 'user']
    );
    demoUserId = result.id;
    console.log('👤 Created demo user: demo@codealpha.com / password123');
  } else {
    demoUserId = existingUser.id;
  }

  // 3. Seed Products
  for (const p of sampleProducts) {
    const catRow = await get(`SELECT id FROM categories WHERE slug = ?`, [p.category]);
    const catId = catRow ? catRow.id : 1;

    const existingP = await get(`SELECT id FROM products WHERE slug = ?`, [p.slug]);
    if (!existingP) {
      await run(
        `INSERT INTO products (category_id, name, slug, description, price, original_price, stock, rating, review_count, image_url, gallery, badge, specs)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [catId, p.name, p.slug, p.description, p.price, p.original_price, p.stock, p.rating, p.review_count, p.image_url, p.gallery, p.badge, p.specs]
      );
      console.log(`➕ Added product: ${p.name}`);
    }
  }

  // 4. Seed Reviews
  for (const r of sampleReviews) {
    const existingR = await get(`SELECT id FROM reviews WHERE product_id = ? AND user_name = ?`, [r.product_id, r.user_name]);
    if (!existingR) {
      await run(
        `INSERT INTO reviews (product_id, user_name, rating, comment) VALUES (?, ?, ?, ?)`,
        [r.product_id, r.user_name, r.rating, r.comment]
      );
    }
  }

  console.log('🎉 Seeding completed successfully!');
}

if (require.main === module) {
  seed().then(() => process.exit(0)).catch(err => {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  });
}

module.exports = seed;
