const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, '..', 'data', 'db.json');

// Ensure db directory exists
const dbDir = path.dirname(DB_FILE);
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

// Initial structure
const initialData = {
  bookings: [],
  messages: [],
  menu: []
};

// Reads data from db.json
function readData() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      writeData(initialData);
      return initialData;
    }
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database:", err);
    return initialData;
  }
}

// Writes data to db.json
function writeData(data) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error("Error writing database:", err);
    return false;
  }
}

module.exports = {
  // Bookings API
  getBookings: () => {
    return readData().bookings;
  },
  
  addBooking: (booking) => {
    const data = readData();
    const newBooking = {
      id: 'CLAP-' + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toISOString(),
      status: 'confirmed',
      ...booking
    };
    data.bookings.push(newBooking);
    writeData(data);
    return newBooking;
  },
  
  cancelBooking: (id) => {
    const data = readData();
    const index = data.bookings.findIndex(b => b.id === id);
    if (index !== -1) {
      data.bookings[index].status = 'cancelled';
      writeData(data);
      return data.bookings[index];
    }
    return null;
  },

  deleteBooking: (id) => {
    const data = readData();
    const filtered = data.bookings.filter(b => b.id !== id);
    if (filtered.length !== data.bookings.length) {
      data.bookings = filtered;
      writeData(data);
      return true;
    }
    return false;
  },

  // Contact Messages API
  getMessages: () => {
    return readData().messages;
  },
  
  addMessage: (message) => {
    const data = readData();
    const newMessage = {
      id: 'MSG-' + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toISOString(),
      read: false,
      ...message
    };
    data.messages.push(newMessage);
    writeData(data);
    return newMessage;
  },

  markMessageRead: (id) => {
    const data = readData();
    const index = data.messages.findIndex(m => m.id === id);
    if (index !== -1) {
      data.messages[index].read = true;
      writeData(data);
      return data.messages[index];
    }
    return null;
  },

  // Menu API
  getMenuItems: () => {
    return readData().menu;
  },
  
  setMenuItems: (menuItems) => {
    const data = readData();
    data.menu = menuItems;
    writeData(data);
    return data.menu;
  },
  
  updateMenuItemStatus: (id, inStock) => {
    const data = readData();
    const index = data.menu.findIndex(item => item.id === id);
    if (index !== -1) {
      data.menu[index].inStock = inStock;
      writeData(data);
      return data.menu[index];
    }
    return null;
  }
};
