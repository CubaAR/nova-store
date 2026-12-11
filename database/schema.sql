CREATE DATABASE IF NOT EXISTS nova_store;
USE nova_store;

DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(60) NOT NULL,
  brand VARCHAR(60) NOT NULL,
  price INT NOT NULL,
  original_price INT NULL,
  rating DECIMAL(2, 1) NOT NULL DEFAULT 4.5,
  review_count INT NOT NULL DEFAULT 0,
  image_url VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  specs_json JSON NULL,
  colors_json JSON NULL,
  storages_json JSON NULL,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  subtotal INT NOT NULL,
  discount INT NOT NULL DEFAULT 0,
  delivery_fee INT NOT NULL DEFAULT 0,
  total INT NOT NULL,
  coupon_code VARCHAR(40) NULL,
  shipping_name VARCHAR(100) NOT NULL,
  shipping_phone VARCHAR(20) NOT NULL,
  shipping_address TEXT NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'PLACED',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(150) NOT NULL,
  color VARCHAR(50) NULL,
  storage VARCHAR(50) NULL,
  unit_price INT NOT NULL,
  quantity INT NOT NULL,
  CONSTRAINT fk_order_items_order FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  CONSTRAINT fk_order_items_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT
);

-- demo user: test@nova.com / Test@123
INSERT INTO users (name, email, password_hash) VALUES
('Nova Demo User', 'test@nova.com', '$2a$10$O.Ix7.RlaJOmhixqaZlYqup2ojdugKT5xhwQ3UMvlDnCXss0GfeZG');

-- 14 realistic Indian electronics products across 6 categories
INSERT INTO products (name, category, brand, price, original_price, rating, review_count, image_url, description, specs_json, colors_json, storages_json, is_featured) VALUES
(
  'iPhone 15',
  'Mobiles',
  'Apple',
  79900,
  89900,
  4.8,
  342,
  '/images/mobile.svg',
  'Dynamic Island, 48MP Main camera, and USB-C in a durable color-infused glass and aluminum design.',
  '["6.1-inch Super Retina XDR display", "A16 Bionic chip with 5-core GPU", "48MP Main camera with 2x Telephoto", "USB-C connector & all-day battery"]',
  '["Black", "Blue", "Pink", "Green"]',
  '["128GB", "256GB", "512GB"]',
  TRUE
),
(
  'Samsung Galaxy S24',
  'Mobiles',
  'Samsung',
  74999,
  79999,
  4.7,
  218,
  '/images/mobile.svg',
  'Compact flagship smartphone with Galaxy AI features, bright 120Hz AMOLED display, and pro-grade triple camera.',
  '["6.2-inch Dynamic AMOLED 2X 120Hz", "50MP triple camera with 3x optical zoom", "4000mAh battery with fast charging", "IP68 water and dust resistance"]',
  '["Onyx Black", "Marble Gray", "Cobalt Violet"]',
  '["128GB", "256GB"]',
  FALSE
),
(
  'OnePlus 12',
  'Mobiles',
  'OnePlus',
  64999,
  69999,
  4.6,
  195,
  '/images/mobile.svg',
  'Flagship performance powered by Snapdragon 8 Gen 3, 4th Gen Hasselblad camera, and 100W SUPERVOOC charging.',
  '["6.82-inch 2K 120Hz ProXDR display", "Snapdragon 8 Gen 3 processor", "5400mAh battery with 100W fast charge", "Hasselblad triple camera system"]',
  '["Flowy Emerald", "Silky Black"]',
  '["256GB", "512GB"]',
  FALSE
),
(
  'Xiaomi 14',
  'Mobiles',
  'Xiaomi',
  49999,
  59999,
  4.5,
  164,
  '/images/mobile.svg',
  'Co-engineered with Leica Summilux optics in a compact 6.36-inch flagship form factor.',
  '["6.36-inch 1.5K LTPO AMOLED 120Hz", "Leica 50MP triple camera setup", "Snapdragon 8 Gen 3 mobile platform", "90W HyperCharge wired charging"]',
  '["Jade Green", "Matte Black", "Classic White"]',
  '["256GB", "512GB"]',
  FALSE
),
(
  'Realme GT 6',
  'Mobiles',
  'Realme',
  39999,
  44999,
  4.4,
  128,
  '/images/mobile.svg',
  'High-brightness 6000-nit flagship killer built for gaming and fast everyday multitasking.',
  '["6.78-inch 8T LTPO AMOLED display", "Snapdragon 8s Gen 3 chipset", "5500mAh battery with 120W charging", "Sony LYT-808 OIS main camera"]',
  '["Fluid Silver", "Razor Green"]',
  '["256GB", "512GB"]',
  FALSE
),
(
  'Nothing Phone (2)',
  'Mobiles',
  'Nothing',
  44999,
  49999,
  4.5,
  210,
  '/images/mobile.svg',
  'Distinctive transparent design with customizable Glyph Interface and clean Nothing OS experience.',
  '["6.7-inch LTPO OLED 120Hz display", "Snapdragon 8+ Gen 1 processor", "Dual 50MP rear cameras", "Signature Glyph LED back interface"]',
  '["Dark Grey", "White"]',
  '["128GB", "256GB", "512GB"]',
  FALSE
),
(
  'MacBook Air M2',
  'Laptops',
  'Apple',
  99900,
  114900,
  4.9,
  276,
  '/images/laptop.svg',
  'Ultra-thin fanless laptop with Apple M2 chip, Liquid Retina display, and up to 18 hours of battery life.',
  '["13.6-inch Liquid Retina display", "Apple M2 8-core CPU & 8-core GPU", "MagSafe 3 & two Thunderbolt ports", "1080p FaceTime HD camera"]',
  '["Midnight", "Starlight", "Space Grey"]',
  '["256GB", "512GB"]',
  TRUE
),
(
  'Sony Headphones',
  'Audio',
  'Sony',
  8990,
  11990,
  4.4,
  189,
  '/images/audio.svg',
  'Lightweight wireless noise-cancelling over-ear headphones built for comfortable all-day listening.',
  '["Active Noise Cancellation with Dual Sensor", "Up to 35 hours battery life", "Multipoint Bluetooth connection", "Lightweight 192g ergonomic build"]',
  '["Black", "Blue", "White"]',
  NULL,
  FALSE
),
(
  'Sony WH-1000XM5',
  'Audio',
  'Sony',
  26990,
  34990,
  4.8,
  412,
  '/images/audio.svg',
  'Industry-leading noise cancellation with 8 microphones, crystal-clear call quality, and rich Hi-Res audio.',
  '["8-microphone Auto NC Optimizer", "30mm precision carbon fiber driver", "Up to 30 hours battery + quick charge", "Speak-to-Chat & wear detection"]',
  '["Black", "Silver", "Midnight Blue"]',
  NULL,
  TRUE
),
(
  'Smart Watch Pro',
  'Wearables',
  'Noise',
  4999,
  7999,
  4.3,
  305,
  '/images/wearable.svg',
  'AMOLED Bluetooth calling smartwatch with metallic finish, 100+ sports modes, and 7-day battery backup.',
  '["1.46-inch Always-On AMOLED display", "Single-chip Bluetooth calling", "Heart rate, SpO2 & sleep tracking", "IP68 water-resistant metal body"]',
  '["Jet Black", "Classic Silver", "Olive Green"]',
  NULL,
  TRUE
),
(
  'Anker 65W GaN Charger',
  'Accessories',
  'Anker',
  2999,
  3999,
  4.6,
  147,
  '/images/accessory.svg',
  'Compact 3-port GaN fast wall charger capable of powering a laptop, tablet, and phone simultaneously.',
  '["65W max output via USB-C PD", "2 USB-C + 1 USB-A ports", "GaN II compact thermal architecture", "ActiveShield 2.0 temperature guard"]',
  '["Matte Black", "White"]',
  NULL,
  FALSE
),
(
  'Logitech MX Master 3S',
  'Accessories',
  'Logitech',
  9495,
  10995,
  4.8,
  231,
  '/images/accessory.svg',
  'Ergonomic wireless performance mouse with 8000 DPI track-on-glass sensor and MagSpeed scroll wheel.',
  '["8000 DPI Darkfield glass-tracking sensor", "Quiet Click tactile buttons", "MagSpeed electromagnetic scrolling", "Pair up to 3 devices via Bluetooth"]',
  '["Graphite", "Pale Gray"]',
  NULL,
  FALSE
),
(
  'Philips Air Purifier AC1715',
  'Home Tech',
  'Philips',
  11999,
  14999,
  4.5,
  112,
  '/images/hometech.svg',
  'HEPA smart air purifier that removes 99.97% of airborne dust, allergens, and PM2.5 particles.',
  '["300 m3/hr CADR for rooms up to 380 sq ft", "3-layer NanoProtect HEPA filtration", "Real-time PM2.5 digital display", "Whisper-quiet sleep mode at 15dB"]',
  '["White"]',
  NULL,
  FALSE
),
(
  'Mi Smart TV Stick 4K',
  'Home Tech',
  'Xiaomi',
  4499,
  5999,
  4.2,
  178,
  '/images/hometech.svg',
  'Portable 4K Android TV streaming dongle with Dolby Vision, Dolby Atmos, and Google Assistant remote.',
  '["4K Ultra HD streaming output", "Dolby Vision & Dolby Atmos support", "Android TV 11 with built-in Chromecast", "Bluetooth voice remote with hotkeys"]',
  '["Black"]',
  NULL,
  FALSE
);
