const { Client } = require('pg');

const initialMenu = [
  {
    id: "item_latte",
    name: "Artisanal Caffè Latte",
    description: "Espresso with steamed milk and a thin layer of foam, served with beautiful fern latte art.",
    price: 249,
    category: "coffee",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuByexL7QU6kefkBvouezKT3kgtsHboejeiSjhJ_hG-wxt7f4WDWwumomR8kWJ29GKsOJFroxXHCZN98xOTRo4-w6_wFghu6f3MgELJag16LS52Shwpx2lbHL4PzNcH0f4WCQiESljn4wRPF00bS3F0TjfkmK6dJvhl0E0XiZKW3EfRLF1CqLKHzS_fwVOjyuiUqBBf17sHXPEwokTJtX3XucPAu_tUiimYJkSbhIg9YgcexVb9HdFswQ8Akg1ggGEtsqLYryGozYSs",
    tags: "Best Seller,Artisanal",
    inStock: true
  },
  {
    id: "item_matcha",
    name: "Iced Matcha Latte",
    description: "Ceremonial grade Uji matcha layered with organic oat milk and a touch of wild honey.",
    price: 389,
    category: "coffee",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuAb4pxtD47xJJKnJcWAzuYbxEB9kpaNZqAyp261xoUe9ITNdaVvgrDy4JVPG9eF_hw-ywpPlfLe-mv7tzNU_AP9vOX6SV6uDhv02DUf9HRh43BR7evw22cAr82L-KHs0gXp1S-TQE4YcPtiQ6wblUbjFYHAOhhHznTEqoB-jEFktmLJFD1xyi3TOipukJ31m5ulMsaEhywwHprzoICRocl75w7W7IJtYUQGQ6alv4_7bGU-URQJsznoemwEKWhpKEAxXiO81WKyhCo",
    tags: "Organic,Healthy",
    inStock: true
  },
  {
    id: "item_coldbrew",
    name: "Nitro Cold Brew",
    description: "Slow-steeped for 20 hours and infused with nitrogen for an ultra-smooth, creamy texture.",
    price: 299,
    category: "coffee",
    imageUrl: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&q=80&w=400",
    tags: "Refreshing",
    inStock: true
  },
  {
    id: "item_croissant",
    name: "Butter Croissant",
    description: "Flaky, golden-brown French pastry made with authentic Normandy butter, baked fresh daily.",
    price: 189,
    category: "bakery",
    imageUrl: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&q=80&w=400",
    tags: "Freshly Baked",
    inStock: true
  },
  {
    id: "item_sourdough",
    name: "Artisanal Sourdough Loaf",
    description: "Country sourdough loaf with a crispy caramelized crust and a soft, wild-fermented crumb.",
    price: 279,
    category: "bakery",
    imageUrl: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&q=80&w=400",
    tags: "Vegan,Organic",
    inStock: true
  },
  {
    id: "item_avocado",
    name: "Avocado Smash Sourdough",
    description: "Crushed avocado, marinated cherry tomatoes, feta crumbles, and a poached egg on sourdough bread.",
    price: 499,
    category: "breakfast",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuCS87allUpM307jY5zUqj2cdbTdgT5FskoiZBGF3JHFFDfpPGVEhOveJ3lWkaPAnGYU6jCmJOrC8E3hunOEVjx8uEP2ZNsJyLYeYNyP0xgnOqkZCL7pKvfBxqCcNH_zpapLGYMkGbDgxklHZ-PBP8ELuZ5w_zpWS9X-Gw42cQtGESSw4u48YJULgXlypyf4vJzf7fZiqJ18ZaCaWwZmE9hqLROxYKjgj3IK20eTFkBdnol86bbNqHF3whhy44myUPBJ1Dlk-yOySPs",
    tags: "Chef's Special,Healthy",
    inStock: true
  },
  {
    id: "item_pancakes",
    name: "Berry Flapjack Stack",
    description: "Fluffy buttermilk flapjacks stacked high, topped with fresh forest berries and warm maple syrup.",
    price: 269,
    category: "breakfast",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBpp6n8LdMd_lIsspRijCzj3BtPr2jP8Awi2AXS6W7tR6qFnXQbrAZZ0aGD8uC6Flp5gX25CyYvQq80y50C05m8N7THnamQGy_XQ0MRMhpmdZAc7LlVnJpZTydROHJ0HS8-nqtUb60vXs4hSJi-oqfQ1bTAGPS16_PEqUwiy5nPh-4Pk3-B1DP9veU0RJZbSfgp08pX4nweOQqJoMVtrRZTcqCnLaV5MBTsSuozKAjiGrmnaJRuvZATqd3rL5p7RhjCpFQy9THI4dc",
    tags: "Sweet,Classic",
    inStock: true
  },
  {
    id: "item_risotto",
    name: "Truffle Mushroom Risotto",
    description: "Creamy Arborio rice slow-cooked with wild forest mushrooms, Parmigiano-Reggiano, and rich truffle oil.",
    price: 360,
    category: "mains",
    imageUrl: "https://lh3.googleusercontent.com/aida-public/AB6AXuBGZ1hnUd3PAMiHUxoYT65qJqpavS7L-flgG8jHkkzmyRur89h7oH9iDcpi1fbvVkIRs7CKUbx4IT_O80hVPjvf4yGa50KMNxw0OhwJe7Rm4rOZyWVT2NkQlhANBZR_j7cpGSfnK_ul-Lnc12nPJaeoyjonzL_8LAL7JH7lQk9Ko0k5Q-iXqsN_ALdHxEIb4MuE-NJM1DtkWLnvqkX9yLzfeVeHJtg35dd25XDYzamC4pyChnmL4l9T4C-8UY7oVlqq0f_Bak8H4zE",
    tags: "Best Seller,Vegetarian",
    inStock: true
  },
  {
    id: "item_burger",
    name: "Clap Signature Burger",
    description: "Aged Angus beef patty with cheddar cheese, caramelized onions, house truffle mayo in a brioche bun.",
    price: 529,
    category: "mains",
    imageUrl: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&q=80&w=400",
    tags: "Signature",
    inStock: true
  },
  {
    id: "item_tiramisu",
    name: "Classic Espresso Tiramisu",
    description: "Ladyfingers soaked in our signature espresso roast, layered with whipped mascarpone and dark cocoa.",
    price: 320,
    category: "desserts",
    imageUrl: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=400",
    tags: "Indulgent",
    inStock: true
  }
];

async function migrate() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.warn("=================================================");
    console.warn("  WARNING: DATABASE_URL environment variable is missing.");
    console.warn("  Skipping migrations. This is normal during builds.");
    console.warn("=================================================");
    return;
  }

  console.log("Connecting to PostgreSQL database to run migrations...");
  const client = new Client({
    connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });

  try {
    await client.connect();
    
    // 1. Create Bookings Table
    console.log("Verifying 'bookings' table...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS bookings (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        email VARCHAR(100) NOT NULL,
        guests VARCHAR(50) NOT NULL,
        date VARCHAR(50) NOT NULL,
        time VARCHAR(50) NOT NULL,
        seating VARCHAR(50) NOT NULL,
        occasion VARCHAR(50) NOT NULL,
        requests TEXT,
        status VARCHAR(50) DEFAULT 'confirmed',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Create Messages Table
    console.log("Verifying 'messages' table...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) NOT NULL,
        subject VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 3. Create Menu Table
    console.log("Verifying 'menu' table...");
    await client.query(`
      CREATE TABLE IF NOT EXISTS menu (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT NOT NULL,
        price INTEGER NOT NULL,
        category VARCHAR(50) NOT NULL,
        image_url TEXT NOT NULL,
        tags VARCHAR(255),
        in_stock BOOLEAN DEFAULT TRUE
      )
    `);

    // 4. Seed Menu if empty
    const menuCheck = await client.query("SELECT COUNT(*) FROM menu");
    const count = parseInt(menuCheck.rows[0].count, 10);
    
    if (count === 0) {
      console.log("Menu table is empty. Seeding initial items...");
      for (const item of initialMenu) {
        await client.query(`
          INSERT INTO menu (id, name, description, price, category, image_url, tags, in_stock)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `, [item.id, item.name, item.description, item.price, item.category, item.imageUrl, item.tags, item.inStock]);
      }
      console.log(`Seeding complete. Inserted ${initialMenu.length} items.`);
    } else {
      console.log(`Menu table already contains ${count} items. Skipping seeding.`);
    }

    console.log("All migrations successfully ran!");
  } catch (err) {
    console.error("Migration error:", err);
    process.exit(1);
  } finally {
    await client.end();
  }
}

migrate();
