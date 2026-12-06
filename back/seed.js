const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

// Load env vars from server/.env
dotenv.config({ path: path.join(__dirname, '.env') });

// Import models
const User = require('./src/models/User');
const Branch = require('./src/models/Branch');
const Category = require('./src/models/Category');
const Product = require('./src/models/Product');
const Inventory = require('./src/models/Inventory');
const InventoryLog = require('./src/models/InventoryLog');
const Order = require('./src/models/Order');
const Review = require('./src/models/Review');
const Discount = require('./src/models/Discount');
const connectDB = require('./src/config/db');

const seedDatabase = async () => {
  try {
    await connectDB();
    console.log('🌱 Starting database seed...\n');

    // Clear all collections
    await Promise.all([
      User.deleteMany({}),
      Branch.deleteMany({}),
      Category.deleteMany({}),
      Product.deleteMany({}),
      Inventory.deleteMany({}),
      InventoryLog.deleteMany({}),
      Order.deleteMany({}),
      Review.deleteMany({}),
      Discount.deleteMany({}),
    ]);
    console.log('🗑️  Cleared all collections');

    // ═══════════════════════════════════════════════
    // 1. BRANCHES
    // ═══════════════════════════════════════════════
    const branches = await Branch.create([
      {
        name: 'StyleStore Chilonzor',
        address: "Tashkent, Chilonzor tumani, Bunyodkor ko'chasi 42",
        phone: '+998901234567',
        workingHours: { open: '09:00', close: '21:00' },
      },
      {
        name: 'StyleStore Yunusobod',
        address: "Tashkent, Yunusobod tumani, Amir Temur shox ko'chasi 108",
        phone: '+998901234568',
        workingHours: { open: '10:00', close: '22:00' },
      },
      {
        name: 'StyleStore Samarqand',
        address: "Samarqand, Registon ko'chasi 15",
        phone: '+998901234569',
        workingHours: { open: '09:00', close: '20:00' },
      },
    ]);
    console.log(`✅ Created ${branches.length} branches`);

    // ═══════════════════════════════════════════════
    // 2. USERS (passwords auto-hashed by pre-save hook)
    // ═══════════════════════════════════════════════
    const users = await User.create([
      {
        firstName: 'Admin',
        lastName: 'Karimov',
        email: 'admin@stylestore.uz',
        phone: '+998901111111',
        password: 'Admin123!',
        role: 'super_admin',
        isActive: true,
      },
      {
        firstName: 'Sardor',
        lastName: 'Alimov',
        email: 'branch@stylestore.uz',
        phone: '+998902222222',
        password: 'Branch123!',
        role: 'branch_admin',
        branchId: branches[0]._id,
        isActive: true,
      },
      {
        firstName: 'Jasur',
        lastName: 'Toshmatov',
        email: 'warehouse@stylestore.uz',
        phone: '+998903333333',
        password: 'Warehouse123!',
        role: 'warehouse_manager',
        branchId: branches[0]._id,
        isActive: true,
      },
      {
        firstName: 'Nilufar',
        lastName: 'Rahimova',
        email: 'customer@stylestore.uz',
        phone: '+998904444444',
        password: 'Customer123!',
        role: 'customer',
        isActive: true,
      },
    ]);
    console.log(`✅ Created ${users.length} users`);

    // Assign branch manager
    await Branch.findByIdAndUpdate(branches[0]._id, {
      managerId: users[1]._id,
    });

    // ═══════════════════════════════════════════════
    // 3. CATEGORIES
    // ═══════════════════════════════════════════════
    const categories = await Category.create([
      { name: 'T-Shirts & Polos', image: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80' },
      { name: 'Jeans & Pants', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80' },
      { name: 'Dresses & Skirts', image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&auto=format&fit=crop&q=80' },
      { name: 'Jackets & Coats', image: 'https://images.unsplash.com/photo-1544441893-675973e31985?w=800&auto=format&fit=crop&q=80' },
      { name: 'Shoes & Sneakers', image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80' },
      { name: 'Accessories', image: 'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800&auto=format&fit=crop&q=80' },
    ]);
    console.log(`✅ Created ${categories.length} categories`);

    // ═══════════════════════════════════════════════
    // 4. PRODUCTS (12 products across 6 categories, 100% two-angle HD photos)
    // ═══════════════════════════════════════════════
    const products = await Product.create([
      // ── T-Shirts & Polos ──
      {
        name: 'Classic Cotton Polo',
        description:
          'Premium cotton polo shirt with embroidered logo. Comfortable fit for everyday wear.',
        sku: 'TSH-POLO-001',
        brand: 'StyleStore Original',
        categoryId: categories[0]._id,
        gender: 'men',
        season: 'all-season',
        price: 189000,
        discountPrice: 159000,
        images: [
          'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1625910513413-7223f6681029?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'White', size: 'S', sku: 'TSH-POLO-001-WH-S' },
          { color: 'White', size: 'M', sku: 'TSH-POLO-001-WH-M' },
          { color: 'White', size: 'L', sku: 'TSH-POLO-001-WH-L' },
          { color: 'Navy', size: 'S', sku: 'TSH-POLO-001-NV-S' },
          { color: 'Navy', size: 'M', sku: 'TSH-POLO-001-NV-M' },
          { color: 'Navy', size: 'L', sku: 'TSH-POLO-001-NV-L' },
          { color: 'Black', size: 'M', sku: 'TSH-POLO-001-BK-M' },
          { color: 'Black', size: 'L', sku: 'TSH-POLO-001-BK-L' },
        ],
      },
      {
        name: 'Graphic Print T-Shirt',
        description:
          'Trendy graphic print tee made from soft organic cotton.',
        sku: 'TSH-GRPH-002',
        brand: 'Urban Style',
        categoryId: categories[0]._id,
        gender: 'unisex',
        season: 'summer',
        price: 129000,
        images: [
          'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'White', size: 'S', sku: 'TSH-GRPH-002-WH-S' },
          { color: 'White', size: 'M', sku: 'TSH-GRPH-002-WH-M' },
          { color: 'White', size: 'L', sku: 'TSH-GRPH-002-WH-L' },
          { color: 'Black', size: 'S', sku: 'TSH-GRPH-002-BK-S' },
          { color: 'Black', size: 'M', sku: 'TSH-GRPH-002-BK-M' },
          { color: 'Black', size: 'L', sku: 'TSH-GRPH-002-BK-L' },
        ],
      },
      // ── Jeans & Pants ──
      {
        name: 'Slim Fit Denim Jeans',
        description:
          'Modern slim fit jeans with stretch fabric. Comfortable and stylish for daily wear.',
        sku: 'JNS-SLIM-001',
        brand: 'DenimCo',
        categoryId: categories[1]._id,
        gender: 'men',
        season: 'all-season',
        price: 349000,
        discountPrice: 289000,
        images: [
          'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'Dark Blue', size: '30', sku: 'JNS-SLIM-001-DB-30' },
          { color: 'Dark Blue', size: '32', sku: 'JNS-SLIM-001-DB-32' },
          { color: 'Dark Blue', size: '34', sku: 'JNS-SLIM-001-DB-34' },
          { color: 'Light Blue', size: '30', sku: 'JNS-SLIM-001-LB-30' },
          { color: 'Light Blue', size: '32', sku: 'JNS-SLIM-001-LB-32' },
          { color: 'Black', size: '32', sku: 'JNS-SLIM-001-BK-32' },
          { color: 'Black', size: '34', sku: 'JNS-SLIM-001-BK-34' },
        ],
      },
      {
        name: 'Chino Pants Classic',
        description:
          'Classic chino pants with a tailored fit. Perfect for smart-casual looks.',
        sku: 'PNT-CHN-001',
        brand: 'StyleStore Original',
        categoryId: categories[1]._id,
        gender: 'men',
        season: 'all-season',
        price: 279000,
        images: [
          'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'Beige', size: '30', sku: 'PNT-CHN-001-BG-30' },
          { color: 'Beige', size: '32', sku: 'PNT-CHN-001-BG-32' },
          { color: 'Beige', size: '34', sku: 'PNT-CHN-001-BG-34' },
          { color: 'Navy', size: '30', sku: 'PNT-CHN-001-NV-30' },
          { color: 'Navy', size: '32', sku: 'PNT-CHN-001-NV-32' },
          { color: 'Navy', size: '34', sku: 'PNT-CHN-001-NV-34' },
        ],
      },
      // ── Dresses & Skirts ──
      {
        name: 'Floral Summer Dress',
        description:
          'Beautiful floral print dress for summer. Light and airy fabric.',
        sku: 'DRS-FLR-001',
        brand: 'Bella Fashion',
        categoryId: categories[2]._id,
        gender: 'women',
        season: 'summer',
        price: 429000,
        discountPrice: 369000,
        images: [
          'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'Pink', size: 'S', sku: 'DRS-FLR-001-PK-S' },
          { color: 'Pink', size: 'M', sku: 'DRS-FLR-001-PK-M' },
          { color: 'Pink', size: 'L', sku: 'DRS-FLR-001-PK-L' },
          { color: 'Blue', size: 'S', sku: 'DRS-FLR-001-BL-S' },
          { color: 'Blue', size: 'M', sku: 'DRS-FLR-001-BL-M' },
          { color: 'Blue', size: 'L', sku: 'DRS-FLR-001-BL-L' },
        ],
      },
      {
        name: 'Pleated Midi Skirt',
        description:
          'Elegant pleated midi skirt. Versatile piece for office or evening wear.',
        sku: 'SKR-PLT-001',
        brand: 'Bella Fashion',
        categoryId: categories[2]._id,
        gender: 'women',
        season: 'all-season',
        price: 259000,
        images: [
          'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'Black', size: 'S', sku: 'SKR-PLT-001-BK-S' },
          { color: 'Black', size: 'M', sku: 'SKR-PLT-001-BK-M' },
          { color: 'Black', size: 'L', sku: 'SKR-PLT-001-BK-L' },
          { color: 'Beige', size: 'S', sku: 'SKR-PLT-001-BG-S' },
          { color: 'Beige', size: 'M', sku: 'SKR-PLT-001-BG-M' },
        ],
      },
      // ── Jackets & Coats ──
      {
        name: 'Leather Biker Jacket',
        description:
          'Premium faux leather biker jacket with zip details. A wardrobe essential.',
        sku: 'JKT-LTH-001',
        brand: 'Urban Style',
        categoryId: categories[3]._id,
        gender: 'men',
        season: 'autumn',
        price: 899000,
        discountPrice: 749000,
        images: [
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'Black', size: 'M', sku: 'JKT-LTH-001-BK-M' },
          { color: 'Black', size: 'L', sku: 'JKT-LTH-001-BK-L' },
          { color: 'Black', size: 'XL', sku: 'JKT-LTH-001-BK-XL' },
          { color: 'Brown', size: 'M', sku: 'JKT-LTH-001-BR-M' },
          { color: 'Brown', size: 'L', sku: 'JKT-LTH-001-BR-L' },
        ],
      },
      {
        name: 'Winter Puffer Coat',
        description:
          'Warm and lightweight puffer coat with hood. Water-resistant outer shell.',
        sku: 'JKT-PFF-001',
        brand: 'NordWear',
        categoryId: categories[3]._id,
        gender: 'unisex',
        season: 'winter',
        price: 1290000,
        images: [
          'https://images.unsplash.com/photo-1544441893-675973e31985?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1516257984-b1b4d707412e?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'Black', size: 'S', sku: 'JKT-PFF-001-BK-S' },
          { color: 'Black', size: 'M', sku: 'JKT-PFF-001-BK-M' },
          { color: 'Black', size: 'L', sku: 'JKT-PFF-001-BK-L' },
          { color: 'Navy', size: 'M', sku: 'JKT-PFF-001-NV-M' },
          { color: 'Navy', size: 'L', sku: 'JKT-PFF-001-NV-L' },
          { color: 'Olive', size: 'L', sku: 'JKT-PFF-001-OL-L' },
        ],
      },
      // ── Shoes & Sneakers ──
      {
        name: 'Classic White Sneakers',
        description:
          'Clean white leather sneakers. Minimalist design for a timeless look.',
        sku: 'SHO-SNK-001',
        brand: 'StepUp',
        categoryId: categories[4]._id,
        gender: 'unisex',
        season: 'all-season',
        price: 549000,
        discountPrice: 449000,
        images: [
          'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'White', size: '38', sku: 'SHO-SNK-001-WH-38' },
          { color: 'White', size: '39', sku: 'SHO-SNK-001-WH-39' },
          { color: 'White', size: '40', sku: 'SHO-SNK-001-WH-40' },
          { color: 'White', size: '41', sku: 'SHO-SNK-001-WH-41' },
          { color: 'White', size: '42', sku: 'SHO-SNK-001-WH-42' },
          { color: 'White', size: '43', sku: 'SHO-SNK-001-WH-43' },
        ],
      },
      {
        name: 'Running Sport Shoes',
        description:
          'Lightweight running shoes with responsive cushioning and breathable mesh upper.',
        sku: 'SHO-RUN-001',
        brand: 'StepUp',
        categoryId: categories[4]._id,
        gender: 'unisex',
        season: 'all-season',
        price: 689000,
        images: [
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'Black/Red', size: '39', sku: 'SHO-RUN-001-BR-39' },
          { color: 'Black/Red', size: '40', sku: 'SHO-RUN-001-BR-40' },
          { color: 'Black/Red', size: '41', sku: 'SHO-RUN-001-BR-41' },
          { color: 'Black/Red', size: '42', sku: 'SHO-RUN-001-BR-42' },
          { color: 'Grey/Blue', size: '40', sku: 'SHO-RUN-001-GB-40' },
          { color: 'Grey/Blue', size: '41', sku: 'SHO-RUN-001-GB-41' },
          { color: 'Grey/Blue', size: '42', sku: 'SHO-RUN-001-GB-42' },
        ],
      },
      // ── Accessories ──
      {
        name: 'Leather Belt Premium',
        description:
          'Genuine leather belt with brushed steel buckle. Width: 3.5cm.',
        sku: 'ACC-BLT-001',
        brand: 'StyleStore Original',
        categoryId: categories[5]._id,
        gender: 'men',
        season: 'all-season',
        price: 169000,
        images: [
          'https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'Black', size: 'M', sku: 'ACC-BLT-001-BK-M' },
          { color: 'Black', size: 'L', sku: 'ACC-BLT-001-BK-L' },
          { color: 'Brown', size: 'M', sku: 'ACC-BLT-001-BR-M' },
          { color: 'Brown', size: 'L', sku: 'ACC-BLT-001-BR-L' },
        ],
      },
      {
        name: 'Silk Scarf Floral',
        description:
          'Luxurious silk scarf with floral print. Size 90x90cm.',
        sku: 'ACC-SCF-001',
        brand: 'Bella Fashion',
        categoryId: categories[5]._id,
        gender: 'women',
        season: 'all-season',
        price: 219000,
        discountPrice: 179000,
        images: [
          'https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=800&auto=format&fit=crop&q=80',
          'https://images.unsplash.com/photo-1607344645866-009c320c5ab8?w=800&auto=format&fit=crop&q=80',
        ],
        variants: [
          { color: 'Red', size: 'One Size', sku: 'ACC-SCF-001-RD-OS' },
          { color: 'Blue', size: 'One Size', sku: 'ACC-SCF-001-BL-OS' },
          { color: 'Green', size: 'One Size', sku: 'ACC-SCF-001-GR-OS' },
        ],
      },
    ]);
    console.log(`✅ Created ${products.length} products`);

    // ═══════════════════════════════════════════════
    // 5. INVENTORY (each variant × each branch)
    // ═══════════════════════════════════════════════
    const inventoryItems = [];
    const inventoryLogs = [];

    for (const product of products) {
      for (const variant of product.variants) {
        for (const branch of branches) {
          const stock = Math.floor(Math.random() * 40) + 5; // 5–44 units
          inventoryItems.push({
            productId: product._id,
            branchId: branch._id,
            color: variant.color,
            size: variant.size,
            stock,
            reservedStock: 0,
            lowStockThreshold: 5,
          });
          inventoryLogs.push({
            productId: product._id,
            branchId: branch._id,
            color: variant.color,
            size: variant.size,
            previousStock: 0,
            change: stock,
            newStock: stock,
            reason: 'initial_stock',
            createdBy: users[0]._id,
          });
        }
      }
    }

    await Inventory.insertMany(inventoryItems);
    await InventoryLog.insertMany(inventoryLogs);
    console.log(`✅ Created ${inventoryItems.length} inventory records`);
    console.log(`✅ Created ${inventoryLogs.length} inventory log entries`);

    // ═══════════════════════════════════════════════
    // 6. DISCOUNTS
    // ═══════════════════════════════════════════════
    const now = new Date();
    const thirtyDaysLater = new Date(
      now.getTime() + 30 * 24 * 60 * 60 * 1000
    );
    const sixtyDaysLater = new Date(
      now.getTime() + 60 * 24 * 60 * 60 * 1000
    );

    const discounts = await Discount.create([
      {
        title: 'Winter Sale - 20% Off Jackets',
        type: 'percentage',
        value: 20,
        productIds: [products[6]._id, products[7]._id],
        startDate: now,
        endDate: thirtyDaysLater,
        isActive: true,
      },
      {
        title: "New Year Special - 50,000 UZS Off Sneakers",
        type: 'fixed',
        value: 50000,
        productIds: [products[8]._id],
        startDate: now,
        endDate: sixtyDaysLater,
        isActive: true,
      },
      {
        title: 'Flash Sale - 15% Off Dresses',
        type: 'percentage',
        value: 15,
        productIds: [products[4]._id, products[5]._id],
        startDate: now,
        endDate: thirtyDaysLater,
        isActive: true,
      },
    ]);
    console.log(`✅ Created ${discounts.length} discounts`);

    // ═══════════════════════════════════════════════
    // SUMMARY
    // ═══════════════════════════════════════════════
    console.log('\n════════════════════════════════════════');
    console.log('🎉 Database seeded successfully!');
    console.log('════════════════════════════════════════');
    console.log('\n📋 Test Accounts:');
    console.log('  Super Admin:        admin@stylestore.uz / Admin123!');
    console.log('  Branch Admin:       branch@stylestore.uz / Branch123!');
    console.log('  Warehouse Manager:  warehouse@stylestore.uz / Warehouse123!');
    console.log('  Customer:           customer@stylestore.uz / Customer123!');
    console.log('════════════════════════════════════════\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Seed error:', error);
    process.exit(1);
  }
};

seedDatabase();
