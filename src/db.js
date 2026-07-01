const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = process.env.DATABASE_URL;
let pool = null;

if (connectionString) {
  console.log("Database manager initialized with PostgreSQL.");
  pool = new Pool({
    connectionString,
    ssl: {
      rejectUnauthorized: false
    }
  });
} else {
  console.log("Database manager initialized with local JSON fallback (DATABASE_URL not set).");
}

// --- LOCAL JSON FALLBACK CODE ---
const DB_FILE = path.join(__dirname, '..', 'data', 'db.json');
const initialData = { bookings: [], messages: [], menu: [] };

function readJsonData() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      writeJsonData(initialData);
      return initialData;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("JSON Read Error:", err);
    return initialData;
  }
}

function writeJsonData(data) {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error("JSON Write Error:", err);
    return false;
  }
}

// --- COLUMN CASE MAPPERS FOR SQL ---
function mapMenuItem(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    category: row.category,
    imageUrl: row.image_url,
    tags: row.tags ? row.tags.split(',') : [],
    inStock: row.in_stock
  };
}

function mapBooking(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email,
    guests: row.guests,
    date: row.date,
    time: row.time,
    seating: row.seating,
    occasion: row.occasion,
    requests: row.requests,
    status: row.status,
    createdAt: row.created_at
  };
}

function mapMessage(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    subject: row.subject,
    message: row.message,
    read: row.read,
    createdAt: row.created_at
  };
}

// --- DATABASE API ---
module.exports = {
  // Bookings
  getBookings: async () => {
    if (pool) {
      const res = await pool.query("SELECT * FROM bookings");
      return res.rows.map(mapBooking);
    } else {
      return readJsonData().bookings;
    }
  },
  
  addBooking: async (booking) => {
    const bookingId = 'CLAP-' + Math.floor(1000 + Math.random() * 9000);
    const createdAt = new Date().toISOString();
    
    if (pool) {
      const res = await pool.query(`
        INSERT INTO bookings (id, name, phone, email, guests, date, time, seating, occasion, requests, status)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
      `, [
        bookingId,
        booking.name,
        booking.phone,
        booking.email,
        booking.guests,
        booking.date,
        booking.time,
        booking.seating || 'Indoor',
        booking.occasion || 'None',
        booking.requests || '',
        'confirmed'
      ]);
      return mapBooking(res.rows[0]);
    } else {
      const data = readJsonData();
      const newBooking = {
        id: bookingId,
        createdAt,
        status: 'confirmed',
        ...booking
      };
      data.bookings.push(newBooking);
      writeJsonData(data);
      return newBooking;
    }
  },
  
  cancelBooking: async (id) => {
    if (pool) {
      const res = await pool.query(`
        UPDATE bookings SET status = 'cancelled' WHERE id = $1 RETURNING *
      `, [id]);
      return mapBooking(res.rows[0]);
    } else {
      const data = readJsonData();
      const index = data.bookings.findIndex(b => b.id === id);
      if (index !== -1) {
        data.bookings[index].status = 'cancelled';
        writeJsonData(data);
        return data.bookings[index];
      }
      return null;
    }
  },

  deleteBooking: async (id) => {
    if (pool) {
      const res = await pool.query("DELETE FROM bookings WHERE id = $1 RETURNING id", [id]);
      return res.rowCount > 0;
    } else {
      const data = readJsonData();
      const filtered = data.bookings.filter(b => b.id !== id);
      if (filtered.length !== data.bookings.length) {
        data.bookings = filtered;
        writeJsonData(data);
        return true;
      }
      return false;
    }
  },

  // Contact Messages
  getMessages: async () => {
    if (pool) {
      const res = await pool.query("SELECT * FROM messages");
      return res.rows.map(mapMessage);
    } else {
      return readJsonData().messages;
    }
  },
  
  addMessage: async (message) => {
    const msgId = 'MSG-' + Math.floor(1000 + Math.random() * 9000);
    const createdAt = new Date().toISOString();
    
    if (pool) {
      const res = await pool.query(`
        INSERT INTO messages (id, name, email, subject, message, read)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `, [msgId, message.name, message.email, message.subject, message.message, false]);
      return mapMessage(res.rows[0]);
    } else {
      const data = readJsonData();
      const newMessage = {
        id: msgId,
        createdAt,
        read: false,
        ...message
      };
      data.messages.push(newMessage);
      writeJsonData(data);
      return newMessage;
    }
  },

  markMessageRead: async (id) => {
    if (pool) {
      const res = await pool.query(`
        UPDATE messages SET read = true WHERE id = $1 RETURNING *
      `, [id]);
      return mapMessage(res.rows[0]);
    } else {
      const data = readJsonData();
      const index = data.messages.findIndex(m => m.id === id);
      if (index !== -1) {
        data.messages[index].read = true;
        writeJsonData(data);
        return data.messages[index];
      }
      return null;
    }
  },

  // Menu Items
  getMenuItems: async () => {
    if (pool) {
      const res = await pool.query("SELECT * FROM menu");
      return res.rows.map(mapMenuItem);
    } else {
      // Map tags split if read from local json to keep output types consistent
      const items = readJsonData().menu;
      return items.map(item => ({
        ...item,
        tags: Array.isArray(item.tags) ? item.tags : (item.tags ? item.tags.split(',') : [])
      }));
    }
  },
  
  setMenuItems: async (menuItems) => {
    // Only used locally by seed script or fallback
    if (pool) {
      // Clear and re-insert
      await pool.query("DELETE FROM menu");
      for (const item of menuItems) {
        const tagsStr = Array.isArray(item.tags) ? item.tags.join(',') : (item.tags || '');
        await pool.query(`
          INSERT INTO menu (id, name, description, price, category, image_url, tags, in_stock)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        `, [item.id, item.name, item.description, item.price, item.category, item.imageUrl, tagsStr, item.inStock]);
      }
      const res = await pool.query("SELECT * FROM menu");
      return res.rows.map(mapMenuItem);
    } else {
      const data = readJsonData();
      data.menu = menuItems;
      writeJsonData(data);
      return data.menu;
    }
  },
  
  updateMenuItemStatus: async (id, inStock) => {
    if (pool) {
      const res = await pool.query(`
        UPDATE menu SET in_stock = $2 WHERE id = $1 RETURNING *
      `, [id, inStock]);
      return mapMenuItem(res.rows[0]);
    } else {
      const data = readJsonData();
      const index = data.menu.findIndex(item => item.id === id);
      if (index !== -1) {
        data.menu[index].inStock = inStock;
        writeJsonData(data);
        return data.menu[index];
      }
      return null;
    }
  }
};
