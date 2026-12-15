-- ============================================================================
-- Digital Mama Mboga (CIT 3304 / CIT 3301) - MySQL Database Schema & Seed Data
-- N-Tier Architecture: Data Tier (MySQL / MariaDB)
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `mama_mboga_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `mama_mboga_db`;

-- ----------------------------------------------------------------------------
-- Table 1: users
-- Stores registered customer accounts with hashed passwords for PHP sessions.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `full_name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(160) NOT NULL,
  `phone` VARCHAR(30) NOT NULL,
  `estate` VARCHAR(120) NOT NULL DEFAULT '',
  `password_hash` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 2: products
-- Stores fresh farm produce catalogue items dynamically queried by PHP.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `slug` VARCHAR(100) NOT NULL,
  `name` VARCHAR(140) NOT NULL,
  `category` VARCHAR(60) NOT NULL,
  `unit` VARCHAR(40) NOT NULL,
  `price_kes` DECIMAL(10, 2) NOT NULL,
  `stock_qty` INT UNSIGNED NOT NULL DEFAULT 0,
  `origin` VARCHAR(100) NOT NULL,
  `harvest_note` VARCHAR(180) NOT NULL,
  `description` TEXT NOT NULL,
  `image_url` VARCHAR(255) NOT NULL,
  `rollover_image_url` VARCHAR(255) NOT NULL,
  `is_featured` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_products_slug` (`slug`),
  KEY `idx_products_category` (`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 3: orders
-- Stores customer orders placed at checkout (Cash / Pay on Delivery, no online payment).
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `orders` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_number` VARCHAR(40) NOT NULL,
  `user_id` INT UNSIGNED NULL,
  `customer_name` VARCHAR(120) NOT NULL,
  `customer_phone` VARCHAR(30) NOT NULL,
  `delivery_address` VARCHAR(255) NOT NULL,
  `delivery_notes` TEXT NULL,
  `payment_method` VARCHAR(80) NOT NULL DEFAULT 'Pay on Delivery (Cash / Mobile at Door)',
  `subtotal_kes` DECIMAL(10, 2) NOT NULL,
  `delivery_fee_kes` DECIMAL(10, 2) NOT NULL,
  `total_kes` DECIMAL(10, 2) NOT NULL,
  `status` VARCHAR(40) NOT NULL DEFAULT 'Confirmed',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_orders_number` (`order_number`),
  KEY `idx_orders_user_id` (`user_id`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Table 4: order_items
-- Line items belonging to each customer order.
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `order_items` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `order_id` INT UNSIGNED NOT NULL,
  `product_id` INT UNSIGNED NOT NULL,
  `product_name` VARCHAR(140) NOT NULL,
  `unit_price_kes` DECIMAL(10, 2) NOT NULL,
  `quantity` INT UNSIGNED NOT NULL,
  `line_total_kes` DECIMAL(10, 2) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_order_items_order_id` (`order_id`),
  CONSTRAINT `fk_order_items_order` FOREIGN KEY (`order_id`) REFERENCES `orders` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_order_items_product` FOREIGN KEY (`product_id`) REFERENCES `products` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- Seed Data: Fresh Kenyan Produce Inventory
-- ----------------------------------------------------------------------------
INSERT INTO `products` (
  `slug`, `name`, `category`, `unit`, `price_kes`, `stock_qty`,
  `origin`, `harvest_note`, `description`, `image_url`, `rollover_image_url`, `is_featured`
) VALUES
(
  'sukuma-wiki-spinach-bundle',
  'Sukuma Wiki & Baby Spinach Duo',
  'Leafy Greens',
  '2 Tied Bunches (approx. 600g)',
  90.00,
  48,
  'Limuru Highland Farms',
  'Picked at 5:30 AM · Mist-washed & twine-tied',
  'Crisp, tender collard greens paired with broad-leaf baby spinach harvested before sunrise in Limuru. Free from harsh surface residues and ready for quick sautéing with onions and tomatoes.',
  '/src/assets/images/prod_sukuma_spinach_1797357214331.jpg',
  '/assets/botanical/rollover_greens.svg',
  1
),
(
  'vine-tomatoes-red-onions',
  'Ripe Vine Tomatoes & Red Onions',
  'Daily Staples',
  '1 kg Tomatoes + 500g Onions',
  240.00,
  62,
  'Loitoktok & Kajiado',
  'Sun-ripened · Firm flesh for rich stews',
  'Sweet, juicy Loitoktok salad and cooking tomatoes paired with pungent purple-red Kenyan onions. Hand-sorted by our market mama for balanced acidity and zero bruising.',
  '/src/assets/images/prod_tomatoes_onions_1797357215773.jpg',
  '/assets/botanical/rollover_tomatoes.svg',
  1
),
(
  'creamy-hass-avocados',
  'Muranga Creamy Hass Avocados',
  'Fruits',
  'Pack of 4 Medium Fruits',
  180.00,
  35,
  'Muranga County',
  'High-oil dry matter · Ready in 1-2 days',
  'Export-grade Muranga Hass avocados with rich, nutty green flesh. Selected across two ripeness stages so two are ready to slice today and two ripen gently on your kitchen counter.',
  '/src/assets/images/prod_hass_avocado_1797357215964.jpg',
  '/assets/botanical/rollover_avocado.svg',
  1
),
(
  'sweet-bananas-apple-mangoes',
  'Sweet Ndizi & Apple Mangoes',
  'Fruits',
  '1 Banana Hand + 2 Mangoes',
  220.00,
  40,
  'Kisii & Makueni',
  'Tree-ripened · Naturally sweet',
  'Golden Kisii sweet bananas matched with fragrant Makueni apple mangoes. Zero artificial ripening agents—picked just as the natural sugars peak for breakfast bowls and snacking.',
  '/src/assets/images/prod_sweet_bananas_mangoes_1797357215743.jpg',
  '/assets/botanical/rollover_fruits.svg',
  1
),
(
  'dhania-ginger-garlic-chili-kit',
  'Aromatic Kitchen Starter Kit',
  'Herbs & Spices',
  'Dhania + Ginger + Garlic + Chilies',
  160.00,
  54,
  'Naivasha & Meru',
  'Root-intact coriander · High-aroma roots',
  'Every Kenyan kitchen essential in one bundle: root-intact Naivasha dhania that stays crisp for days, plump Meru ginger, purple garlic bulbs, and fiery red bird''s eye chilies.',
  '/src/assets/images/prod_dhania_ginger_garlic_1797357216728.jpg',
  '/assets/botanical/rollover_herbs.svg',
  1
),
(
  'kikapu-family-weekly-basket',
  'Kikapu Weekly Family Basket',
  'Family Baskets',
  'Curated 7 kg Produce Box',
  1250.00,
  20,
  'Kiambu, Kajiado & Muranga',
  'Complete weekly household refill',
  'Our signature Mama Mboga woven market selection packed for a week of home cooking: sukuma wiki, spinach, 2 kg tomatoes, 1 kg red onions, 4 Hass avocados, dhania, and chilies.',
  '/src/assets/images/hero_mama_mboga_harvest_1797357215770.jpg',
  '/assets/botanical/rollover_basket.svg',
  1
),
(
  'kinangop-irish-potatoes',
  'Kinangop Red-Skin Irish Potatoes',
  'Roots & Tubers',
  '2 kg Washed Bag',
  190.00,
  45,
  'Nyandarua Kinangop',
  'Starchy high-dry-matter · Ideal for mash & chips',
  'Firm, earthy Nyandarua red-skin potatoes brushed clean of highland soil. Naturally creamy when boiled or mashed, and crisp golden when roasted or sliced.',
  '/assets/botanical/prod_potatoes.svg',
  '/assets/botanical/rollover_potatoes.svg',
  0
),
(
  'nyeri-ndengu-nyayo-beans',
  'Sorted Ndengu & Nyayo Beans',
  'Legumes & Grains',
  '1 kg Stone-Free Pack',
  260.00,
  38,
  'Embu & Kirinyaga',
  'Hand-winnowed · Fast-cooking season crop',
  'Carefully hand-sorted green grams (ndengu) and speckled Nyayo beans from the current harvest season. Clean, uniform, and ready to soak without tedious stone picking.',
  '/assets/botanical/prod_legumes.svg',
  '/assets/botanical/rollover_legumes.svg',
  0
)
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `price_kes` = VALUES(`price_kes`),
  `image_url` = VALUES(`image_url`),
  `rollover_image_url` = VALUES(`rollover_image_url`);
