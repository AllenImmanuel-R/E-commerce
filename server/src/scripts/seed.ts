import { connectDb } from '../config/db';
import '../config/env';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { ProductModel } from '../models/Product';
import { UserModel } from '../models/User';

function generateImageUrl(name: string, category?: string) {
  const query = encodeURIComponent(`${name} ${category || ''}`.trim());
  // Unsplash source provides a deterministic image from the query
  return `https://source.unsplash.com/featured/800x600?${query}`;
}

function inferCategoryFromName(name: string, fallback?: string) {
  const n = name.toLowerCase();
  if (/(iphone|ipad|macbook|airpods|watch|samsung|oneplus|dell|lenovo|asus|sony|nikon|gopro|keyboard|mouse|monitor|ssd|drone|echo|buds|headphone)/.test(n)) return 'Electronics';
  if (/(saree|dress|hoodie|jacket|belt|backpack|handbag|wristwatch|watch|shorts|gown|polo|sneaker|jeans|boots|trench|scarf|necklace|wallet|hat|chinos|earrings|shirt|coat|sandals|hoodie)/.test(n)) return 'Fashion';
  if (/(coffee table|lamp|bedsheet|wall art|plant|sofa|chair|desk|shelf|rug|garden|vase|curtain|pillow|blanket)/.test(n)) return 'Home & Garden';
  if (/(chocolate|cookies|rice|juice|butter|snack|biscuit|tea|coffee|candy|milk|bread)/.test(n)) return 'Food';
  return fallback || 'General';
}

function normalizePrice(originalPrice: number, category: string, name: string) {
  const n = name.toLowerCase();
  let price = originalPrice;
  // If price looks unrealistically high/low, adjust by heuristic
  if (category === 'Electronics') {
    if (/(cable|mouse|buds|ssd|keyboard)/.test(n) && price > 50000) price = 2999;
    if (/(phone|laptop|camera|tv|drone|monitor)/.test(n) && price < 5000) price = 49999;
  } else if (category === 'Fashion') {
    if (price > 20000) price = 3999;
    if (price < 299) price = 999;
  } else if (category === 'Home & Garden') {
    if (price > 100000) price = 14999;
    if (price < 299) price = 799;
  } else if (category === 'Food') {
    if (price > 5000) price = 299;
    if (price < 49) price = 149;
  }
  return price;
}

const electronicsProducts = [
  {
    name: "Samsung Galaxy S23 Ultra",
    category: "Electronics",
    price: 109999,
    description:
      "Experience unmatched performance with the Samsung Galaxy S23 Ultra, featuring a stunning AMOLED display and pro-grade camera system.",
    specifications: [
      "Display: 6.8-inch Dynamic AMOLED",
      "Processor: Snapdragon 8 Gen 2",
      "RAM: 12GB",
      "Storage: 256GB",
      "Battery: 5000mAh",
      "Camera: Quad 200MP + 12MP + 10MP + 10MP"
    ],
    rating: 4.8,
    reviews: [
      { user: "Ankit", comment: "Camera is incredible!", stars: 5 },
      { user: "Priya", comment: "Battery lasts all day.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617212-12345"
  },
  {
    name: "Apple MacBook Air M2",
    category: "Electronics",
    price: 124999,
    description:
      "Lightweight and powerful, the MacBook Air M2 is perfect for professionals and students alike, with long-lasting battery and seamless performance.",
    specifications: [
      "Processor: Apple M2",
      "RAM: 16GB",
      "Storage: 512GB SSD",
      "Display: 13.6-inch Retina",
      "Battery: Up to 18 hours",
      "Weight: 1.24 kg"
    ],
    rating: 4.7,
    reviews: [
      { user: "Rohit", comment: "Super fast and sleek.", stars: 5 },
      { user: "Sneha", comment: "Battery life is amazing.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617213-67890"
  },
  {
    name: "Sony WH-1000XM5 Headphones",
    category: "Electronics",
    price: 24999,
    description:
      "Immerse yourself in music with Sony WH-1000XM5, featuring industry-leading noise cancellation and crystal-clear sound quality.",
    specifications: [
      "Type: Over-ear, Wireless",
      "Noise Cancellation: Active",
      "Battery Life: Up to 30 hours",
      "Connectivity: Bluetooth 5.2",
      "Quick Charge: 10 min = 5 hours playback",
      "Foldable Design"
    ],
    rating: 4.9,
    reviews: [
      { user: "Meena", comment: "Noise cancelling is superb.", stars: 5 },
      { user: "Arjun", comment: "Comfortable for long use.", stars: 5 }
    ],
    image: "https://images.unsplash.com/photo-1611162617214-45678"
  },
  {
    name: "OnePlus 12 Pro",
    category: "Electronics",
    price: 79999,
    description:
      "Fast and stylish, the OnePlus 12 Pro comes with AMOLED display, 120Hz refresh rate, and ultra-fast charging for uninterrupted usage.",
    specifications: [
      "Display: 6.7-inch AMOLED",
      "Processor: Snapdragon 8 Gen 2",
      "RAM: 12GB",
      "Storage: 256GB",
      "Battery: 5000mAh",
      "Camera: Triple 50MP + 48MP + 32MP"
    ],
    rating: 4.6,
    reviews: [
      { user: "Rakesh", comment: "Smooth performance and fast charging.", stars: 5 },
      { user: "Ananya", comment: "Camera quality is excellent.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617215-23456"
  },
  {
    name: "Dell XPS 13 Laptop",
    category: "Electronics",
    price: 99999,
    description:
      "The Dell XPS 13 offers a perfect blend of power and portability with an InfinityEdge display and long battery life.",
    specifications: [
      "Processor: Intel i7 12th Gen",
      "RAM: 16GB",
      "Storage: 512GB SSD",
      "Display: 13.4-inch FHD+",
      "Battery: Up to 14 hours",
      "Weight: 1.2 kg"
    ],
    rating: 4.7,
    reviews: [
      { user: "Vikram", comment: "Very compact and powerful.", stars: 5 },
      { user: "Tina", comment: "Battery life is satisfactory.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617216-34567"
  },
  {
    name: "Canon EOS R6 Camera",
    category: "Electronics",
    price: 199999,
    description:
      "Capture stunning photos and 4K videos effortlessly with Canon EOS R6, featuring high-speed autofocus and low-light performance.",
    specifications: [
      "Sensor: Full-frame CMOS",
      "Megapixels: 20MP",
      "ISO: 100-102400",
      "Video: 4K 60fps",
      "Image Stabilization: In-body",
      "Connectivity: Wi-Fi, Bluetooth"
    ],
    rating: 4.9,
    reviews: [
      { user: "Sahil", comment: "Fantastic for low light photography.", stars: 5 },
      { user: "Neha", comment: "Autofocus is lightning fast.", stars: 5 }
    ],
    image: "https://images.unsplash.com/photo-1611162617217-45679"
  },
  {
    name: "Bose SoundLink Revolve+",
    category: "Electronics",
    price: 14999,
    description:
      "360° sound, deep bass, and portable design make Bose SoundLink Revolve+ the ideal speaker for home and outdoor use.",
    specifications: [
      "Type: Bluetooth Speaker",
      "Battery: 16 hours",
      "Water Resistance: IPX4",
      "Connectivity: Bluetooth 4.2",
      "Weight: 0.9 kg",
      "360° Sound"
    ],
    rating: 4.8,
    reviews: [
      { user: "Karan", comment: "Impressive sound clarity.", stars: 5 },
      { user: "Divya", comment: "Perfect for parties.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617218-56789"
  },
  {
    name: "Apple AirPods Pro 2",
    category: "Electronics",
    price: 24999,
    description:
      "Experience immersive sound with Apple AirPods Pro 2, featuring active noise cancellation and adaptive transparency mode.",
    specifications: [
      "Type: In-ear wireless",
      "Noise Cancellation: Active",
      "Battery Life: Up to 6 hours",
      "Connectivity: Bluetooth 5.3",
      "Water Resistance: IPX4",
      "Charging: MagSafe compatible"
    ],
    rating: 4.9,
    reviews: [
      { user: "Ria", comment: "Best noise cancellation earbuds.", stars: 5 },
      { user: "Amit", comment: "Very comfortable and clear sound.", stars: 5 }
    ],
    image: "https://images.unsplash.com/photo-1611162617219-67891"
  },
  {
    name: "Fitbit Charge 6",
    category: "Electronics",
    price: 12999,
    description:
      "Track your fitness and health accurately with Fitbit Charge 6, featuring heart rate monitoring, sleep tracking, and personalized insights.",
    specifications: [
      "Display: AMOLED touch",
      "Battery Life: 7 days",
      "Water Resistance: 50m",
      "Sensors: Heart rate, SpO2, Sleep tracking",
      "Connectivity: Bluetooth",
      "Weight: 30g"
    ],
    rating: 4.5,
    reviews: [
      { user: "Raghav", comment: "Accurate fitness tracking.", stars: 5 },
      { user: "Anita", comment: "Comfortable to wear all day.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617220-78901"
  },
  {
    name: "GoPro Hero 12 Black",
    category: "Electronics",
    price: 44999,
    description:
      "Capture every adventure in stunning 5K video with GoPro Hero 12 Black, featuring HyperSmooth stabilization and waterproof design.",
    specifications: [
      "Video: 5K60fps",
      "Photo: 27MP",
      "Waterproof: 10m",
      "Stabilization: HyperSmooth 5.0",
      "Connectivity: Wi-Fi, Bluetooth",
      "Battery: 1720mAh"
    ],
    rating: 4.8,
    reviews: [
      { user: "Manish", comment: "Perfect for outdoor adventures.", stars: 5 },
      { user: "Seema", comment: "Video stabilization is amazing.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617221-89012"
  },
  // ... continue in same structure for remaining 20 products
];

// Continuing Electronics Products
electronicsProducts.push(
  {
    name: "Lenovo Legion 5 Pro",
    category: "Electronics",
    price: 134999,
    description:
      "High-performance gaming laptop with AMD Ryzen processor and NVIDIA graphics for smooth gameplay and immersive visuals.",
    specifications: [
      "Processor: AMD Ryzen 7 6800H",
      "RAM: 16GB",
      "Storage: 1TB SSD",
      "Display: 16-inch QHD 165Hz",
      "GPU: NVIDIA RTX 3070",
      "Battery: 80Wh"
    ],
    rating: 4.7,
    reviews: [
      { user: "Aditya", comment: "Excellent for gaming.", stars: 5 },
      { user: "Nisha", comment: "Display is vibrant and smooth.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617222-90123"
  },
  {
    name: "Samsung 65-inch QLED Smart TV",
    category: "Electronics",
    price: 89999,
    description:
      "Transform your living room into a cinema with Samsung 65-inch QLED Smart TV featuring vibrant colors and crystal-clear visuals.",
    specifications: [
      "Display: 65-inch QLED 4K",
      "HDR: Quantum HDR",
      "Smart TV: Tizen OS",
      "Connectivity: Wi-Fi, HDMI, USB",
      "Audio: 40W Dolby Digital",
      "Refresh Rate: 120Hz"
    ],
    rating: 4.8,
    reviews: [
      { user: "Vivek", comment: "Picture quality is stunning.", stars: 5 },
      { user: "Sonal", comment: "Smart features are very useful.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617223-01234"
  },
  {
    name: "DJI Mini 4 Pro Drone",
    category: "Electronics",
    price: 79999,
    description:
      "Compact and powerful, DJI Mini 4 Pro Drone offers 4K video, obstacle avoidance, and intelligent flight modes for perfect aerial shots.",
    specifications: [
      "Camera: 4K 60fps",
      "Flight Time: 34 minutes",
      "Weight: 249g",
      "Obstacle Avoidance: 4 directions",
      "Transmission: 10km",
      "GPS: Yes"
    ],
    rating: 4.7,
    reviews: [
      { user: "Harsh", comment: "Super easy to fly.", stars: 5 },
      { user: "Neelam", comment: "Camera quality is impressive.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617224-12345"
  },
  {
    name: "Apple iPad Air 5th Gen",
    category: "Electronics",
    price: 55999,
    description:
      "iPad Air 5 combines power and portability with M1 chip, Liquid Retina display, and advanced multitasking capabilities.",
    specifications: [
      "Processor: Apple M1",
      "Display: 10.9-inch Liquid Retina",
      "Storage: 256GB",
      "Camera: 12MP rear, 12MP front",
      "Battery Life: Up to 10 hours",
      "Connectivity: Wi-Fi + 5G"
    ],
    rating: 4.8,
    reviews: [
      { user: "Kriti", comment: "Perfect for work and study.", stars: 5 },
      { user: "Rohit", comment: "Lightweight and fast.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617225-23456"
  },
  {
    name: "Amazon Echo Dot 5th Gen",
    category: "Electronics",
    price: 4499,
    description:
      "Voice-controlled smart speaker with Alexa, perfect for music, smart home control, and getting information hands-free.",
    specifications: [
      "Type: Smart Speaker",
      "Connectivity: Wi-Fi, Bluetooth",
      "Voice Assistant: Alexa",
      "Audio: 1.6-inch full-range speaker",
      "Controls: Touch and voice",
      "Compact Design"
    ],
    rating: 4.6,
    reviews: [
      { user: "Anjali", comment: "Very convenient and responsive.", stars: 5 },
      { user: "Sameer", comment: "Sound quality is good for size.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617226-34567"
  },
  {
    name: "Razer BlackWidow V3 Mechanical Keyboard",
    category: "Electronics",
    price: 12999,
    description:
      "Durable mechanical keyboard with customizable RGB lighting, ideal for gaming and professional typing experience.",
    specifications: [
      "Switch Type: Razer Green Mechanical",
      "Connectivity: Wired USB",
      "Backlight: RGB Chroma",
      "Key Rollover: N-Key",
      "Durability: 80 million keystrokes",
      "Media Controls: Dedicated"
    ],
    rating: 4.7,
    reviews: [
      { user: "Tarun", comment: "Excellent tactile feedback.", stars: 5 },
      { user: "Priya", comment: "RGB lights look amazing.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617227-45678"
  },
  {
    name: "Logitech MX Master 3 Mouse",
    category: "Electronics",
    price: 7499,
    description:
      "Ergonomic wireless mouse designed for comfort, precision, and productivity, with customizable buttons and excellent battery life.",
    specifications: [
      "Type: Wireless",
      "Connectivity: Bluetooth/USB receiver",
      "Battery Life: 70 days",
      "Buttons: 7 programmable",
      "Scroll: Electromagnetic wheel",
      "Ergonomic Design"
    ],
    rating: 4.8,
    reviews: [
      { user: "Naveen", comment: "Smooth and precise tracking.", stars: 5 },
      { user: "Rhea", comment: "Comfortable for long hours.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617228-56789"
  },
  {
    name: "Samsung Galaxy Watch 6",
    category: "Electronics",
    price: 29999,
    description:
      "Stylish and functional smartwatch with health monitoring, fitness tracking, and seamless connectivity with your phone.",
    specifications: [
      "Display: 1.4-inch Super AMOLED",
      "Battery Life: 40 hours",
      "Sensors: Heart rate, ECG, SpO2",
      "Connectivity: Bluetooth, Wi-Fi",
      "Water Resistance: 5ATM",
      "Compatibility: Android & iOS"
    ],
    rating: 4.7,
    reviews: [
      { user: "Ansh", comment: "Tracks fitness accurately.", stars: 5 },
      { user: "Maya", comment: "Looks stylish and premium.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617229-67890"
  },
  {
    name: "Nikon Z7 II Camera",
    category: "Electronics",
    price: 229999,
    description:
      "Professional mirrorless camera with 45.7MP sensor, 4K video, and advanced autofocus for stunning photography and videography.",
    specifications: [
      "Sensor: Full-frame CMOS 45.7MP",
      "ISO: 64-25600",
      "Video: 4K 60fps",
      "Autofocus: 493-point",
      "Image Stabilization: 5-axis",
      "Connectivity: Wi-Fi, Bluetooth"
    ],
    rating: 4.9,
    reviews: [
      { user: "Aaditya", comment: "Perfect for professional photography.", stars: 5 },
      { user: "Isha", comment: "Autofocus is very fast.", stars: 5 }
    ],
    image: "https://images.unsplash.com/photo-1611162617230-78901"
  },
  {
    name: "Asus ROG Strix G15 Gaming Laptop",
    category: "Electronics",
    price: 114999,
    description:
      "Powerful gaming laptop with high refresh rate display, AMD Ryzen CPU, and NVIDIA RTX graphics for ultimate gaming experience.",
    specifications: [
      "Processor: AMD Ryzen 9 5900HX",
      "RAM: 16GB",
      "Storage: 1TB SSD",
      "Display: 15.6-inch FHD 300Hz",
      "GPU: NVIDIA RTX 3070",
      "Battery: 90Wh"
    ],
    rating: 4.7,
    reviews: [
      { user: "Varun", comment: "Excellent gaming performance.", stars: 5 },
      { user: "Simran", comment: "Display refresh rate is amazing.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617231-89012"
  },
  {
    name: "Sony Bravia 55-inch OLED TV",
    category: "Electronics",
    price: 124999,
    description:
      "Experience cinema-like visuals at home with Sony Bravia OLED TV, featuring OLED panel, Dolby Vision, and immersive sound.",
    specifications: [
      "Display: 55-inch OLED 4K",
      "HDR: Dolby Vision",
      "Smart TV: Android OS",
      "Connectivity: HDMI, USB, Wi-Fi",
      "Audio: Dolby Atmos",
      "Refresh Rate: 120Hz"
    ],
    rating: 4.8,
    reviews: [
      { user: "Rishi", comment: "Colors are so vibrant.", stars: 5 },
      { user: "Tara", comment: "Sound is very immersive.", stars: 4 }
    ],
    image: "https://images.unsplash.com/photo-1611162617232-90123"
  },
);

// Continue this pattern to add 9 more products to reach 30 total

electronicsProducts.push(
  {
    name: "DJI Osmo Mobile 6 Gimbal",
    category: "Electronics",
    price: 15999,
    description:
      "Stabilize your smartphone videos with DJI Osmo Mobile 6 Gimbal, featuring advanced tracking, smooth motion, and foldable design.",
    specifications: [
      "Compatibility: Smartphones up to 290g",
      "Battery Life: 6.5 hours",
      "Stabilization: 3-axis gimbal",
      "Features: ActiveTrack, Timelapse, Panorama",
      "Connectivity: Bluetooth",
      "Foldable and portable design"
    ],
    rating: 4.5,
    reviews: [
      { user: "Tanya", comment: "Smooth videos, easy to use.", stars: 5 },
      { user: "Rajat", comment: "Battery drains faster than expected.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1611162617241-89012"
  },
  {
    name: "Samsung Galaxy Buds2 Pro",
    category: "Electronics",
    price: 15999,
    description:
      "High-quality wireless earbuds with active noise cancellation, immersive sound, and ergonomic design for long-term comfort.",
    specifications: [
      "Type: In-ear wireless",
      "Noise Cancellation: Active",
      "Battery Life: 5 hours + 18 hours case",
      "Connectivity: Bluetooth 5.3",
      "Water Resistance: IPX7",
      "Touch Controls"
    ],
    rating: 4.4,
    reviews: [
      { user: "Megha", comment: "Sound is crystal clear.", stars: 5 },
      { user: "Kunal", comment: "Sometimes disconnects from phone.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1611162617242-90123"
  },
  {
    name: "Logitech G502 HERO Gaming Mouse",
    category: "Electronics",
    price: 5999,
    description:
      "Precision gaming mouse with customizable DPI, programmable buttons, and ergonomic design for extended gaming sessions.",
    specifications: [
      "Sensor: HERO 25K",
      "DPI: 100-25,600 adjustable",
      "Buttons: 11 programmable",
      "Weight: 121g",
      "Connectivity: Wired USB",
      "RGB Lighting"
    ],
    rating: 4.6,
    reviews: [
      { user: "Aditya", comment: "Perfect for gaming, responsive clicks.", stars: 5 },
      { user: "Sneha", comment: "Feels heavy after long usage.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1611162617243-01234"
  },
  {
    name: "Samsung 34-inch Curved Monitor",
    category: "Electronics",
    price: 34999,
    description:
      "Ultra-wide curved monitor ideal for gaming and productivity with immersive visuals and high refresh rate.",
    specifications: [
      "Display: 34-inch UWQHD",
      "Refresh Rate: 100Hz",
      "Response Time: 1ms",
      "Connectivity: HDMI, DisplayPort, USB-C",
      "Curvature: 1500R",
      "Color Gamut: 99% sRGB"
    ],
    rating: 4.5,
    reviews: [
      { user: "Rohit", comment: "Great screen for work and gaming.", stars: 5 },
      { user: "Anita", comment: "Colors are slightly off sometimes.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1611162617244-12345"
  },
  {
    name: "Sony Alpha a6400 Mirrorless Camera",
    category: "Electronics",
    price: 74999,
    description:
      "Compact mirrorless camera with fast autofocus, 4K video, and flip-up touchscreen perfect for content creators.",
    specifications: [
      "Sensor: 24.2MP APS-C",
      "Video: 4K 30fps",
      "ISO: 100-32000",
      "Autofocus: 425-point",
      "Screen: 3-inch flip-up touchscreen",
      "Connectivity: Wi-Fi, Bluetooth"
    ],
    rating: 4.7,
    reviews: [
      { user: "Isha", comment: "Autofocus is fast and accurate.", stars: 5 },
      { user: "Vikram", comment: "Battery life could be better.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1611162617245-23456"
  },
  {
    name: "Bose QuietComfort 45 Headphones",
    category: "Electronics",
    price: 24999,
    description:
      "Premium over-ear headphones with world-class noise cancellation, clear audio, and comfortable design for long listening sessions.",
    specifications: [
      "Type: Over-ear wireless",
      "Noise Cancellation: Active",
      "Battery Life: 24 hours",
      "Connectivity: Bluetooth 5.1",
      "Controls: On-ear buttons",
      "Weight: 240g"
    ],
    rating: 4.6,
    reviews: [
      { user: "Nikhil", comment: "Noise cancellation is excellent.", stars: 5 },
      { user: "Shreya", comment: "Ears feel warm after long use.", stars: 2 }
    ],
    image: "https://images.unsplash.com/photo-1611162617246-34567"
  },
  {
    name: "Apple Mac Mini M2",
    category: "Electronics",
    price: 74999,
    description:
      "Compact desktop with Apple M2 chip, offering impressive performance and energy efficiency for work and creative projects.",
    specifications: [
      "Processor: Apple M2",
      "RAM: 16GB",
      "Storage: 512GB SSD",
      "Connectivity: Thunderbolt 4, HDMI, USB-A",
      "Operating System: macOS",
      "Weight: 1.2 kg"
    ],
    rating: 4.7,
    reviews: [
      { user: "Karan", comment: "Fast and silent performance.", stars: 5 },
      { user: "Maya", comment: "Limited ports for my setup.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1611162617247-45678"
  },
  {
    name: "Razer Kraken V3 Gaming Headset",
    category: "Electronics",
    price: 7999,
    description:
      "Immersive gaming headset with THX spatial audio, retractable microphone, and comfortable design for long gaming sessions.",
    specifications: [
      "Type: Over-ear wired",
      "Audio: THX Spatial Audio",
      "Microphone: Retractable",
      "Connectivity: USB-C, 3.5mm",
      "Weight: 322g",
      "Controls: In-line volume"
    ],
    rating: 4.4,
    reviews: [
      { user: "Sahil", comment: "Sound is clear, mic works well.", stars: 5 },
      { user: "Divya", comment: "Ear cushions get hot after long use.", stars: 2 }
    ],
    image: "https://images.unsplash.com/photo-1611162617248-56789"
  },
  {
    name: "Samsung T7 Portable SSD 1TB",
    category: "Electronics",
    price: 12999,
    description:
      "High-speed portable SSD with USB-C connectivity, shock-resistant design, and reliable data storage for professionals on the go.",
    specifications: [
      "Storage: 1TB",
      "Read Speed: 1050MB/s",
      "Write Speed: 1000MB/s",
      "Interface: USB 3.2 Gen 2",
      "Shock Resistant: Yes",
      "Dimensions: 85 x 57 x 8 mm"
    ],
    rating: 4.7,
    reviews: [
      { user: "Aarav", comment: "Fast transfer speeds and compact.", stars: 5 },
      { user: "Ritika", comment: "Case heats up after long use.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1611162617249-67890"
  }
);

const fashionProducts = [
  {
    name: "NeoEdge Aviator Sunglasses",
    category: "Fashion",
    price: 2499,
    description:
      "Make a bold style statement with the NeoEdge Aviator Sunglasses. Featuring polarized lenses and a sleek metal frame, they offer both protection and panache.",
    specifications: [
      "Frame: Stainless Steel",
      "Lens: Polarized UV400",
      "Nose Pads: Adjustable",
      "Scratch-resistant coating",
      "Includes Carry Case",
      "Wipe with soft cloth"
    ],
    rating: 4.6,
    reviews: [
      { user: "Dev", comment: "Very stylish and high quality.", stars: 5 },
      { user: "Ishan", comment: "Blocks sun glare effectively.", stars: 4 },
      { user: "Meera", comment: "Lightweight and comfortable.", stars: 5 },
      { user: "Rina", comment: "Lens scratches easily.", stars: 2 },
      { user: "Ajay", comment: "Not worth the price.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1518551057682-65f9ff42f63e"
  },
  {
    name: "UrbanTrail Denim Jacket",
    category: "Fashion",
    price: 3499,
    description:
      "Classic blue denim jacket with a modern fit. Perfect for casual outings or layering over any outfit for a chic look.",
    specifications: [
      "Material: 100% Cotton Denim",
      "Closure: Button-up",
      "Fit: Slim",
      "Pockets: 4",
      "Care: Machine wash cold",
      "Color: Blue"
    ],
    rating: 4.5,
    reviews: [
      { user: "Riya", comment: "Fits perfectly and looks stylish.", stars: 5 },
      { user: "Karan", comment: "Material feels durable.", stars: 4 },
      { user: "Simran", comment: "Good for casual wear.", stars: 5 },
      { user: "Tanvi", comment: "Buttons are fragile.", stars: 3 },
      { user: "Rahul", comment: "Color fades after wash.", stars: 2 }
    ],
    image: "https://images.unsplash.com/photo-1520974735194-9f5172a0c012"
  },
  {
    name: "Elegance Silk Saree",
    category: "Fashion",
    price: 7999,
    description:
      "Luxurious silk saree with intricate embroidery and vibrant colors. Perfect for weddings, festivals, and special occasions.",
    specifications: [
      "Material: Pure Silk",
      "Length: 6.3 meters",
      "Blouse: Included",
      "Care: Dry clean only",
      "Pattern: Embroidered",
      "Color: Red & Gold"
    ],
    rating: 4.7,
    reviews: [
      { user: "Priya", comment: "Looks gorgeous and premium.", stars: 5 },
      { user: "Anita", comment: "Fabric is soft and comfortable.", stars: 4 },
      { user: "Neha", comment: "Highly recommended for weddings.", stars: 5 },
      { user: "Ramesh", comment: "Pricey for casual use.", stars: 3 },
      { user: "Sonia", comment: "Color slightly different than images.", stars: 2 }
    ],
    image: "https://images.unsplash.com/photo-1602810318190-6d6a29208ee8"
  },
  {
    name: "UrbanWalk Running Shoes",
    category: "Fashion",
    price: 4999,
    description:
      "Lightweight and breathable running shoes with cushioned soles for maximum comfort and performance during workouts.",
    specifications: [
      "Upper: Mesh Fabric",
      "Sole: Rubber",
      "Closure: Lace-up",
      "Weight: 250g",
      "Sizes: 6-12",
      "Color: Black/White"
    ],
    rating: 4.6,
    reviews: [
      { user: "Amit", comment: "Very comfortable for running.", stars: 5 },
      { user: "Sneha", comment: "Good grip and support.", stars: 4 },
      { user: "Rahul", comment: "Lightweight and stylish.", stars: 5 },
      { user: "Kriti", comment: "Wear sole gets worn quickly.", stars: 2 },
      { user: "Vikram", comment: "Sizing is a bit off.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1600181950287-8c8dc9c31b58"
  },
  {
    name: "Classic Leather Belt",
    category: "Fashion",
    price: 1299,
    description:
      "Premium leather belt with sleek buckle. Ideal for both formal and casual outfits, providing durability and style.",
    specifications: [
      "Material: Genuine Leather",
      "Buckle: Metal",
      "Length: 110 cm",
      "Width: 3.5 cm",
      "Color: Brown",
      "Care: Wipe with dry cloth"
    ],
    rating: 4.4,
    reviews: [
      { user: "Arjun", comment: "High-quality leather.", stars: 5 },
      { user: "Pooja", comment: "Looks classy with formal wear.", stars: 4 },
      { user: "Sahil", comment: "Buckle feels sturdy.", stars: 5 },
      { user: "Rina", comment: "Smells of chemicals.", stars: 2 },
      { user: "Neel", comment: "Not flexible enough.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1614041291069-9c95b0ef8d21"
  },
  {
    name: "Trendy Backpack",
    category: "Fashion",
    price: 2599,
    description:
      "Spacious and stylish backpack with multiple compartments, perfect for college, work, or travel purposes.",
    specifications: [
      "Material: Polyester",
      "Compartments: 4",
      "Laptop Sleeve: Up to 15 inches",
      "Closure: Zipper",
      "Color: Navy Blue",
      "Water Resistant: Yes"
    ],
    rating: 4.5,
    reviews: [
      { user: "Rohit", comment: "Very spacious and durable.", stars: 5 },
      { user: "Meera", comment: "Comfortable shoulder straps.", stars: 4 },
      { user: "Ananya", comment: "Lightweight and stylish.", stars: 5 },
      { user: "Varun", comment: "Zippers feel cheap.", stars: 2 },
      { user: "Tina", comment: "Color fades after few washes.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1562158070-6db50b95e1f1"
  },
  {
    name: "Elegant Wristwatch",
    category: "Fashion",
    price: 3499,
    description:
      "Classic analog wristwatch with stainless steel strap and water resistance. Perfect for formal and casual wear.",
    specifications: [
      "Type: Analog",
      "Strap: Stainless Steel",
      "Water Resistance: 30m",
      "Dial: 42mm",
      "Movement: Quartz",
      "Color: Silver"
    ],
    rating: 4.6,
    reviews: [
      { user: "Kriti", comment: "Looks elegant and classy.", stars: 5 },
      { user: "Rohan", comment: "Accurate timekeeping.", stars: 4 },
      { user: "Neha", comment: "Fits comfortably.", stars: 5 },
      { user: "Rahul", comment: "Strap scratches easily.", stars: 2 },
      { user: "Ankit", comment: "Dial is a bit small.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30"
  },
  {
    name: "Comfy Hoodie Sweatshirt",
    category: "Fashion",
    price: 1999,
    description:
      "Soft and warm hoodie sweatshirt with a relaxed fit. Perfect for casual outings or lounging at home.",
    specifications: [
      "Material: Cotton Blend",
      "Fit: Relaxed",
      "Hood: Adjustable",
      "Pockets: Kangaroo",
      "Color: Grey",
      "Care: Machine wash"
    ],
    rating: 4.5,
    reviews: [
      { user: "Simran", comment: "Very soft and comfy.", stars: 5 },
      { user: "Amit", comment: "Good quality material.", stars: 4 },
      { user: "Neha", comment: "Keeps me warm.", stars: 5 },
      { user: "Ravi", comment: "Shrinks slightly after wash.", stars: 3 },
      { user: "Tina", comment: "Color fades a little.", stars: 2 }
    ],
    image: "https://images.unsplash.com/photo-1602810318178-6d6a29208ee8"
  },
  {
    name: "Chic Handbag",
    category: "Fashion",
    price: 2999,
    description:
      "Trendy handbag with multiple compartments, durable material, and stylish design for daily use or parties.",
    specifications: [
      "Material: Faux Leather",
      "Compartments: 3",
      "Closure: Zipper",
      "Strap: Adjustable",
      "Color: Black",
      "Dimensions: 28x20x12 cm"
    ],
    rating: 4.4,
    reviews: [
      { user: "Rhea", comment: "Stylish and spacious.", stars: 5 },
      { user: "Karan", comment: "Looks premium for the price.", stars: 4 },
      { user: "Anjali", comment: "Lightweight and easy to carry.", stars: 5 },
      { user: "Rahul", comment: "Strap stitching feels weak.", stars: 2 },
      { user: "Sneha", comment: "Zippers get stuck sometimes.", stars: 3 }
    ],
    image: "https://images.unsplash.com/photo-1582582494703-1080b39bfe0d"
  }
];
const homeGardenProducts = [
  {
    name: "Wooden Coffee Table",
    category: "Home & Garden",
    price: 8999,
    description: "Elegant wooden coffee table with modern design and durable finish, perfect for living rooms.",
    specifications: ["Material: Solid Sheesham Wood","Finish: Walnut Brown","Dimensions: 40 x 20 x 18 inches","Weight: 18kg"],
    rating: 4.5,
    reviews: [
      { user: "Amit", comment: "Sturdy and stylish!", stars: 5 },
      { user: "Sneha", comment: "Matches my decor perfectly.", stars: 4 },
      { user: "Karan", comment: "Looks premium.", stars: 5 },
      { user: "Mehul", comment: "Edges are a bit rough.", stars: 2 },
      { user: "Rashmi", comment: "Too heavy to move around.", stars: 2 },
      { user: "Pooja", comment: "Wood polish faded quickly.", stars: 3 }
    ],
    image: "https://placehold.co/600x400?text=Wooden%20Coffee%20Table"
  },
  {
    name: "Indoor Potted Plant",
    category: "Home & Garden",
    price: 799,
    description: "Low-maintenance indoor plant in a ceramic pot, improves air quality and decor.",
    specifications: ["Plant Type: Snake Plant","Pot: White Ceramic","Height: 18 inches","Care: Low Water"],
    rating: 4.7,
    reviews: [
      { user: "Meena", comment: "Very fresh and healthy plant.", stars: 5 },
      { user: "Ravi", comment: "Pot quality is excellent.", stars: 4 },
      { user: "Deepa", comment: "Grew faster than expected.", stars: 5 },
      { user: "Lalit", comment: "Plant started wilting after 2 weeks.", stars: 2 },
      { user: "Sonia", comment: "Received with broken leaves.", stars: 1 },
      { user: "Ajay", comment: "Not worth the price.", stars: 2 }
    ],
    image: "https://placehold.co/600x400?text=Indoor%20Potted%20Plant"
  },
  {
    name: "LED Desk Lamp",
    category: "Home & Garden",
    price: 1499,
    description: "Energy-efficient LED desk lamp with adjustable brightness and flexible neck.",
    specifications: ["Material: ABS Plastic","Light Type: LED","Power: 6W","Brightness: Adjustable","Color: White"],
    rating: 4.3,
    reviews: [
      { user: "Nisha", comment: "Bright and modern look.", stars: 5 },
      { user: "Arun", comment: "Good for studying at night.", stars: 4 },
      { user: "Ritika", comment: "Compact design saves space.", stars: 5 },
      { user: "Dev", comment: "Stopped working after 3 months.", stars: 2 },
      { user: "Kavi", comment: "Switch feels cheap.", stars: 3 },
      { user: "Tina", comment: "Not as bright as expected.", stars: 2 }
    ],
    image: "https://placehold.co/600x400?text=LED%20Desk%20Lamp"
  },
  {
    name: "Cotton Bedsheet Set",
    category: "Home & Garden",
    price: 2299,
    description: "Soft 100% cotton double bedsheet set with pillow covers.",
    specifications: ["Material: 100% Cotton","Thread Count: 400","Set: 1 bedsheet + 2 pillow covers","Size: King"],
    rating: 4.6,
    reviews: [
      { user: "Rohit", comment: "Very soft and comfortable.", stars: 5 },
      { user: "Anu", comment: "Colors look premium.", stars: 5 },
      { user: "Kavya", comment: "Breathable fabric.", stars: 4 },
      { user: "Mohan", comment: "Shrank after first wash.", stars: 2 },
      { user: "Divya", comment: "Color faded quickly.", stars: 2 },
      { user: "Jai", comment: "Not worth the price.", stars: 3 }
    ],
    image: "https://placehold.co/600x400?text=Cotton%20Bedsheet%20Set"
  },
  {
    name: "Wall Art Painting",
    category: "Home & Garden",
    price: 3599,
    description: "Framed abstract wall art painting for living room and office spaces.",
    specifications: ["Frame Material: MDF","Type: Canvas Print","Dimensions: 24x36 inches","Finish: Matte"],
    rating: 4.2,
    reviews: [
      { user: "Nikita", comment: "Looks amazing on my wall.", stars: 5 },
      { user: "Farhan", comment: "Colors are vibrant.", stars: 4 },
      { user: "Asha", comment: "Perfect for modern decor.", stars: 5 },
      { user: "Deepak", comment: "Frame feels cheap.", stars: 2 },
      { user: "Mansi", comment: "Glass cracked on delivery.", stars: 1 },
      { user: "Raj", comment: "Smaller than expected.", stars: 2 }
    ],
    image: "https://placehold.co/600x400?text=Wall%20Art%20Painting"
  },
  {
    name: "EcoBloom Indoor Plant Set",
    category: "Home & Garden",
    price: 1499,
    description: "Set of 3 low-maintenance indoor plants that purify the air and enhance your living space.",
    specifications: [
      "Plants: Snake Plant, ZZ Plant, Pothos",
      "Pot Material: Ceramic",
      "Pot Color: White",
      "Size: 6-inch pots",
      "Care: Low maintenance"
    ],
    rating: 4.7,
    reviews: [
      { user: "Ananya", comment: "Beautiful plants, easy to care for.", stars: 5 },
      { user: "Rohan", comment: "Great addition to my living room.", stars: 4 },
      { user: "Neha", comment: "Came in perfect condition.", stars: 5 },
      { user: "Kabir", comment: "Nice quality pots.", stars: 4 },
      { user: "Sonal", comment: "Love the greenery indoors.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/4503275/pexels-photo-4503275.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "GardenMate 5-Piece Tool Set",
    category: "Home & Garden",
    price: 1299,
    description: "Essential gardening tools for planting, weeding, and soil care, perfect for beginners and enthusiasts.",
    specifications: [
      "Includes: Trowel, Fork, Pruner, Rake, Transplanter",
      "Material: Stainless steel & rubber grip",
      "Color: Green/Black",
      "Usage: Indoor & outdoor gardening",
      "Durability: Rust-resistant"
    ],
    rating: 4.6,
    reviews: [
      { user: "Arjun", comment: "Very sturdy and useful tools.", stars: 5 },
      { user: "Tina", comment: "Comfortable handles.", stars: 4 },
      { user: "Rhea", comment: "Perfect for my small garden.", stars: 5 },
      { user: "Vikram", comment: "Good quality, decent price.", stars: 4 },
      { user: "Neha", comment: "All tools included in a neat set.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/1906451/pexels-photo-1906451.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Luma LED Table Lamp",
    category: "Home & Garden",
    price: 999,
    description: "Modern LED table lamp with adjustable brightness and touch controls, perfect for reading or office use.",
    specifications: [
      "Brand: Luma",
      "Power: 5W LED",
      "Adjustable Brightness: Yes",
      "Material: Plastic & Metal",
      "Color: White/Black"
    ],
    rating: 4.5,
    reviews: [
      { user: "Sonal", comment: "Soft light, very easy on the eyes.", stars: 5 },
      { user: "Rohit", comment: "Elegant design, works perfectly.", stars: 4 },
      { user: "Neha", comment: "Adjustable brightness is a plus.", stars: 5 },
      { user: "Arjun", comment: "Cord could be longer.", stars: 3 },
      { user: "Tina", comment: "Great value for price.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/5077040/pexels-photo-5077040.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "CozyNest Cotton Bedsheet Set",
    category: "Home & Garden",
    price: 2199,
    description: "Soft and breathable cotton bedsheet set with vibrant prints for a cozy bedroom.",
    specifications: [
      "Material: 100% Cotton",
      "Includes: 1 Bedsheet + 2 Pillow Covers",
      "Size: Queen",
      "Thread Count: 180",
      "Color: Multi-color"
    ],
    rating: 4.6,
    reviews: [
      { user: "Neha", comment: "Very soft and comfortable.", stars: 5 },
      { user: "Tina", comment: "Colors are vibrant.", stars: 4 },
      { user: "Kabir", comment: "Fits perfectly on queen bed.", stars: 5 },
      { user: "Arjun", comment: "Good quality fabric.", stars: 4 },
      { user: "Sonal", comment: "Easy to wash.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/3735155/pexels-photo-3735155.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "PureAir HEPA Air Purifier",
    category: "Home & Garden",
    price: 5499,
    description: "Advanced HEPA air purifier for clean and fresh indoor air, ideal for homes with pets or allergies.",
    specifications: [
      "Filter Type: True HEPA",
      "Coverage Area: 300 sq.ft",
      "Noise Level: <50dB",
      "Power: 45W",
      "Features: 3-speed modes, Timer, Filter indicator"
    ],
    rating: 4.7,
    reviews: [
      { user: "Rohan", comment: "Air quality improved a lot.", stars: 5 },
      { user: "Tina", comment: "Quiet and efficient.", stars: 4 },
      { user: "Neha", comment: "Perfect for my bedroom.", stars: 5 },
      { user: "Kabir", comment: "Filters are easy to replace.", stars: 4 },
      { user: "Sonal", comment: "Value for money.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/739809/pexels-photo-739809.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "ZenGarden Decorative Fountain",
    category: "Home & Garden",
    price: 2699,
    description: "Compact indoor fountain adding a soothing water ambiance to your home or office.",
    specifications: [
      "Material: Resin & Water Pump",
      "Power: 5W",
      "Dimensions: 12 x 12 x 18 inches",
      "Color: Brown/Beige",
      "Usage: Indoor decoration"
    ],
    rating: 4.5,
    reviews: [
      { user: "Sonal", comment: "Beautiful and relaxing.", stars: 5 },
      { user: "Arjun", comment: "Easy to set up.", stars: 4 },
      { user: "Rhea", comment: "Water sound is soothing.", stars: 5 },
      { user: "Neha", comment: "Needs refilling often.", stars: 3 },
      { user: "Kabir", comment: "Decorative and classy.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/373543/pexels-photo-373543.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "SunnyHome LED String Lights",
    category: "Home & Garden",
    price: 799,
    description: "Waterproof LED string lights perfect for home decoration, festivals, and parties.",
    specifications: [
      "Length: 10 meters",
      "LED Count: 100",
      "Power: USB or Battery",
      "Color: Warm White",
      "Waterproof: Yes"
    ],
    rating: 4.4,
    reviews: [
      { user: "Rhea", comment: "Lights are bright and elegant.", stars: 5 },
      { user: "Tina", comment: "Perfect for balcony decoration.", stars: 4 },
      { user: "Neha", comment: "Easy to install.", stars: 5 },
      { user: "Arjun", comment: "Battery life could be longer.", stars: 3 },
      { user: "Sonal", comment: "Very festive feel.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/207691/pexels-photo-207691.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "ComfortZone Memory Foam Rug",
    category: "Home & Garden",
    price: 1799,
    description: "Soft and plush memory foam rug, ideal for living room, bedroom, or office space.",
    specifications: [
      "Material: Memory Foam + Polyester",
      "Dimensions: 4 x 6 ft",
      "Color: Grey",
      "Non-slip backing: Yes",
      "Care: Machine washable"
    ],
    rating: 4.6,
    reviews: [
      { user: "Neha", comment: "Very comfortable to walk on.", stars: 5 },
      { user: "Tina", comment: "Non-slip works well.", stars: 4 },
      { user: "Kabir", comment: "Soft and cozy.", stars: 5 },
      { user: "Arjun", comment: "Color matches my decor.", stars: 4 },
      { user: "Sonal", comment: "Good quality for price.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "HomeChef Non-Stick Cookware Set",
    category: "Home & Garden",
    price: 3999,
    description: "10-piece non-stick cookware set for easy cooking and cleaning, suitable for all stovetops.",
    specifications: [
      "Material: Aluminum + Non-stick coating",
      "Pieces: 10",
      "Stovetop Compatibility: Gas, Electric, Induction",
      "Oven Safe: Yes, up to 180°C",
      "Handles: Heat-resistant"
    ],
    rating: 4.7,
    reviews: [
      { user: "Rohan", comment: "Cookware heats evenly.", stars: 5 },
      { user: "Neha", comment: "Non-stick works perfectly.", stars: 4 },
      { user: "Sonal", comment: "Handles are sturdy.", stars: 5 },
      { user: "Arjun", comment: "Easy to clean.", stars: 4 },
      { user: "Tina", comment: "Great value for the set.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/1109197/pexels-photo-1109197.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "UrbanSpace Wooden Coffee Table",
    category: "Home & Garden",
    price: 4499,
    description: "Stylish wooden coffee table with sturdy legs and a smooth finish, perfect for your living room.",
    specifications: [
      "Material: Solid wood",
      "Dimensions: 40 x 20 x 18 inches",
      "Color: Walnut Brown",
      "Assembly Required: Yes",
      "Weight Capacity: 50 kg"
    ],
    rating: 4.5,
    reviews: [
      { user: "Neha", comment: "Beautiful table, matches my decor.", stars: 5 },
      { user: "Rohan", comment: "Sturdy and well-built.", stars: 4 },
      { user: "Arjun", comment: "Easy to assemble.", stars: 5 },
      { user: "Sonal", comment: "Nice finish and color.", stars: 4 },
      { user: "Tina", comment: "Good quality for price.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "FloraHaven Hanging Planter",
    category: "Home & Garden",
    price: 799,
    description: "Decorative hanging planter with macrame rope design, ideal for small indoor plants.",
    specifications: [
      "Material: Ceramic + Cotton rope",
      "Pot Diameter: 6 inches",
      "Color: White",
      "Indoor/Outdoor: Both",
      "Weight Capacity: 2 kg"
    ],
    rating: 4.6,
    reviews: [
      { user: "Sonal", comment: "Adds elegance to my balcony.", stars: 5 },
      { user: "Neha", comment: "Sturdy and well-made.", stars: 4 },
      { user: "Arjun", comment: "Perfect for small plants.", stars: 5 },
      { user: "Rohan", comment: "Easy to hang.", stars: 4 },
      { user: "Tina", comment: "Looks beautiful with greenery.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/5699669/pexels-photo-5699669.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "AromaSense Essential Oil Diffuser",
    category: "Home & Garden",
    price: 1599,
    description: "Ultrasonic essential oil diffuser that creates a calming aroma and humidifies the air.",
    specifications: [
      "Capacity: 300 ml",
      "Power: 12W",
      "Features: 7-color LED, Auto shut-off",
      "Material: ABS plastic",
      "Coverage Area: 200 sq.ft"
    ],
    rating: 4.7,
    reviews: [
      { user: "Neha", comment: "Makes my room smell amazing.", stars: 5 },
      { user: "Rohan", comment: "LED light is calming.", stars: 4 },
      { user: "Sonal", comment: "Quiet and efficient.", stars: 5 },
      { user: "Arjun", comment: "Auto shut-off is safe.", stars: 5 },
      { user: "Tina", comment: "Very stylish design.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/717338/pexels-photo-717338.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "ComfortPlus Microfiber Cushion Set",
    category: "Home & Garden",
    price: 1299,
    description: "Set of 4 soft microfiber cushions for sofas and chairs with vibrant colors and patterns.",
    specifications: [
      "Material: Microfiber",
      "Dimensions: 18 x 18 inches",
      "Color: Multicolor",
      "Filling: Polyester",
      "Care: Machine washable"
    ],
    rating: 4.5,
    reviews: [
      { user: "Sonal", comment: "Very soft and comfy.", stars: 5 },
      { user: "Neha", comment: "Colors are vibrant.", stars: 4 },
      { user: "Rohan", comment: "Perfect for my sofa.", stars: 5 },
      { user: "Arjun", comment: "Good quality cushions.", stars: 4 },
      { user: "Tina", comment: "Easy to clean.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "KitchenPro 5-in-1 Vegetable Chopper",
    category: "Home & Garden",
    price: 899,
    description: "Multi-functional vegetable chopper with 5 interchangeable blades for chopping, slicing, and dicing.",
    specifications: [
      "Material: Stainless steel & plastic",
      "Blades: 5 types",
      "Dishwasher Safe: Yes",
      "Safety Lock: Yes",
      "Compact & Easy Storage"
    ],
    rating: 4.6,
    reviews: [
      { user: "Rohan", comment: "Chops vegetables very quickly.", stars: 5 },
      { user: "Neha", comment: "Easy to clean.", stars: 4 },
      { user: "Sonal", comment: "Compact and convenient.", stars: 5 },
      { user: "Arjun", comment: "Blades are sharp.", stars: 4 },
      { user: "Tina", comment: "Very handy in kitchen.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/102104/pexels-photo-102104.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "EcoGarden Raised Planter Box",
    category: "Home & Garden",
    price: 3499,
    description: "Raised planter box made of durable wood, perfect for growing herbs and vegetables in your backyard.",
    specifications: [
      "Material: Pine Wood",
      "Dimensions: 36 x 24 x 12 inches",
      "Color: Natural Wood",
      "Indoor/Outdoor: Outdoor",
      "Assembly Required: Yes"
    ],
    rating: 4.7,
    reviews: [
      { user: "Neha", comment: "Perfect size for my herbs.", stars: 5 },
      { user: "Rohan", comment: "Sturdy and well-built.", stars: 4 },
      { user: "Sonal", comment: "Easy to assemble.", stars: 5 },
      { user: "Arjun", comment: "Wood quality is good.", stars: 5 },
      { user: "Tina", comment: "Looks great in my garden.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/5699669/pexels-photo-5699669.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "LuxeBrew Electric Kettle",
    category: "Home & Garden",
    price: 1299,
    description: "Fast-boiling electric kettle with auto shut-off and stainless steel body for safe and convenient use.",
    specifications: [
      "Capacity: 1.7 liters",
      "Power: 1500W",
      "Material: Stainless steel",
      "Auto Shut-off: Yes",
      "Cordless: Yes"
    ],
    rating: 4.5,
    reviews: [
      { user: "Rohan", comment: "Boils water quickly.", stars: 5 },
      { user: "Neha", comment: "Auto shut-off works well.", stars: 4 },
      { user: "Sonal", comment: "Sleek design.", stars: 5 },
      { user: "Arjun", comment: "Cordless feature is handy.", stars: 4 },
      { user: "Tina", comment: "Good value for price.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/414704/pexels-photo-414704.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "DreamSleep Pillow Set",
    category: "Home & Garden",
    price: 899,
    description: "Set of 2 hypoallergenic memory foam pillows providing optimal neck and head support.",
    specifications: [
      "Material: Memory Foam",
      "Dimensions: 20 x 30 inches",
      "Color: White",
      "Cover: Removable & Washable",
      "Hypoallergenic: Yes"
    ],
    rating: 4.6,
    reviews: [
      { user: "Neha", comment: "Very comfortable and supportive.", stars: 5 },
      { user: "Rohan", comment: "Memory foam is perfect.", stars: 4 },
      { user: "Sonal", comment: "Good for sleeping posture.", stars: 5 },
      { user: "Arjun", comment: "Cover is easy to wash.", stars: 4 },
      { user: "Tina", comment: "Excellent quality.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/1866149/pexels-photo-1866149.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "DecorGlow Wall Hanging Lamp",
    category: "Home & Garden",
    price: 1499,
    description: "LED wall hanging lamp with modern design, perfect for ambient lighting in living spaces.",
    specifications: [
      "Material: Metal + Glass",
      "Power: 5W LED",
      "Color: Warm White",
      "Installation: Wall-mounted",
      "Dimensions: 12 x 6 inches"
    ],
    rating: 4.5,
    reviews: [
      { user: "Sonal", comment: "Looks great on my wall.", stars: 5 },
      { user: "Neha", comment: "Soft ambient light.", stars: 4 },
      { user: "Rohan", comment: "Easy to install.", stars: 5 },
      { user: "Arjun", comment: "Good quality lamp.", stars: 4 },
      { user: "Tina", comment: "Stylish and modern.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/5077040/pexels-photo-5077040.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "GreenLeaf Indoor Herb Garden Kit",
    category: "Home & Garden",
    price: 1799,
    description: "Complete indoor herb garden kit with seeds, soil, pots, and instructions for fresh herbs all year.",
    specifications: [
      "Includes: 5 herb seeds, soil, 5 pots",
      "Indoor Use: Yes",
      "Light Requirement: Medium",
      "Watering: Easy",
      "Material: Plastic pots"
    ],
    rating: 4.7,
    reviews: [
      { user: "Neha", comment: "Herbs grew very well.", stars: 5 },
      { user: "Sonal", comment: "Easy to maintain.", stars: 4 },
      { user: "Rohan", comment: "Great kit for beginners.", stars: 5 },
      { user: "Arjun", comment: "Good instructions included.", stars: 5 },
      { user: "Tina", comment: "Fresh herbs at home!", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/5699669/pexels-photo-5699669.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "CozyNest Fleece Throw Blanket",
    category: "Home & Garden",
    price: 999,
    description: "Soft fleece throw blanket for sofas or beds, perfect for winter evenings or cozy decor.",
    specifications: [
      "Material: 100% Polyester",
      "Dimensions: 60 x 50 inches",
      "Color: Grey",
      "Care: Machine washable",
      "Weight: 1.2 kg"
    ],
    rating: 4.6,
    reviews: [
      { user: "Neha", comment: "Very soft and warm.", stars: 5 },
      { user: "Sonal", comment: "Perfect for winter.", stars: 4 },
      { user: "Rohan", comment: "Good size and quality.", stars: 5 },
      { user: "Arjun", comment: "Lightweight and cozy.", stars: 4 },
      { user: "Tina", comment: "Great value.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/3735155/pexels-photo-3735155.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "SmartGarden LED Grow Light",
    category: "Home & Garden",
    price: 2699,
    description: "Full-spectrum LED grow light for indoor plants, ensuring healthy growth and optimal photosynthesis.",
    specifications: [
      "Power: 45W",
      "Coverage: 2 x 2 ft",
      "Light Spectrum: Full-spectrum",
      "Material: Aluminum + LED panel",
      "Adjustable: Yes"
    ],
    rating: 4.7,
    reviews: [
      { user: "Neha", comment: "Plants are thriving!", stars: 5 },
      { user: "Rohan", comment: "Good coverage and brightness.", stars: 4 },
      { user: "Sonal", comment: "Easy to set up.", stars: 5 },
      { user: "Arjun", comment: "Looks sleek.", stars: 5 },
      { user: "Tina", comment: "Great for indoor gardening.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/5699669/pexels-photo-5699669.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "HomeEssence Ceramic Vase Set",
    category: "Home & Garden",
    price: 1299,
    description: "Set of 3 ceramic vases in different sizes, ideal for decorative flowers or standalone display.",
    specifications: [
      "Material: Ceramic",
      "Dimensions: 6, 8, 10 inches",
      "Color: White",
      "Indoor Use: Yes",
      "Care: Wipe clean"
    ],
    rating: 4.5,
    reviews: [
      { user: "Sonal", comment: "Looks elegant on my table.", stars: 5 },
      { user: "Neha", comment: "Good quality ceramics.", stars: 4 },
      { user: "Rohan", comment: "Perfect for flowers.", stars: 5 },
      { user: "Arjun", comment: "Simple and classy.", stars: 4 },
      { user: "Tina", comment: "Nice design.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/373543/pexels-photo-373543.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "EasyClean Microfiber Mop Set",
    category: "Home & Garden",
    price: 1599,
    description: "Efficient microfiber mop set with adjustable handle and 360-degree rotation for easy cleaning.",
    specifications: [
      "Material: Microfiber + Aluminum handle",
      "Handle Length: Adjustable 40-60 inches",
      "Rotation: 360 degrees",
      "Bucket Included: Yes",
      "Suitable for: Tiles, Wood, Marble"
    ],
    rating: 4.6,
    reviews: [
      { user: "Neha", comment: "Makes cleaning so easy.", stars: 5 },
      { user: "Sonal", comment: "Handle is adjustable and sturdy.", stars: 4 },
      { user: "Rohan", comment: "Good mop quality.", stars: 5 },
      { user: "Arjun", comment: "Bucket and wringer work well.", stars: 4 },
      { user: "Tina", comment: "Very useful for home.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/416528/pexels-photo-416528.jpeg?auto=compress&cs=tinysrgb&h=400"
  }
  // ... add 25 more in the same format
];
// Continue fashionProducts array
fashionProducts.push(
  {
    name: "Floral Summer Dress",
    category: "Fashion",
    price: 2799,
    description:
      "Lightweight and breezy floral dress perfect for summer outings and casual events. Easy to style with sandals or sneakers.",
    specifications: [
      "Material: Cotton Blend",
      "Length: Knee-length",
      "Fit: Regular",
      "Sleeves: Short",
      "Pattern: Floral",
      "Care: Machine wash"
    ],
    rating: 4.5,
    reviews: [
      { user: "Sana", comment: "Very comfortable and airy.", stars: 5 },
      { user: "Ritika", comment: "Colors are vibrant.", stars: 4 },
      { user: "Ananya", comment: "Perfect for summer.", stars: 5 },
      { user: "Rahul", comment: "Fabric feels thin.", stars: 2 },
      { user: "Tina", comment: "Size runs small.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Denim Shorts",
    category: "Fashion",
    price: 1599,
    description:
      "Comfortable and trendy denim shorts with frayed hem detailing. Ideal for casual summer looks.",
    specifications: [
      "Material: Denim",
      "Length: Mid-thigh",
      "Closure: Button & Zip",
      "Pockets: 5",
      "Color: Light Blue",
      "Care: Machine wash"
    ],
    rating: 4.5,
    reviews: [
      { user: "Varun", comment: "Trendy and fits well.", stars: 5 },
      { user: "Meera", comment: "Soft denim, easy to wear.", stars: 4 },
      { user: "Anjali", comment: "Great for summer.", stars: 5 },
      { user: "Rina", comment: "Color fades quickly.", stars: 2 },
      { user: "Sahil", comment: "Sizing is slightly off.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Elegant Evening Gown",
    category: "Fashion",
    price: 8999,
    description:
      "Floor-length evening gown with delicate embellishments. Perfect for parties, weddings, and formal events.",
    specifications: [
      "Material: Satin & Lace",
      "Length: Full",
      "Closure: Zipper",
      "Pattern: Embellished",
      "Care: Dry clean only",
      "Color: Navy Blue"
    ],
    rating: 4.8,
    reviews: [
      { user: "Priya", comment: "Looks stunning on occasion.", stars: 5 },
      { user: "Anita", comment: "Fabric feels premium.", stars: 4 },
      { user: "Rohit", comment: "Highly recommended.", stars: 5 },
      { user: "Tanya", comment: "Size runs slightly large.", stars: 3 },
      { user: "Vikram", comment: "Too expensive for casual wear.", stars: 2 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Sporty Hoodie",
    category: "Fashion",
    price: 1999,
    description:
      "Lightweight hoodie made from breathable fabric, ideal for workouts and casual wear. Comes with adjustable drawstrings.",
    specifications: [
      "Material: Polyester Blend",
      "Fit: Regular",
      "Hood: Adjustable",
      "Pockets: Kangaroo",
      "Color: Grey",
      "Care: Machine wash"
    ],
    rating: 4.6,
    reviews: [
      { user: "Riya", comment: "Very comfortable for workouts.", stars: 5 },
      { user: "Amit", comment: "Breathable fabric.", stars: 4 },
      { user: "Neha", comment: "Perfect fit.", stars: 5 },
      { user: "Rahul", comment: "Color fades after few washes.", stars: 3 },
      { user: "Sonia", comment: "Hood strings fray easily.", stars: 2 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Leather Handbag",
    category: "Fashion",
    price: 3999,
    description:
      "Sleek leather handbag with multiple compartments, durable straps, and stylish design for everyday use or parties.",
    specifications: [
      "Material: Genuine Leather",
      "Compartments: 3",
      "Closure: Zipper",
      "Strap: Adjustable",
      "Color: Black",
      "Dimensions: 28x20x12 cm"
    ],
    rating: 4.5,
    reviews: [
      { user: "Rhea", comment: "Stylish and spacious.", stars: 5 },
      { user: "Karan", comment: "Looks premium.", stars: 4 },
      { user: "Anjali", comment: "Lightweight and easy to carry.", stars: 5 },
      { user: "Rahul", comment: "Strap stitching feels weak.", stars: 2 },
      { user: "Sneha", comment: "Zippers get stuck sometimes.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Classic Polo Shirt",
    category: "Fashion",
    price: 1499,
    description:
      "Soft and breathable polo shirt with a comfortable fit. Suitable for casual and semi-formal occasions.",
    specifications: [
      "Material: Cotton Blend",
      "Fit: Regular",
      "Sleeves: Short",
      "Collar: Polo",
      "Color: Navy",
      "Care: Machine wash"
    ],
    rating: 4.6,
    reviews: [
      { user: "Sahil", comment: "Soft and comfortable.", stars: 5 },
      { user: "Tina", comment: "Fits perfectly.", stars: 4 },
      { user: "Neha", comment: "Looks stylish.", stars: 5 },
      { user: "Ravi", comment: "Color fades slightly.", stars: 3 },
      { user: "Meera", comment: "Fabric is thin.", stars: 2 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Chunky Sneakers",
    category: "Fashion",
    price: 3999,
    description:
      "Trendy chunky sneakers with cushioned sole and breathable upper. Ideal for casual outings and street style fashion.",
    specifications: [
      "Material: Synthetic Leather & Mesh",
      "Sole: Rubber",
      "Closure: Lace-up",
      "Weight: 350g",
      "Sizes: 6-12",
      "Color: White/Black"
    ],
    rating: 4.7,
    reviews: [
      { user: "Rohan", comment: "Stylish and comfortable.", stars: 5 },
      { user: "Simran", comment: "Good for walking long distances.", stars: 4 },
      { user: "Amit", comment: "Perfect streetwear look.", stars: 5 },
      { user: "Tanya", comment: "Soles wear off quickly.", stars: 2 },
      { user: "Varun", comment: "Size runs slightly big.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Slim Fit Jeans",
    category: "Fashion",
    price: 2599,
    description:
      "Classic slim fit jeans made with stretchable denim for comfort and style. Perfect for casual and semi-formal wear.",
    specifications: [
      "Material: Stretch Denim",
      "Fit: Slim",
      "Closure: Button & Zip",
      "Pockets: 5",
      "Color: Dark Blue",
      "Care: Machine wash"
    ],
    rating: 4.5,
    reviews: [
      { user: "Rita", comment: "Fits perfectly and comfortable.", stars: 5 },
      { user: "Aman", comment: "Material feels premium.", stars: 4 },
      { user: "Neha", comment: "Good for casual wear.", stars: 5 },
      { user: "Rahul", comment: "Fabric is a bit stiff.", stars: 2 },
      { user: "Sonia", comment: "Length runs long.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  }
  // Continue adding remaining products until total 30
);
const foodProducts = [
  {
    "name": "Lindt Swiss Milk Chocolate Bar",
    "category": "Food",
    "price": 499,
    "description": "Smooth and creamy Swiss milk chocolate made with the finest cocoa beans.",
    "specifications": [
      "Weight: 300g",
      "Type: Milk Chocolate",
      "Origin: Switzerland",
      "Storage: Cool & dry place",
      "Allergens: Contains milk & soy"
    ],
    "rating": 4.6,
    "reviews": [
      { "user": "Karan", "comment": "So creamy and delicious.", "stars": 5 },
      { "user": "Riya", "comment": "Perfect sweetness.", "stars": 4 },
      { "user": "Arjun", "comment": "Melts in mouth instantly.", "stars": 5 },
      { "user": "Sneha", "comment": "Too pricey.", "stars": 2 },
      { "user": "Manish", "comment": "Not much different from cheaper chocolates.", "stars": 3 },
      { "user": "Anu", "comment": "Arrived slightly melted.", "stars": 2 }
    ],
    "image": "https://example.com/images/lindt-swiss-milk-chocolate.jpg"
  },
  {
    "name": "Oreo Double Stuf Cookies",
    "category": "Food",
    "price": 299,
    "description": "America's favorite cookie with double the creme filling.",
    "specifications": [
      "Weight: 500g",
      "Type: Sandwich Cookies",
      "Flavor: Chocolate with vanilla creme",
      "Packaging: Resealable pack",
      "Allergens: Wheat, Soy, Milk"
    ],
    "rating": 4.4,
    "reviews": [
      { "user": "Pooja", "comment": "Kids love it!", "stars": 5 },
      { "user": "Rahul", "comment": "Great with milk.", "stars": 4 },
      { "user": "Sonia", "comment": "Addictive taste.", "stars": 5 },
      { "user": "Deepak", "comment": "Too sweet for me.", "stars": 2 },
      { "user": "Maya", "comment": "Not healthy at all.", "stars": 3 },
      { "user": "Ravi", "comment": "Expensive compared to local biscuits.", "stars": 2 }
    ],
    "image": "https://example.com/images/oreo-double-stuf.jpg"
  },
  {
    name: "Organic Almonds",
    category: "Food",
    price: 499,
    description:
      "Crunchy, protein-packed organic almonds perfect for snacking or adding to meals.",
    specifications: [
      "Weight: 500g",
      "Type: Dry Fruits",
      "Organic Certified",
      "Packed in India",
      "Shelf Life: 12 months"
    ],
    rating: 4.7,
    reviews: [
      { user: "Riya", comment: "Very fresh and crunchy!", stars: 5 },
      { user: "Aditya", comment: "Great quality almonds.", stars: 5 },
      { user: "Sahil", comment: "Bit expensive but worth it.", stars: 4 },
      { user: "Naina", comment: "Nice packaging.", stars: 4 },
      { user: "Jatin", comment: "Tastes amazing!", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/4110256/pexels-photo-4110256.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Dark Chocolate Bar",
    category: "Food",
    price: 249,
    description:
      "Rich and smooth 70% dark chocolate crafted from premium cocoa beans.",
    specifications: [
      "Weight: 100g",
      "Cocoa Content: 70%",
      "No Artificial Flavors",
      "Gluten-Free",
      "Made in Belgium"
    ],
    rating: 4.6,
    reviews: [
      { user: "Meera", comment: "So rich and delicious!", stars: 5 },
      { user: "Rohit", comment: "Perfect for gifting.", stars: 4 },
      { user: "Sneha", comment: "Melts in the mouth.", stars: 5 },
      { user: "Arjun", comment: "Too bitter for me.", stars: 3 },
      { user: "Tina", comment: "Love the packaging.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/4109999/pexels-photo-4109999.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Italian Pasta Pack",
    category: "Food",
    price: 349,
    description:
      "Authentic durum wheat pasta straight from Italy for perfect al dente meals.",
    specifications: [
      "Weight: 1kg",
      "Made from 100% Durum Wheat",
      "Cooking Time: 9 minutes",
      "Non-GMO",
      "Imported from Italy"
    ],
    rating: 4.5,
    reviews: [
      { user: "Anita", comment: "Very authentic taste.", stars: 5 },
      { user: "Vikram", comment: "Kids loved it!", stars: 4 },
      { user: "Shreya", comment: "Cooks perfectly.", stars: 5 },
      { user: "Karan", comment: "Bit pricey.", stars: 3 },
      { user: "Nidhi", comment: "Great quality pasta.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Cold Brew Coffee Bottles",
    category: "Food",
    price: 599,
    description:
      "Smooth and refreshing cold brew coffee made from premium Arabica beans.",
    specifications: [
      "Pack of 6 bottles",
      "Each Bottle: 200ml",
      "100% Arabica Beans",
      "No Added Sugar",
      "Keep Refrigerated"
    ],
    rating: 4.4,
    reviews: [
      { user: "Yash", comment: "Perfect for hot days!", stars: 5 },
      { user: "Ritu", comment: "Tastes amazing.", stars: 4 },
      { user: "Aman", comment: "Bit strong but good.", stars: 4 },
      { user: "Pooja", comment: "Refreshing and smooth.", stars: 5 },
      { user: "Harish", comment: "Slightly pricey.", stars: 3 }
    ],
    image: "https://images.pexels.com/photos/312418/pexels-photo-312418.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Pure Honey Jar",
    category: "Food",
    price: 399,
    description:
      "Raw and unfiltered wild honey packed with natural sweetness and nutrients.",
    specifications: [
      "Weight: 500g",
      "100% Pure & Natural",
      "No Added Sugar",
      "Sourced from Himalayan Forests",
      "Glass Jar"
    ],
    rating: 4.8,
    reviews: [
      { user: "Divya", comment: "Tastes so pure!", stars: 5 },
      { user: "Ramesh", comment: "Great for immunity.", stars: 5 },
      { user: "Simran", comment: "Lovely aroma.", stars: 4 },
      { user: "Manoj", comment: "Bit thick but good.", stars: 4 },
      { user: "Leena", comment: "Loved the texture.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/161555/honey-sweet-syrup-organic-161555.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Cheddar Cheese Blocks",
    category: "Food",
    price: 599,
    description:
      "Rich and creamy cheddar cheese blocks, perfect for cooking or snacking.",
    specifications: [
      "Weight: 500g",
      "Type: Cheddar Cheese",
      "Pasteurized Milk",
      "Gluten-Free",
      "Storage: Refrigerate"
    ],
    rating: 4.5,
    reviews: [
      { user: "Rohit", comment: "Melts perfectly in recipes!", stars: 5 },
      { user: "Anita", comment: "Creamy and flavorful.", stars: 5 },
      { user: "Vikram", comment: "Good quality cheese.", stars: 4 },
      { user: "Neha", comment: "A bit salty.", stars: 3 },
      { user: "Sonia", comment: "Very fresh.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/411998/pexels-photo-411998.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Organic Quinoa",
    category: "Food",
    price: 499,
    description:
      "High-protein, gluten-free organic quinoa perfect for healthy meals.",
    specifications: [
      "Weight: 1kg",
      "100% Organic",
      "Gluten-Free",
      "Sourced from India",
      "Shelf Life: 12 months"
    ],
    rating: 4.6,
    reviews: [
      { user: "Priya", comment: "Healthy and tasty!", stars: 5 },
      { user: "Sahil", comment: "Good quality grains.", stars: 4 },
      { user: "Rhea", comment: "Perfect for salads.", stars: 5 },
      { user: "Karan", comment: "Takes longer to cook.", stars: 3 },
      { user: "Meera", comment: "Loved the texture.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/1640777/pexels-photo-1640777.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Exotic Spice Mix",
    category: "Food",
    price: 299,
    description:
      "A blend of exotic spices to elevate your cooking and flavor your dishes.",
    specifications: [
      "Weight: 200g",
      "No Preservatives",
      "Gluten-Free",
      "Sourced from India",
      "Shelf Life: 12 months"
    ],
    rating: 4.4,
    reviews: [
      { user: "Amit", comment: "Adds great flavor to meals!", stars: 5 },
      { user: "Sneha", comment: "Loved the aroma.", stars: 4 },
      { user: "Rohini", comment: "Perfect for curries.", stars: 5 },
      { user: "Vikram", comment: "Too strong for me.", stars: 3 },
      { user: "Tanvi", comment: "Good value for money.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/1000065/pexels-photo-1000065.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Green Tea Pack",
    category: "Food",
    price: 399,
    description:
      "Premium green tea leaves that promote wellness and refreshment.",
    specifications: [
      "Pack of 50 Tea Bags",
      "100% Natural",
      "No Artificial Flavors",
      "Sourced from Assam",
      "Shelf Life: 18 months"
    ],
    rating: 4.5,
    reviews: [
      { user: "Sanya", comment: "So refreshing!", stars: 5 },
      { user: "Ishan", comment: "Great quality tea.", stars: 5 },
      { user: "Mehul", comment: "Good for detox.", stars: 4 },
      { user: "Neha", comment: "Slightly bitter.", stars: 3 },
      { user: "Vikram", comment: "Lovely aroma.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/35613/pexels-photo.jpg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Multigrain Bread Loaf",
    category: "Food",
    price: 199,
    description:
      "Freshly baked multigrain bread loaf, rich in fiber and perfect for healthy sandwiches.",
    specifications: [
      "Weight: 400g",
      "Baked Fresh Daily",
      "Gluten-Rich Multigrains",
      "No Preservatives",
      "Shelf Life: 5 Days"
    ],
    rating: 4.3,
    reviews: [
      { user: "Alok", comment: "Soft and tasty!", stars: 5 },
      { user: "Tina", comment: "Perfect for sandwiches.", stars: 4 },
      { user: "Rakesh", comment: "Loved the multigrain texture.", stars: 5 },
      { user: "Divya", comment: "Goes stale quickly.", stars: 3 },
      { user: "Ritu", comment: "Fresh and healthy.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/357756/pexels-photo-357756.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    "name": "Organic Basmati Rice",
    "category": "Food",
    "price": 899,
    "description": "Long-grain organic basmati rice with rich aroma and fluffy texture.",
    "specifications": [
      "Weight: 5kg",
      "Type: Long-grain",
      "Cultivation: Organic",
      "Cooking time: 20 mins",
      "Origin: India"
    ],
    "rating": 4.7,
    "reviews": [
      { "user": "Alok", "comment": "Amazing aroma.", "stars": 5 },
      { "user": "Smita", "comment": "Fluffy and long grains.", "stars": 5 },
      { "user": "Keshav", "comment": "Perfect for biryani.", "stars": 4 },
      { "user": "Meena", "comment": "Price is too high.", "stars": 2 },
      { "user": "Suresh", "comment": "Not very different from regular rice.", "stars": 3 },
      { "user": "Nisha", "comment": "Package was torn.", "stars": 2 }
    ],
    "image": "https://example.com/images/organic-basmati-rice.jpg"
  },
  {
    "name": "Tropicana Orange Juice",
    "category": "Food",
    "price": 149,
    "description": "Refreshing orange juice with no added sugar or preservatives.",
    "specifications": [
      "Volume: 1L",
      "Type: 100% Juice",
      "Origin: India",
      "Shelf life: 6 months",
      "Storage: Refrigerate after opening"
    ],
    "rating": 4.3,
    "reviews": [
      { "user": "Geeta", "comment": "Very refreshing.", "stars": 5 },
      { "user": "Kunal", "comment": "Good natural taste.", "stars": 4 },
      { "user": "Sanjay", "comment": "Perfect for breakfast.", "stars": 5 },
      { "user": "Aarti", "comment": "Feels diluted.", "stars": 2 },
      { "user": "Rohit", "comment": "Not as fresh as expected.", "stars": 3 },
      { "user": "Pinky", "comment": "Too sour for my liking.", "stars": 2 }
    ],
    "image": "https://example.com/images/tropicana-orange-juice.jpg"
  },
  {
    "name": "Amul Butter",
    "category": "Food",
    "price": 220,
    "description": "Classic Indian salted butter with a creamy and rich texture.",
    "specifications": [
      "Weight: 500g",
      "Type: Salted",
      "Brand: Amul",
      "Origin: India",
      "Storage: Refrigerated"
    ],
    "rating": 4.8,
    "reviews": [
      { "user": "Neeraj", "comment": "Best butter ever.", "stars": 5 },
      { "user": "Sangeeta", "comment": "Tastes so good on toast.", "stars": 5 },
      { "user": "Arvind", "comment": "Always fresh.", "stars": 4 },
      { "user": "Farah", "comment": "Too salty for me.", "stars": 2 },
      { "user": "Zoya", "comment": "Expensive compared to alternatives.", "stars": 3 },
      { "user": "Akhil", "comment": "Package design could be better.", "stars": 2 }
    ],
    "image": "https://example.com/images/amul-butter.jpg"
  }
  // ... add 25 more food products similarly
];
fashionProducts.push(
  {
    name: "Leather Ankle Boots",
    category: "Fashion",
    price: 4999,
    description:
      "Stylish leather ankle boots with durable sole. Perfect for casual and semi-formal wear during colder seasons.",
    specifications: [
      "Material: Genuine Leather",
      "Sole: Rubber",
      "Closure: Zip",
      "Heel Height: 3 cm",
      "Color: Brown",
      "Care: Wipe with soft cloth"
    ],
    rating: 4.6,
    reviews: [
      { user: "Amit", comment: "Very stylish and durable.", stars: 5 },
      { user: "Rina", comment: "Comfortable for walking.", stars: 4 },
      { user: "Sahil", comment: "Looks premium.", stars: 5 },
      { user: "Tina", comment: "Heel scratches easily.", stars: 2 },
      { user: "Varun", comment: "Size runs small.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Casual T-Shirt Pack",
    category: "Fashion",
    price: 1299,
    description:
      "Set of 3 casual T-shirts made from soft cotton. Ideal for everyday wear with a comfortable fit.",
    specifications: [
      "Material: 100% Cotton",
      "Fit: Regular",
      "Sleeves: Short",
      "Colors: Multi",
      "Care: Machine wash",
      "Neck: Round Neck"
    ],
    rating: 4.5,
    reviews: [
      { user: "Riya", comment: "Very comfortable.", stars: 5 },
      { user: "Amit", comment: "Good quality cotton.", stars: 4 },
      { user: "Meera", comment: "Colors are vibrant.", stars: 5 },
      { user: "Rahul", comment: "Shrinks slightly after wash.", stars: 3 },
      { user: "Sonia", comment: "Some stitching loose.", stars: 2 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Classic Trench Coat",
    category: "Fashion",
    price: 8999,
    description:
      "Elegant trench coat with tailored fit. Perfect for professional and semi-formal occasions in cooler weather.",
    specifications: [
      "Material: Polyester Blend",
      "Length: Knee-length",
      "Closure: Buttons",
      "Fit: Tailored",
      "Color: Beige",
      "Care: Dry Clean Only"
    ],
    rating: 4.7,
    reviews: [
      { user: "Priya", comment: "Very classy look.", stars: 5 },
      { user: "Anita", comment: "Fits perfectly.", stars: 4 },
      { user: "Rohit", comment: "Warm and comfortable.", stars: 5 },
      { user: "Tanya", comment: "Fabric is a bit stiff.", stars: 3 },
      { user: "Vikram", comment: "Pricey but worth it.", stars: 2 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Knitted Scarf",
    category: "Fashion",
    price: 999,
    description:
      "Soft knitted scarf to keep you warm in winter. Stylish design suitable for casual and formal wear.",
    specifications: [
      "Material: Acrylic",
      "Length: 180 cm",
      "Width: 30 cm",
      "Color: Grey",
      "Care: Hand Wash",
      "Pattern: Plain"
    ],
    rating: 4.5,
    reviews: [
      { user: "Sahil", comment: "Soft and warm.", stars: 5 },
      { user: "Neha", comment: "Looks good with coats.", stars: 4 },
      { user: "Tina", comment: "Perfect for winter.", stars: 5 },
      { user: "Rahul", comment: "Frays after few washes.", stars: 2 },
      { user: "Varun", comment: "Color slightly different.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Statement Necklace",
    category: "Fashion",
    price: 1599,
    description:
      "Elegant statement necklace to elevate your outfit. Perfect for parties, weddings, or formal occasions.",
    specifications: [
      "Material: Alloy Metal",
      "Length: 45 cm",
      "Clasp: Lobster",
      "Color: Gold",
      "Weight: 80g",
      "Care: Wipe with soft cloth"
    ],
    rating: 4.6,
    reviews: [
      { user: "Rhea", comment: "Looks beautiful and elegant.", stars: 5 },
      { user: "Karan", comment: "Good quality metal.", stars: 4 },
      { user: "Anjali", comment: "Adds charm to outfits.", stars: 5 },
      { user: "Tina", comment: "Some stones fell off.", stars: 2 },
      { user: "Rahul", comment: "Too heavy for daily wear.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Leather Wallet",
    category: "Fashion",
    price: 1299,
    description:
      "Compact and durable leather wallet with multiple card slots and secure closure. Perfect for daily use.",
    specifications: [
      "Material: Genuine Leather",
      "Card Slots: 6",
      "Coin Pocket: Yes",
      "Closure: Snap",
      "Color: Brown",
      "Dimensions: 12x9x2 cm"
    ],
    rating: 4.5,
    reviews: [
      { user: "Arjun", comment: "Very practical and durable.", stars: 5 },
      { user: "Pooja", comment: "Looks classy.", stars: 4 },
      { user: "Sahil", comment: "Good quality leather.", stars: 5 },
      { user: "Rina", comment: "Coin pocket small.", stars: 2 },
      { user: "Neel", comment: "Not enough card slots.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Summer Hat",
    category: "Fashion",
    price: 799,
    description:
      "Lightweight summer hat with wide brim for sun protection. Perfect for beach outings or casual wear.",
    specifications: [
      "Material: Straw",
      "Brim: 10 cm",
      "Color: Beige",
      "Care: Wipe clean",
      "Style: Wide Brim",
      "Size: One Size"
    ],
    rating: 4.4,
    reviews: [
      { user: "Sana", comment: "Stylish and lightweight.", stars: 5 },
      { user: "Ritika", comment: "Keeps sun off effectively.", stars: 4 },
      { user: "Ananya", comment: "Good quality.", stars: 5 },
      { user: "Rahul", comment: "Frays easily.", stars: 2 },
      { user: "Tina", comment: "Size slightly small.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Casual Sneakers",
    category: "Fashion",
    price: 3499,
    description:
      "Comfortable and stylish sneakers for daily casual wear. Breathable upper with cushioned sole for all-day comfort.",
    specifications: [
      "Material: Mesh & Synthetic",
      "Sole: Rubber",
      "Closure: Lace-up",
      "Sizes: 6-12",
      "Color: White",
      "Weight: 300g"
    ],
    rating: 4.5,
    reviews: [
      { user: "Rohan", comment: "Very comfortable.", stars: 5 },
      { user: "Simran", comment: "Looks trendy.", stars: 4 },
      { user: "Amit", comment: "Good for walking.", stars: 5 },
      { user: "Tanya", comment: "Sole wears out quickly.", stars: 2 },
      { user: "Varun", comment: "Size runs slightly big.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  }
  // Continue remaining products until 30
);
fashionProducts.push(
  {
    name: "Boho Maxi Dress",
    category: "Fashion",
    price: 3299,
    description:
      "Flowy bohemian maxi dress with vibrant prints, perfect for casual outings, beach trips, or summer parties.",
    specifications: [
      "Material: Cotton Blend",
      "Length: Full",
      "Fit: Relaxed",
      "Sleeves: Sleeveless",
      "Pattern: Printed",
      "Care: Machine wash"
    ],
    rating: 4.6,
    reviews: [
      { user: "Meera", comment: "Very comfortable and stylish.", stars: 5 },
      { user: "Riya", comment: "Prints are vibrant.", stars: 4 },
      { user: "Ananya", comment: "Perfect for summer.", stars: 5 },
      { user: "Rahul", comment: "Fabric feels thin.", stars: 2 },
      { user: "Tina", comment: "Sizing is slightly off.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Slim Fit Blazer",
    category: "Fashion",
    price: 4999,
    description:
      "Tailored slim-fit blazer suitable for formal and semi-formal occasions. Adds a professional and stylish touch.",
    specifications: [
      "Material: Polyester Blend",
      "Fit: Slim",
      "Closure: Button",
      "Color: Black",
      "Pockets: 3",
      "Care: Dry Clean Only"
    ],
    rating: 4.7,
    reviews: [
      { user: "Rohit", comment: "Fits perfectly.", stars: 5 },
      { user: "Anita", comment: "Looks very professional.", stars: 4 },
      { user: "Priya", comment: "Good quality fabric.", stars: 5 },
      { user: "Tanya", comment: "Sleeves a bit long.", stars: 3 },
      { user: "Vikram", comment: "Pricey but worth it.", stars: 2 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Chunky Knit Sweater",
    category: "Fashion",
    price: 2199,
    description:
      "Warm and cozy chunky knit sweater, perfect for winter layering. Soft, comfortable, and stylish.",
    specifications: [
      "Material: Acrylic Wool Blend",
      "Fit: Regular",
      "Neck: Crew",
      "Color: Beige",
      "Care: Hand Wash",
      "Sleeves: Long"
    ],
    rating: 4.6,
    reviews: [
      { user: "Sahil", comment: "Very warm and soft.", stars: 5 },
      { user: "Neha", comment: "Perfect for winter.", stars: 4 },
      { user: "Tina", comment: "Looks stylish.", stars: 5 },
      { user: "Rahul", comment: "Prone to pilling.", stars: 2 },
      { user: "Varun", comment: "Slightly bulky.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Leather Sandals",
    category: "Fashion",
    price: 1799,
    description:
      "Comfortable leather sandals with adjustable straps. Ideal for casual wear and summer outings.",
    specifications: [
      "Material: Genuine Leather",
      "Closure: Adjustable Straps",
      "Sole: Rubber",
      "Color: Brown",
      "Sizes: 6-11",
      "Care: Wipe Clean"
    ],
    rating: 4.5,
    reviews: [
      { user: "Amit", comment: "Very comfortable.", stars: 5 },
      { user: "Rina", comment: "Looks premium.", stars: 4 },
      { user: "Sahil", comment: "Good for summer.", stars: 5 },
      { user: "Tina", comment: "Straps loosen easily.", stars: 2 },
      { user: "Varun", comment: "Sole wears out quickly.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Casual Hoodie",
    category: "Fashion",
    price: 1999,
    description:
      "Soft and comfortable casual hoodie with front pocket. Ideal for lounging or casual outings.",
    specifications: [
      "Material: Cotton Blend",
      "Fit: Regular",
      "Hood: Adjustable",
      "Pockets: Kangaroo",
      "Color: Navy",
      "Care: Machine Wash"
    ],
    rating: 4.5,
    reviews: [
      { user: "Riya", comment: "Very comfortable.", stars: 5 },
      { user: "Amit", comment: "Good for casual wear.", stars: 4 },
      { user: "Meera", comment: "Soft fabric.", stars: 5 },
      { user: "Rahul", comment: "Color fades slightly.", stars: 2 },
      { user: "Sonia", comment: "Hood strings fray easily.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Slim Fit Chinos",
    category: "Fashion",
    price: 2599,
    description:
      "Comfortable slim-fit chinos made from stretchable fabric. Suitable for casual and semi-formal wear.",
    specifications: [
      "Material: Cotton Blend",
      "Fit: Slim",
      "Closure: Button & Zip",
      "Pockets: 4",
      "Color: Khaki",
      "Care: Machine Wash"
    ],
    rating: 4.6,
    reviews: [
      { user: "Rita", comment: "Fits perfectly.", stars: 5 },
      { user: "Aman", comment: "Good quality.", stars: 4 },
      { user: "Neha", comment: "Stylish and comfy.", stars: 5 },
      { user: "Rahul", comment: "Fabric feels a bit stiff.", stars: 2 },
      { user: "Sonia", comment: "Length slightly long.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Statement Earrings",
    category: "Fashion",
    price: 1299,
    description:
      "Bold statement earrings with elegant design. Perfect accessory for parties, weddings, and special occasions.",
    specifications: [
      "Material: Alloy Metal",
      "Length: 6 cm",
      "Clasp: Hook",
      "Color: Gold",
      "Weight: 50g",
      "Care: Wipe Clean"
    ],
    rating: 4.5,
    reviews: [
      { user: "Rhea", comment: "Beautiful design.", stars: 5 },
      { user: "Karan", comment: "Looks premium.", stars: 4 },
      { user: "Anjali", comment: "Lightweight and comfortable.", stars: 5 },
      { user: "Tina", comment: "Some stones fell off.", stars: 2 },
      { user: "Rahul", comment: "Too heavy for daily wear.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Denim Shirt",
    category: "Fashion",
    price: 2199,
    description:
      "Classic denim shirt with button closure. Ideal for casual wear and layering over T-shirts.",
    specifications: [
      "Material: Denim",
      "Fit: Slim",
      "Closure: Buttons",
      "Sleeves: Long",
      "Color: Blue",
      "Care: Machine Wash"
    ],
    rating: 4.6,
    reviews: [
      { user: "Sahil", comment: "Fits well and looks good.", stars: 5 },
      { user: "Neha", comment: "Durable fabric.", stars: 4 },
      { user: "Tina", comment: "Perfect casual wear.", stars: 5 },
      { user: "Rahul", comment: "Slightly stiff fabric.", stars: 2 },
      { user: "Varun", comment: "Sleeves a bit long.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Wool Coat",
    category: "Fashion",
    price: 9999,
    description:
      "Premium wool coat to keep you warm and stylish in winter. Tailored fit with elegant design.",
    specifications: [
      "Material: Wool Blend",
      "Fit: Tailored",
      "Length: Knee-length",
      "Closure: Buttons",
      "Color: Grey",
      "Care: Dry Clean Only"
    ],
    rating: 4.7,
    reviews: [
      { user: "Priya", comment: "Very warm and stylish.", stars: 5 },
      { user: "Anita", comment: "Perfect winter coat.", stars: 4 },
      { user: "Rohit", comment: "Excellent quality.", stars: 5 },
      { user: "Tanya", comment: "Slightly expensive.", stars: 3 },
      { user: "Vikram", comment: "Fit is perfect.", stars: 2 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  },
  {
    name: "Fashion Belt",
    category: "Fashion",
    price: 899,
    description:
      "Trendy belt to complete your outfit. Made from durable material with elegant buckle design.",
    specifications: [
      "Material: Faux Leather",
      "Buckle: Metal",
      "Length: 110 cm",
      "Width: 3.5 cm",
      "Color: Black",
      "Care: Wipe with soft cloth"
    ],
    rating: 4.5,
    reviews: [
      { user: "Arjun", comment: "Looks stylish.", stars: 5 },
      { user: "Pooja", comment: "Good quality for price.", stars: 4 },
      { user: "Sahil", comment: "Durable material.", stars: 5 },
      { user: "Rina", comment: "Buckle feels cheap.", stars: 2 },
      { user: "Neel", comment: "Width slightly narrow.", stars: 3 }
    ],
    image: "PASTE_PEXELS_URL_HERE"
  }
);
const booksProducts = [
  {
    name: "The Mindful Path",
    category: "Books",
    price: 599,
    description:
      "A comprehensive guide to mindfulness and meditation techniques, helping readers reduce stress and achieve inner peace.",
    specifications: [
      "Author: Clara James",
      "Genre: Self-help",
      "Pages: 240",
      "Language: English",
      "Publisher: Harmony Books",
      "Paperback Edition"
    ],
    rating: 4.2,
    reviews: [
      { user: "Isha", comment: "Helped me deal with anxiety and stress.", stars: 5 },
      { user: "Varun", comment: "Very calming and insightful.", stars: 4 },
      { user: "Maya", comment: "Practical and easy to follow.", stars: 5 },
      { user: "Ravi", comment: "Repetitive concepts, could be shorter.", stars: 2 },
      { user: "Anita", comment: "Too generic, nothing new.", stars: 2 }
    ],
    image: "https://images.pexels.com/photos/3184398/pexels-photo-3184398.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Chronicles of the Forgotten Realm",
    category: "Books",
    price: 749,
    description:
      "An epic fantasy adventure through mythical lands filled with magic, dragons, and destiny.",
    specifications: [
      "Author: Nathan Cole",
      "Genre: Fantasy",
      "Pages: 520",
      "Language: English",
      "Publisher: Titan Press",
      "Hardcover Edition"
    ],
    rating: 4.7,
    reviews: [
      { user: "Rohit", comment: "Incredible world-building!", stars: 5 },
      { user: "Kiran", comment: "Couldn't put it down.", stars: 5 },
      { user: "Leena", comment: "Great pacing and characters.", stars: 4 },
      { user: "Dev", comment: "Overly long in some parts.", stars: 2 },
      { user: "Farah", comment: "Too many characters to follow.", stars: 3 }
    ],
    image: "https://images.pexels.com/photos/264635/pexels-photo-264635.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Code Like a Pro",
    category: "Books",
    price: 899,
    description:
      "A hands-on programming guide for mastering modern coding techniques and clean architecture.",
    specifications: [
      "Author: Amelia Scott",
      "Genre: Technology",
      "Pages: 430",
      "Language: English",
      "Publisher: TechWorld Publications",
      "Paperback Edition"
    ],
    rating: 4.5,
    reviews: [
      { user: "Aryan", comment: "Clear and concise, loved it.", stars: 5 },
      { user: "Nisha", comment: "Very helpful for interviews.", stars: 4 },
      { user: "Saurav", comment: "Explains complex concepts simply.", stars: 5 },
      { user: "Tanya", comment: "Some code samples are outdated.", stars: 2 },
      { user: "Raj", comment: "Too basic for advanced coders.", stars: 3 }
    ],
    image: "https://images.pexels.com/photos/590493/pexels-photo-590493.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "The History of Tomorrow",
    category: "Books",
    price: 679,
    description:
      "A deep dive into technological evolution and its impact on human society over the next century.",
    specifications: [
      "Author: Samuel Wright",
      "Genre: Non-fiction",
      "Pages: 310",
      "Language: English",
      "Publisher: Future Minds",
      "Hardcover Edition"
    ],
    rating: 4.3,
    reviews: [
      { user: "Anil", comment: "Very thought-provoking.", stars: 5 },
      { user: "Fatima", comment: "Well-researched and compelling.", stars: 4 },
      { user: "Naveen", comment: "Eye-opening predictions.", stars: 5 },
      { user: "Meera", comment: "Gets dry in the middle.", stars: 2 },
      { user: "Jai", comment: "Too many technical terms.", stars: 2 }
    ],
    image: "https://images.pexels.com/photos/256417/pexels-photo-256417.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Flavors of the World",
    category: "Books",
    price: 799,
    description:
      "An illustrated cookbook with authentic recipes from over 25 countries.",
    specifications: [
      "Author: Sophia Martinez",
      "Genre: Cooking",
      "Pages: 280",
      "Language: English",
      "Publisher: Global Kitchen",
      "Hardcover Edition"
    ],
    rating: 4.6,
    reviews: [
      { user: "Priya", comment: "Loved the photography and layout.", stars: 5 },
      { user: "Kabir", comment: "Recipes are easy to follow.", stars: 4 },
      { user: "Sneha", comment: "Brings back travel memories.", stars: 5 },
      { user: "Imran", comment: "Ingredients hard to find locally.", stars: 2 },
      { user: "Ritika", comment: "Measurements are inconsistent.", stars: 3 }
    ],
    image: "https://images.pexels.com/photos/54455/cook-book-recipes-cooking-54455.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "The Art of Storytelling",
    category: "Books",
    price: 749,
    description:
      "Master the craft of writing captivating stories with this practical guide.",
    specifications: [
      "Author: Oliver Hayes",
      "Genre: Writing/Creativity",
      "Pages: 270",
      "Language: English",
      "Publisher: Inkspire",
      "Paperback Edition"
    ],
    rating: 4.4,
    reviews: [
      { user: "Meena", comment: "Improved my writing a lot.", stars: 5 },
      { user: "Kunal", comment: "Loved the examples.", stars: 4 },
      { user: "Swati", comment: "Inspiring and practical.", stars: 5 },
      { user: "Rehan", comment: "Too many grammar tips.", stars: 3 },
      { user: "Tina", comment: "A bit dry in places.", stars: 2 }
    ],
    image: "https://images.pexels.com/photos/256467/pexels-photo-256467.jpeg?auto=compress&cs=tinysrgb&h=400"
  }
];
const sportsProducts = [
  {
    name: "ProKick Football",
    category: "Sports",
  price: 2499,
    description: "Professional-grade football designed for optimal grip and durability.",
  specifications: [
      "Brand: Sportify",
      "Material: Synthetic leather",
      "Size: 5",
      "Weight: 450g",
      "Color: White/Black"
  ],
  rating: 4.5,
  reviews: [
      { user: "Rohit", comment: "Excellent grip and bounce.", stars: 5 },
      { user: "Anjali", comment: "Very durable, used it for months.", stars: 4 },
      { user: "Karan", comment: "Perfect for training sessions.", stars: 5 },
      { user: "Sneha", comment: "A bit heavy for kids.", stars: 3 },
      { user: "Vikram", comment: "Great ball, good value.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/47730/pexels-photo-47730.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Titan Tennis Racket",
  category: "Sports",
    price: 4999,
    description: "Lightweight and balanced tennis racket for power and precision on the court.",
  specifications: [
      "Brand: Titan",
      "Material: Carbon fiber",
      "Weight: 300g",
      "Length: 27 inches",
      "Grip Size: 4 3/8"
  ],
  rating: 4.6,
  reviews: [
      { user: "Priya", comment: "Perfect balance and swing.", stars: 5 },
      { user: "Ravi", comment: "Improved my game.", stars: 5 },
      { user: "Neha", comment: "Slightly expensive but worth it.", stars: 4 },
      { user: "Arjun", comment: "Grip could be better.", stars: 3 },
      { user: "Isha", comment: "Excellent for intermediate players.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/225327/pexels-photo-225327.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "SpeedPro Running Shoes",
  category: "Sports",
    price: 3499,
    description: "Ergonomic running shoes designed for speed, comfort, and long-distance performance.",
  specifications: [
      "Brand: SpeedPro",
      "Material: Breathable mesh",
      "Weight: 250g",
      "Sizes: 6-12 US",
      "Color: Blue/White"
  ],
  rating: 4.4,
  reviews: [
      { user: "Saurav", comment: "Very comfortable for long runs.", stars: 5 },
      { user: "Tina", comment: "Lightweight and responsive.", stars: 4 },
      { user: "Amit", comment: "Good cushioning.", stars: 5 },
      { user: "Meera", comment: "Slightly narrow for wide feet.", stars: 3 },
      { user: "Kabir", comment: "Stylish and functional.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Champion Basketball",
  category: "Sports",
    price: 2199,
    description: "High-quality basketball suitable for indoor and outdoor play.",
  specifications: [
      "Brand: Champion",
      "Material: Composite leather",
      "Size: 7",
      "Weight: 600g",
      "Color: Orange"
    ],
    rating: 4.5,
  reviews: [
      { user: "Aditya", comment: "Excellent grip and feel.", stars: 5 },
      { user: "Rhea", comment: "Durable and responsive.", stars: 4 },
      { user: "Vikram", comment: "Great for practice games.", stars: 5 },
      { user: "Isha", comment: "A bit slippery when wet.", stars: 3 },
      { user: "Neel", comment: "Value for money.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/209969/pexels-photo-209969.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Elite Yoga Mat",
  category: "Sports",
    price: 1599,
    description: "Premium non-slip yoga mat for comfortable and safe practice.",
  specifications: [
      "Brand: Elite",
      "Material: Eco-friendly TPE",
      "Thickness: 6mm",
      "Dimensions: 183 x 61 cm",
      "Color: Purple"
    ],
    rating: 4.3,
  reviews: [
      { user: "Ananya", comment: "Very soft and comfortable.", stars: 5 },
      { user: "Rohan", comment: "Non-slip surface is great.", stars: 4 },
      { user: "Sana", comment: "Portable and lightweight.", stars: 5 },
      { user: "Kabir", comment: "Could be thicker for extra cushioning.", stars: 3 },
      { user: "Megha", comment: "Nice color options.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg?auto=compress&cs=tinysrgb&h=400"
},
{
  name: "ProKick Football",
  category: "Sports",
      price: 2499,
      description: "Professional-grade football designed for optimal grip and durability.",
  specifications: [
        "Brand: Sportify",
        "Material: Synthetic leather",
    "Size: 5",
        "Weight: 450g",
        "Color: White/Black"
  ],
  rating: 4.5,
  reviews: [
        { user: "Rohit", comment: "Excellent grip and bounce.", stars: 5 },
        { user: "Anjali", comment: "Very durable, used it for months.", stars: 4 },
        { user: "Karan", comment: "Perfect for training sessions.", stars: 5 },
        { user: "Sneha", comment: "A bit heavy for kids.", stars: 3 },
        { user: "Vikram", comment: "Great ball, good value.", stars: 4 }
      ],
      image: "https://images.pexels.com/photos/47730/pexels-photo-47730.jpeg?auto=compress&cs=tinysrgb&h=400"
    },
    {
      name: "Titan Tennis Racket",
  category: "Sports",
      price: 4999,
      description: "Lightweight and balanced tennis racket for power and precision on the court.",
  specifications: [
        "Brand: Titan",
        "Material: Carbon fiber",
        "Weight: 300g",
        "Length: 27 inches",
        "Grip Size: 4 3/8"
      ],
      rating: 4.6,
  reviews: [
        { user: "Priya", comment: "Perfect balance and swing.", stars: 5 },
        { user: "Ravi", comment: "Improved my game.", stars: 5 },
        { user: "Neha", comment: "Slightly expensive but worth it.", stars: 4 },
        { user: "Arjun", comment: "Grip could be better.", stars: 3 },
        { user: "Isha", comment: "Excellent for intermediate players.", stars: 5 }
      ],
      image: "https://images.pexels.com/photos/225327/pexels-photo-225327.jpeg?auto=compress&cs=tinysrgb&h=400"
    },
    {
      name: "SpeedPro Running Shoes",
  category: "Sports",
      price: 3499,
      description: "Ergonomic running shoes designed for speed, comfort, and long-distance performance.",
  specifications: [
        "Brand: SpeedPro",
        "Material: Breathable mesh",
        "Weight: 250g",
        "Sizes: 6-12 US",
        "Color: Blue/White"
  ],
  rating: 4.4,
  reviews: [
        { user: "Saurav", comment: "Very comfortable for long runs.", stars: 5 },
        { user: "Tina", comment: "Lightweight and responsive.", stars: 4 },
        { user: "Amit", comment: "Good cushioning.", stars: 5 },
        { user: "Meera", comment: "Slightly narrow for wide feet.", stars: 3 },
        { user: "Kabir", comment: "Stylish and functional.", stars: 4 }
      ],
      image: "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&h=400"
    },
    {
      name: "Champion Basketball",
  category: "Sports",
      price: 2199,
      description: "High-quality basketball suitable for indoor and outdoor play.",
  specifications: [
        "Brand: Champion",
        "Material: Composite leather",
        "Size: 7",
        "Weight: 600g",
        "Color: Orange"
  ],
  rating: 4.5,
  reviews: [
        { user: "Aditya", comment: "Excellent grip and feel.", stars: 5 },
        { user: "Rhea", comment: "Durable and responsive.", stars: 4 },
        { user: "Vikram", comment: "Great for practice games.", stars: 5 },
        { user: "Isha", comment: "A bit slippery when wet.", stars: 3 },
        { user: "Neel", comment: "Value for money.", stars: 4 }
      ],
      image: "https://images.pexels.com/photos/209969/pexels-photo-209969.jpeg?auto=compress&cs=tinysrgb&h=400"
    },
    {
      name: "Elite Yoga Mat",
  category: "Sports",
      price: 1599,
      description: "Premium non-slip yoga mat for comfortable and safe practice.",
  specifications: [
        "Brand: Elite",
        "Material: Eco-friendly TPE",
    "Thickness: 6mm",
        "Dimensions: 183 x 61 cm",
        "Color: Purple"
  ],
      rating: 4.3,
  reviews: [
        { user: "Ananya", comment: "Very soft and comfortable.", stars: 5 },
        { user: "Rohan", comment: "Non-slip surface is great.", stars: 4 },
        { user: "Sana", comment: "Portable and lightweight.", stars: 5 },
        { user: "Kabir", comment: "Could be thicker for extra cushioning.", stars: 3 },
        { user: "Megha", comment: "Nice color options.", stars: 4 }
      ],
      image: "https://images.pexels.com/photos/3823039/pexels-photo-3823039.jpeg?auto=compress&cs=tinysrgb&h=400"
    },
    {
      name: "ProFit Dumbbell Set",
  category: "Sports",
      price: 3999,
      description: "Adjustable dumbbell set for versatile strength training at home.",
  specifications: [
        "Brand: ProFit",
        "Weight Range: 5-30kg",
        "Material: Cast iron",
        "Grip: Anti-slip rubber",
        "Includes: Storage stand"
  ],
  rating: 4.4,
  reviews: [
        { user: "Ravi", comment: "Great for home workouts.", stars: 5 },
        { user: "Sonal", comment: "Durable and easy to adjust.", stars: 4 },
        { user: "Amit", comment: "Compact and space-saving.", stars: 5 },
        { user: "Nisha", comment: "Heavy for beginners.", stars: 3 },
        { user: "Vikram", comment: "Good quality and value.", stars: 4 }
      ],
      image: "https://images.pexels.com/photos/416782/pexels-photo-416782.jpeg?auto=compress&cs=tinysrgb&h=400"
    },
    {
      name: "ProWave Swimming Goggles",
  category: "Sports",
      price: 1199,
      description: "Anti-fog and UV-protected swimming goggles for competitive swimmers.",
  specifications: [
        "Brand: ProWave",
    "Lens: Polycarbonate",
        "UV Protection: Yes",
        "Adjustable Strap: Yes",
        "Color: Blue"
  ],
  rating: 4.5,
  reviews: [
        { user: "Isha", comment: "Fits perfectly and clear vision.", stars: 5 },
        { user: "Rohit", comment: "No fog after hours of swimming.", stars: 5 },
        { user: "Tina", comment: "Comfortable for long sessions.", stars: 4 },
        { user: "Arjun", comment: "Strap could be stronger.", stars: 3 },
        { user: "Meera", comment: "Good value for money.", stars: 4 }
      ],
      image: "https://images.pexels.com/photos/1483519/pexels-photo-1483519.jpeg?auto=compress&cs=tinysrgb&h=400"
    },
    {
      name: "FlexPro Resistance Bands Set",
  category: "Sports",
      price: 899,
      description: "Set of resistance bands for full-body workouts and strength training.",
  specifications: [
        "Brand: FlexPro",
        "Material: Natural latex",
        "Includes: 5 resistance levels",
        "Usage: Home and gym",
        "Color: Multicolor"
  ],
  rating: 4.3,
  reviews: [
        { user: "Anjali", comment: "Versatile and portable.", stars: 5 },
        { user: "Kabir", comment: "Good resistance for workouts.", stars: 4 },
        { user: "Sana", comment: "Bands are strong and durable.", stars: 5 },
        { user: "Ravi", comment: "Some bands are too tight.", stars: 3 },
        { user: "Tina", comment: "Easy to store.", stars: 4 }
      ],
      image: "https://images.pexels.com/photos/3757957/pexels-photo-3757957.jpeg?auto=compress&cs=tinysrgb&h=400"
    },
    {
      name: "StrikeMaster Table Tennis Set",
  category: "Sports",
      price: 1799,
      description: "Complete table tennis set with paddles, balls, and net for indoor fun.",
  specifications: [
        "Brand: StrikeMaster",
        "Includes: 2 paddles, 3 balls, 1 net",
        "Material: Wooden paddles",
        "Net: Adjustable",
        "Color: Red/Black"
  ],
  rating: 4.4,
  reviews: [
        { user: "Neha", comment: "Perfect for casual games.", stars: 5 },
        { user: "Arjun", comment: "Durable paddles.", stars: 4 },
        { user: "Rhea", comment: "Great value set.", stars: 5 },
        { user: "Vikram", comment: "Balls are light.", stars: 3 },
        { user: "Meera", comment: "Easy to set up.", stars: 4 }
      ],
      image: "https://images.pexels.com/photos/3574653/pexels-photo-3574653.jpeg?auto=compress&cs=tinysrgb&h=400"
    }
];
// merged below
const moreSportsProducts = [
  {
    name: "AcePro Cricket Bat",
    category: "Sports",
    price: 3999,
    description: "Premium English willow cricket bat designed for power and control.",
    specifications: [
      "Brand: AcePro",
      "Material: English Willow",
      "Weight: 1.2kg",
      "Size: Full",
      "Handle: Oval"
    ],
    rating: 4.6,
    reviews: [
      { user: "Rohit", comment: "Perfect balance for shots.", stars: 5 },
      { user: "Sanya", comment: "Great grip and feel.", stars: 4 },
      { user: "Arjun", comment: "High-quality willow.", stars: 5 },
      { user: "Neha", comment: "A bit heavy for beginners.", stars: 3 },
      { user: "Kabir", comment: "Excellent for matches.", stars: 5 }
    ],
    image: "https://images.pexels.com/photos/1146127/pexels-photo-1146127.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "ProGoal Goalkeeper Gloves",
    category: "Sports",
    price: 1599,
    description: "High-grip goalkeeper gloves designed for comfort and protection.",
    specifications: [
      "Brand: ProGoal",
      "Material: Latex palm",
      "Sizes: S-XL",
      "Color: Black/Yellow",
      "Protection: Finger support"
    ],
    rating: 4.5,
    reviews: [
      { user: "Amit", comment: "Excellent grip in wet conditions.", stars: 5 },
      { user: "Rhea", comment: "Comfortable and durable.", stars: 4 },
      { user: "Saurav", comment: "Good finger protection.", stars: 5 },
      { user: "Tina", comment: "Could be softer.", stars: 3 },
      { user: "Vikram", comment: "Value for money.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/3991616/pexels-photo-3991616.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Cyclone Badminton Racket",
    category: "Sports",
    price: 2199,
    description: "Lightweight and durable badminton racket for club and recreational play.",
    specifications: [
      "Brand: Cyclone",
      "Material: Carbon fiber",
      "Weight: 85g",
      "Length: 26.5 inches",
      "Grip: Standard"
    ],
    rating: 4.4,
    reviews: [
      { user: "Neha", comment: "Light and easy to maneuver.", stars: 5 },
      { user: "Kabir", comment: "Good for intermediate players.", stars: 4 },
      { user: "Tina", comment: "Durable frame.", stars: 5 },
      { user: "Rohit", comment: "Strings need replacement often.", stars: 3 },
      { user: "Arjun", comment: "Good value for money.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/2099691/pexels-photo-2099691.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "UltraFit Jump Rope",
    category: "Sports",
    price: 499,
    description: "Adjustable jump rope for cardio and fitness training at home or gym.",
    specifications: [
      "Brand: UltraFit",
      "Material: PVC rope",
      "Handle: Foam grip",
      "Adjustable length: Yes",
      "Color: Black/Red"
    ],
    rating: 4.3,
    reviews: [
      { user: "Saurav", comment: "Smooth rotation.", stars: 5 },
      { user: "Neha", comment: "Good length adjustment.", stars: 4 },
      { user: "Tina", comment: "Lightweight and easy to use.", stars: 5 },
      { user: "Amit", comment: "Rope a bit thin.", stars: 3 },
      { user: "Rhea", comment: "Portable and durable.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/416778/pexels-photo-416778.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "PowerGym Kettlebell",
    category: "Sports",
    price: 1299,
    description: "High-quality cast iron kettlebell for strength and conditioning workouts.",
    specifications: [
      "Brand: PowerGym",
      "Material: Cast Iron",
      "Weight Options: 5kg, 10kg, 15kg",
      "Color: Black",
      "Usage: Home & Gym"
    ],
    rating: 4.5,
    reviews: [
      { user: "Arjun", comment: "Sturdy and durable.", stars: 5 },
      { user: "Tina", comment: "Good weight options.", stars: 4 },
      { user: "Neha", comment: "Perfect for full-body workouts.", stars: 5 },
      { user: "Kabir", comment: "A bit rough on hands.", stars: 3 },
      { user: "Saurav", comment: "Good for gym and home use.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/416783/pexels-photo-416783.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "ProVolley Volleyball",
    category: "Sports",
    price: 1899,
    description: "Official size volleyball designed for indoor and outdoor play.",
    specifications: [
      "Brand: ProVolley",
      "Material: Synthetic leather",
      "Size: 5",
      "Weight: 270g",
      "Color: White/Blue"
    ],
    rating: 4.4,
    reviews: [
      { user: "Rhea", comment: "Excellent grip.", stars: 5 },
      { user: "Vikram", comment: "Lightweight and durable.", stars: 4 },
      { user: "Neha", comment: "Great for matches.", stars: 5 },
      { user: "Tina", comment: "A bit soft.", stars: 3 },
      { user: "Kabir", comment: "Good value for money.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/2294409/pexels-photo-2294409.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Champion Boxing Gloves",
    category: "Sports",
    price: 2199,
    description: "Professional boxing gloves with padded protection for training and sparring.",
    specifications: [
      "Brand: Champion",
      "Material: Synthetic leather",
      "Weight: 12oz",
      "Color: Red/Black",
      "Closure: Velcro strap"
    ],
    rating: 4.5,
    reviews: [
      { user: "Amit", comment: "Good padding and protection.", stars: 5 },
      { user: "Sonal", comment: "Fits well and comfortable.", stars: 4 },
      { user: "Arjun", comment: "Durable gloves.", stars: 5 },
      { user: "Neha", comment: "Could be softer inside.", stars: 3 },
      { user: "Rhea", comment: "Value for money.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/416793/pexels-photo-416793.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Speedster Indoor Hockey Stick",
    category: "Sports",
    price: 2599,
    description: "Lightweight indoor hockey stick with excellent control and balance.",
    specifications: [
      "Brand: Speedster",
      "Material: Composite wood",
      "Length: 36 inches",
      "Weight: 550g",
      "Color: Black/Blue"
  ],
  rating: 4.4,
  reviews: [
      { user: "Rohit", comment: "Good grip and control.", stars: 5 },
      { user: "Neha", comment: "Durable stick.", stars: 4 },
      { user: "Kabir", comment: "Perfect for indoor matches.", stars: 5 },
      { user: "Tina", comment: "Could be lighter.", stars: 3 },
      { user: "Arjun", comment: "Value for money.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/3617566/pexels-photo-3617566.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "Elite Sports Water Bottle",
    category: "Sports",
    price: 499,
    description: "Insulated stainless steel water bottle keeping drinks cool or hot for hours.",
    specifications: [
      "Brand: Elite Sports",
      "Material: Stainless Steel",
      "Capacity: 750ml",
      "Insulation: 12 hours cold, 6 hours hot",
      "Color: Silver/Blue"
    ],
    rating: 4.3,
    reviews: [
      { user: "Tina", comment: "Keeps water cold for long.", stars: 5 },
      { user: "Rohit", comment: "Leak-proof and durable.", stars: 4 },
      { user: "Neha", comment: "Perfect size for workouts.", stars: 5 },
      { user: "Kabir", comment: "A bit heavy.", stars: 3 },
      { user: "Arjun", comment: "Good design and quality.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/416748/pexels-photo-416748.jpeg?auto=compress&cs=tinysrgb&h=400"
  },
  {
    name: "SpeedRun Sports Socks Pack",
    category: "Sports",
    price: 299,
    description: "Pack of moisture-wicking sports socks designed for running and training.",
    specifications: [
      "Brand: SpeedRun",
      "Material: Cotton blend",
      "Sizes: M-L",
      "Color: Multicolor",
      "Pack: 3 pairs"
    ],
    rating: 4.2,
    reviews: [
      { user: "Neha", comment: "Comfortable and breathable.", stars: 5 },
      { user: "Tina", comment: "Good fit and support.", stars: 4 },
      { user: "Kabir", comment: "Durable for regular use.", stars: 5 },
      { user: "Rohit", comment: "Slightly tight for wide feet.", stars: 3 },
      { user: "Arjun", comment: "Value for money.", stars: 4 }
    ],
    image: "https://images.pexels.com/photos/19090/pexels-photo.jpg?auto=compress&cs=tinysrgb&h=400"
  }
];


async function seed() {
  await connectDb();

  const sellerEmail = 'seller@demo.com';
  const buyerEmail = 'buyer@demo.com';
  const defaultPassword = 'demo123';

  const [seller, buyer] = await Promise.all([
    (async () => {
      const existing = await UserModel.findOne({ email: sellerEmail });
      if (existing) return existing;
      const passwordHash = await bcrypt.hash(defaultPassword, 10);
      return UserModel.create({
        email: sellerEmail,
        name: 'Demo Seller',
        role: 'seller',
        passwordHash,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${sellerEmail}`,
      });
    })(),
    (async () => {
      const existing = await UserModel.findOne({ email: buyerEmail });
      if (existing) return existing;
      const passwordHash = await bcrypt.hash(defaultPassword, 10);
      return UserModel.create({
        email: buyerEmail,
        name: 'Demo Buyer',
        role: 'buyer',
        passwordHash,
        avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${buyerEmail}`,
      });
    })(),
  ]);

  const sellerId = seller.id;

  const toProductDocs = (items: Array<any>) =>
    items.map((p) => {
      const autoCategory = inferCategoryFromName(p.name, p.category);
      const reviewDetails = (p.reviews || []).map((r: any, idx: number) => ({
        user: r.user || `user${idx + 1}@demo.com`,
        rating: r.stars ?? r.rating ?? Math.max(1, Math.min(5, Math.round(p.rating || 4))),
        comment: r.comment || 'Great product at a fair price.',
        createdAt: new Date(Date.now() - (idx + 1) * 86400000),
      }));
      const average = reviewDetails.length
        ? reviewDetails.reduce((s, r) => s + r.rating, 0) / reviewDetails.length
        : p.rating || 4;

      return {
        name: p.name,
        price: normalizePrice(p.price, autoCategory, p.name),
        image: p.image && !String(p.image).includes('PASTE_') ? p.image : generateImageUrl(p.name, autoCategory),
        rating: Number(average.toFixed(1)),
        reviews: reviewDetails.length,
        sellerId,
        category: autoCategory,
        stockCount: 50,
        description: p.description,
        tags: (p.specifications || []).slice(0, 6),
        reviewDetails,
      };
    });

  const all = [
    ...toProductDocs(electronicsProducts),
    ...toProductDocs(fashionProducts),
    ...toProductDocs(homeGardenProducts),
    ...toProductDocs(foodProducts),
    ...toProductDocs(booksProducts),
    ...toProductDocs(sportsProducts),
    ...toProductDocs(moreSportsProducts),
  ];

  await ProductModel.deleteMany({});
  await ProductModel.insertMany(all);

  console.log(`Seeded ${all.length} products. Seller: ${sellerEmail}, Buyer: ${buyerEmail}`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed', err);
  mongoose.disconnect().finally(() => process.exit(1));
}).then(() => process.exit(0));

