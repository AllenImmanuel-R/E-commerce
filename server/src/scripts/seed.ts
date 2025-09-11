import { connectDb } from '../config/db';
import { ProductModel } from '../models/Product';
import { UserModel } from '../models/User';
import bcrypt from 'bcryptjs';

async function main() {
  await connectDb();
  // Ensure demo users
  const demoPassword = await bcrypt.hash('demo123', 10);
  const seller = await UserModel.findOneAndUpdate(
    { email: 'seller@demo.com' },
    {
      $setOnInsert: {
        email: 'seller@demo.com',
        name: 'Demo Seller',
        role: 'seller',
        passwordHash: demoPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=seller@demo.com'
      }
    },
    { new: true, upsert: true }
  );
  await UserModel.findOneAndUpdate(
    { email: 'buyer@demo.com' },
    {
      $setOnInsert: {
        email: 'buyer@demo.com',
        name: 'Demo Buyer',
        role: 'buyer',
        passwordHash: demoPassword,
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=buyer@demo.com'
      }
    },
    { new: true, upsert: true }
  );

  // Top-up seeding: ensure at least 20 products per category
  const count = await ProductModel.countDocuments();
  if (count === 0) {
    const categories = ['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Food', 'Books'];
    const productNamesByCategory: Record<string, string[]> = {
      Electronics: [
        'Wireless Noise‑Canceling Headphones',
        'Bluetooth Earbuds Pro',
        '4K Ultra HD Smart TV 55"',
        'USB‑C Fast Charging Cable (2m)',
        'Portable Bluetooth Speaker',
        'Smart Fitness Watch Series 7',
        'Mechanical Gaming Keyboard RGB',
        '1080p USB Webcam with Microphone',
        'Wireless Charging Pad 15W',
        'Action Camera 4K Waterproof',
        'External SSD 1TB USB‑C',
        'Laptop Stand Adjustable Aluminum',
        'Noise‑Canceling Office Headset',
        'Dash Cam 2K Front and Cabin',
        'USB‑C Hub 8‑in‑1',
        'True Wireless Earbuds ANC',
        'Smart Home Wi‑Fi Plug (2‑Pack)',
        'LED Monitor 27" 144Hz',
        'Soundbar with Subwoofer',
        'Wireless Mouse Silent Click'
      ],
      Fashion: [
        'Organic Cotton Crewneck T‑Shirt',
        'Slim Fit Stretch Jeans',
        'Classic Leather Belt',
        'Lightweight Hooded Windbreaker',
        'Merino Wool Sweater',
        'Canvas Sneakers Low‑Top',
        'Linen Button‑Down Shirt',
        'Athleisure Jogger Pants',
        'Classic Denim Jacket',
        'Everyday Cotton Socks (5‑Pack)',
        'Crossbody Messenger Bag',
        'Quartz Analog Wrist Watch',
        'Knitted Beanie Hat',
        'Aviator Sunglasses UV400',
        'Summer Floral Dress',
        'Leather Chelsea Boots',
        'Performance Running Shorts',
        'Oversized Hoodie',
        'Ribbed Tank Top',
        'Cashmere Scarf'
      ],
      'Home & Garden': [
        'Modern LED Desk Lamp',
        'Aromatherapy Essential Oil Diffuser',
        'Bamboo Cutting Board Set',
        'Ceramic Planter Pot 8"',
        'Memory Foam Pillow',
        'Stainless Steel Water Bottle 1L',
        'Non‑stick Frying Pan 12"',
        'Cordless Handheld Vacuum',
        'Velvet Throw Pillow Covers (2‑Pack)',
        'Indoor Herb Garden Kit',
        'Bath Towel Set (4‑Piece)',
        'Electric Kettle 1.7L',
        'Knife Set with Block (6‑Piece)',
        'Air Purifier HEPA Filter',
        'Laundry Basket Foldable',
        'Picture Frame Set (6‑Pack)',
        'Blackout Curtains 52x84"',
        'Kitchen Utensil Set (10‑Piece)',
        'Adjustable Shower Head',
        'Scented Candle Set'
      ],
      Sports: [
        'Breathable Running Shoes',
        'Yoga Mat Non‑Slip 6mm',
        'Adjustable Dumbbell 25lb',
        'Cycling Helmet Lightweight',
        'Stainless Steel Shaker Bottle',
        'Compression Athletic Socks',
        'Foam Roller 18"',
        'Hiking Backpack 30L',
        'Skipping Rope Speed',
        'Soccer Ball Match Size 5',
        'Basketball Indoor/Outdoor',
        'Resistance Bands Set',
        'Gym Gloves Padded',
        'Swim Goggles Anti‑Fog',
        'Tennis Racket Graphite',
        'Golf Gloves Pair',
        'Fitness Tracker HR',
        'Camping Lantern LED',
        'Sports Headband Sweat‑Wicking',
        'Portable Bike Pump'
      ],
      Food: [
        'Artisan Whole Bean Coffee 1lb',
        'Organic Green Tea Sachets (50)',
        'Dark Chocolate Almond Bars',
        'Granola Crunch Honey & Oats',
        'Extra Virgin Olive Oil 500ml',
        'Gourmet Hot Sauce Trio',
        'Protein Powder Vanilla 2lb',
        'Gluten‑Free Pasta Fusilli',
        'Cold Brew Coffee Concentrate',
        'Matcha Latte Mix',
        'Dried Mango Slices',
        'Peanut Butter Creamy 16oz',
        'Trail Mix Deluxe 24oz',
        'Sourdough Crackers Sea Salt',
        'Herbal Tea Sampler',
        'Organic Maple Syrup Grade A',
        'Almond Flour 2lb',
        'Balsamic Vinegar 250ml',
        'Pistachios Roasted & Salted',
        'Instant Oatmeal Cups (6‑Pack)'
      ],
      Books: [
        'The Minimalist Home Handbook',
        'Mastering TypeScript, 3rd Edition',
        'Clean Architecture Illustrated',
        'Designing Data‑Intensive Apps Guide',
        'The Coffee Lover’s Companion',
        'Plant Care for Beginners',
        'Mindfulness in 10 Minutes a Day',
        'Running Faster After 30',
        'The Essential Cookbook',
        'Modern UI Patterns',
        'Building RESTful APIs with Node',
        'Practical React Patterns',
        'Healthy Meal Prep 101',
        'The Weekend Gardener',
        'Beginner’s Yoga Manual',
        'Travel Photography Field Guide',
        'Habits for Productive Living',
        'Negotiation Tactics That Work',
        'Sneaker Culture A to Z',
        'The Ultimate Camping Guide'
      ]
    };
    const imagesByCategory: Record<string, string[]> = {
      Electronics: [
        'https://images.unsplash.com/photo-1518442362160-438f36896a9b?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1511381939415-c1c76caa2c1f?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=640&h=640&fit=crop'
      ],
      Fashion: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1520975982211-230a7a0eda7b?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1483982629821-34dfb7a438a0?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1514996937319-344454492b37?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1503342217505-b0a15cf70489?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1516822003754-cca485356ecb?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1520974735194-5f7fcd1d6cde?w=640&h=640&fit=crop'
      ],
      'Home & Garden': [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1501045661006-fcebe0257c3f?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1487017159836-4e23ece2e4cf?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1493666438817-866a91353ca9?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1499673610122-01c7122c5dcb?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1493665289536-7ead52f69d19?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1523419409543-a6b490b78dc5?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=640&h=640&fit=crop'
      ],
      Sports: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1521417534745-b67c3ed626fe?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1519500528352-2d1460418d93?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1519741497674-611481863552?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1471295253337-3ceaaedca402?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1502810190503-8303352d34ea?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1526403228208-8b6c4ba3b8a0?w=640&h=640&fit=crop'
      ],
      Food: [
        'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1467453678174-768ec283a940?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1506354666786-959d6d497f1a?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=640&h=640&fit=crop'
      ],
      Books: [
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1496104679561-38b3b4d1d3ed?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1491841651911-c44c30c34548?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1526318472351-c75fcf070305?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=640&h=640&fit=crop',
        'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=640&h=640&fit=crop'
      ],
    };

    const keywordImages: Record<string, Record<string, string[]>> = {
      Electronics: {
        headphones: [
          'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=640&h=640&fit=crop',
          'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=640&h=640&fit=crop'
        ],
        earbuds: [
          'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=640&h=640&fit=crop'
        ],
        tv: [
          'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=640&h=640&fit=crop'
        ],
        camera: [
          'https://images.unsplash.com/photo-1519183071298-a2962be96f83?w=640&h=640&fit=crop'
        ],
        keyboard: [
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=640&h=640&fit=crop'
        ],
        ssd: [
          'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=640&h=640&fit=crop'
        ],
        webcam: [
          'https://images.unsplash.com/photo-1590086782883-6b27d5f50f87?w=640&h=640&fit=crop'
        ],
        mouse: [
          'https://images.unsplash.com/photo-1516703999151-8870a2f9f8c1?w=640&h=640&fit=crop'
        ],
        speaker: [
          'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=640&h=640&fit=crop'
        ],
        charger: [
          'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=640&h=640&fit=crop'
        ],
        usb: [
          'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=640&h=640&fit=crop'
        ],
        cable: [
          'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=640&h=640&fit=crop'
        ],
        charging: [
          'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=640&h=640&fit=crop'
        ],
        pad: [
          'https://images.unsplash.com/photo-1609599006353-844e145f76d3?w=640&h=640&fit=crop'
        ],
        monitor: [
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=640&h=640&fit=crop'
        ],
        hub: [
          'https://images.unsplash.com/photo-1555421689-43cad7100751?w=640&h=640&fit=crop'
        ],
        plug: [
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=640&h=640&fit=crop'
        ],
        watch: [
          'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=640&h=640&fit=crop'
        ],
        fitness: [
          'https://images.unsplash.com/photo-1599058945522-28d584b6f22d?w=640&h=640&fit=crop'
        ],
        laptop: [
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=640&h=640&fit=crop'
        ],
        stand: [
          'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=640&h=640&fit=crop'
        ],
        dash: [
          'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=640&h=640&fit=crop'
        ],
        cam: [
          'https://images.unsplash.com/photo-1519183071298-a2962be96f83?w=640&h=640&fit=crop'
        ],
      },
      Fashion: {
        jeans: [ 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=640&h=640&fit=crop' ],
        tshirt: [ 'https://images.unsplash.com/photo-1516822003754-cca485356ecb?w=640&h=640&fit=crop' ],
        sneakers: [ 'https://images.unsplash.com/photo-1519741497674-611481863552?w=640&h=640&fit=crop' ],
        dress: [ 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=640&h=640&fit=crop' ],
        belt: [ 'https://images.unsplash.com/photo-1520975982211-230a7a0eda7b?w=640&h=640&fit=crop' ],
        watch: [ 'https://images.unsplash.com/photo-1503602642458-232111445657?w=640&h=640&fit=crop' ],
        sunglasses: [ 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?w=640&h=640&fit=crop' ],
        jacket: [ 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=640&h=640&fit=crop' ],
        hoodie: [ 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=640&h=640&fit=crop' ],
        bag: [ 'https://images.unsplash.com/photo-1520974735194-5f7fcd1d6cde?w=640&h=640&fit=crop' ],
      },
      'Home & Garden': {
        lamp: [ 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=640&h=640&fit=crop' ],
        diffuser: [ 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?w=640&h=640&fit=crop' ],
        planter: [ 'https://images.unsplash.com/photo-1523419409543-a6b490b78dc5?w=640&h=640&fit=crop' ],
        kettle: [ 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=640&h=640&fit=crop' ],
        pan: [ 'https://images.unsplash.com/photo-1501045661006-fcebe0257c3f?w=640&h=640&fit=crop' ],
        pillow: [ 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=640&h=640&fit=crop' ],
        vacuum: [ 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=640&h=640&fit=crop' ],
      },
      Sports: {
        shoes: [ 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=640&h=640&fit=crop' ],
        dumbbell: [ 'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=640&h=640&fit=crop' ],
        helmet: [ 'https://images.unsplash.com/photo-1485968579580-b6d095142e6e?w=640&h=640&fit=crop' ],
        yoga: [ 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=640&h=640&fit=crop' ],
        ball: [ 'https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?w=640&h=640&fit=crop' ],
        racket: [ 'https://images.unsplash.com/photo-1519741497674-611481863552?w=640&h=640&fit=crop' ],
      },
      Food: {
        coffee: [ 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=640&h=640&fit=crop' ],
        tea: [ 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=640&h=640&fit=crop' ],
        chocolate: [ 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=640&h=640&fit=crop' ],
        granola: [ 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=640&h=640&fit=crop' ],
        oil: [ 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=640&h=640&fit=crop' ],
        pasta: [ 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=640&h=640&fit=crop' ],
        sauce: [ 'https://images.unsplash.com/photo-1515003197210-e0cd71810b5f?w=640&h=640&fit=crop' ],
        protein: [ 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=640&h=640&fit=crop' ],
        mango: [ 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=640&h=640&fit=crop' ],
        peanut: [ 'https://images.unsplash.com/photo-1502741338009-cac2772e18bc?w=640&h=640&fit=crop' ],
      },
      Books: {
        cookbook: [ 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=640&h=640&fit=crop' ],
        typescript: [ 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=640&h=640&fit=crop' ],
        architecture: [ 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=640&h=640&fit=crop' ],
        gardening: [ 'https://images.unsplash.com/photo-1526318472351-c75fcf070305?w=640&h=640&fit=crop' ],
        yoga: [ 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=640&h=640&fit=crop' ],
        photography: [ 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=640&h=640&fit=crop' ],
      },
    };

    const pickImageForName = (name: string, category: string, fallbackPool: string[]) => {
      const tokens = name.toLowerCase().replace(/[^a-z0-9\s]/g, '').split(/\s+/);
      const map = keywordImages[category] || {};
      for (const [kw, urls] of Object.entries(map)) {
        if (tokens.some(t => t.includes(kw))) {
          return urls[0];
        }
      }
      // stable fallback based on name hash
      const hash = tokens.join('-').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
      return fallbackPool[hash % fallbackPool.length];
    };

    const productsToInsert: any[] = [];
    const randomFloat = (min: number, max: number) => Math.round((Math.random() * (max - min) + min) * 100) / 100;
    const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

    for (const cat of categories) {
      for (let i = 1; i <= 20; i++) {
        const price = randomFloat(10, 500);
        const rating = randomFloat(3, 5);
        const reviewsCount = randomInt(5, 200);
        const pool = productNamesByCategory[cat] || productNamesByCategory['Electronics'];
        const name = pool[(i - 1) % pool.length];
        const image = pickImageForName(name, cat, imagesByCategory[cat] || imagesByCategory['Electronics']);
        const tags = [cat.toLowerCase(), 'popular', i % 2 === 0 ? 'new' : 'classic'];
        const reviewDetails = Array.from({ length: 5 }).map((_, idx) => ({
          user: `user${i}_${idx}@demo.com`,
          rating: randomFloat(3, 5),
          comment: (() => {
            const lower = name.toLowerCase();
            if (cat === 'Electronics' && (lower.includes('cable') || lower.includes('usb'))) {
              return 'Charges fast and the braided cable feels sturdy.';
            }
            if (cat === 'Electronics' && (lower.includes('headphone') || lower.includes('earbud'))) {
              return 'Sound quality is excellent with comfortable fit.';
            }
            if (cat === 'Fashion') return 'Comfortable, fits well, and looks great.';
            if (cat === 'Home & Garden') return 'Well built and looks fantastic at home.';
            if (cat === 'Sports') return 'Lightweight and perfect for daily workouts.';
            if (cat === 'Food') return 'Delicious and fresh. Would buy again!';
            if (cat === 'Books') return 'Very informative and engaging read.';
            return 'Great product and value for money.';
          })(),
          createdAt: new Date(Date.now() - randomInt(1, 120) * 86400000),
        }));
        productsToInsert.push({
          name,
          price,
          image,
          rating,
          reviews: reviewDetails.length,
          sellerId: seller.id,
          category: cat,
          stockCount: randomInt(10, 500),
          description: `${name} — premium ${cat.toLowerCase()} built for daily use. Features durable materials, modern design, and reliable performance.`,
          tags,
          reviewDetails,
        });
      }
    }

    await ProductModel.insertMany(productsToInsert);
    console.log(`Seeded demo users and ${productsToInsert.length} products under demo seller.`);
  } else {
    const categories = ['Electronics', 'Fashion', 'Home & Garden', 'Sports', 'Food', 'Books'];
    const desiredPerCategory = 20;
    const randomFloat = (min: number, max: number) => Math.round((Math.random() * (max - min) + min) * 100) / 100;
    const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

    let totalAdded = 0;
    for (const cat of categories) {
      const existing = await ProductModel.countDocuments({ category: cat });
      const toAdd = Math.max(0, desiredPerCategory - existing);
      if (toAdd === 0) continue;

      const imgPool = {
        Electronics: [
          'https://images.unsplash.com/photo-1518442362160-438f36896a9b?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1518779578993-ec3579fee39f?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1519046904884-53103b34b206?w=400&h=400&fit=crop'
        ],
        Fashion: [
          'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1520975982211-230a7a0eda7b?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1483982629821-34dfb7a438a0?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=400&h=400&fit=crop'
        ],
        'Home & Garden': [
          'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1501045661006-fcebe0257c3f?w=400&h=400&fit=crop'
        ],
        Sports: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=400&fit=crop'
        ],
        Food: [
          'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1467453678174-768ec283a940?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&h=400&fit=crop'
        ],
        Books: [
          'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&h=400&fit=crop',
          'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=400&fit=crop'
        ],
      } as Record<string, string[]>;

      const productPool = productNamesByCategory[cat] || productNamesByCategory['Electronics'];
      const docs: any[] = [];
      for (let i = 1; i <= toAdd; i++) {
        const price = randomFloat(10, 500);
        const rating = randomFloat(3, 5);
        const idx = existing + i;
        const name = productPool[(idx - 1) % productPool.length];
        const image = pickImageForName(name, cat, imgPool[cat] || imgPool['Electronics']);
        const reviewDetails = Array.from({ length: 5 }).map((_, r) => ({
          user: `user${idx}_${r}@demo.com`,
          rating: randomFloat(3, 5),
          comment: (() => {
            const lower = name.toLowerCase();
            if (cat === 'Electronics' && (lower.includes('cable') || lower.includes('usb'))) {
              return 'Transfers data quickly and feels durable.';
            }
            if (cat === 'Electronics' && (lower.includes('headphone') || lower.includes('earbud'))) {
              return 'Great sound and battery life.';
            }
            if (cat === 'Fashion') return 'Good quality fabric and comfortable fit.';
            if (cat === 'Home & Garden') return 'Stylish and easy to maintain.';
            if (cat === 'Sports') return 'Perfect for training sessions.';
            if (cat === 'Food') return 'Tastes great and well packaged.';
            if (cat === 'Books') return 'Well written and informative.';
            return 'Highly recommended!';
          })(),
          createdAt: new Date(Date.now() - randomInt(1, 120) * 86400000),
        }));
        docs.push({
          name,
          price,
          image,
          rating,
          reviews: reviewDetails.length,
          sellerId: seller.id,
          category: cat,
          stockCount: randomInt(10, 500),
          description: `${name} — premium ${cat.toLowerCase()} built for daily use. Features durable materials, modern design, and reliable performance.`,
          tags: [cat.toLowerCase(), 'popular'],
          reviewDetails,
        });
      }

      if (docs.length) {
        await ProductModel.insertMany(docs);
        totalAdded += docs.length;
      }
    }
    console.log(`Products already seeded: ${count}. Topped up with ${totalAdded} products where needed.`);
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});


