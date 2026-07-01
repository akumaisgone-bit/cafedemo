const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const db = require('./db');

const app = express();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static frontend assets from 'public' folder
app.use(express.static(path.join(__dirname, '..', 'public')));

// --- API ROUTES ---

// 1. Menu API
app.get('/api/menu', async (req, res) => {
  try {
    const items = await db.getMenuItems();
    res.json(items);
  } catch (err) {
    console.error("API Error (/api/menu):", err);
    res.status(500).json({ error: "Failed to fetch menu items" });
  }
});

// Toggle menu item availability (Admin action)
app.post('/api/menu/:id/toggle', async (req, res) => {
  const { id } = req.params;
  const { inStock } = req.body;
  
  if (typeof inStock !== 'boolean') {
    return res.status(400).json({ error: "Missing 'inStock' boolean in request body" });
  }
  
  try {
    const updated = await db.updateMenuItemStatus(id, inStock);
    if (updated) {
      res.json({ success: true, item: updated });
    } else {
      res.status(404).json({ error: "Menu item not found" });
    }
  } catch (err) {
    console.error("API Error (/api/menu/:id/toggle):", err);
    res.status(500).json({ error: "Failed to update menu item" });
  }
});

// 2. Bookings API
app.get('/api/bookings', async (req, res) => {
  try {
    const list = await db.getBookings();
    // Sort by date and time ascending
    const sorted = list.sort((a, b) => new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time));
    res.json(sorted);
  } catch (err) {
    console.error("API Error (/api/bookings):", err);
    res.status(500).json({ error: "Failed to fetch bookings" });
  }
});

app.post('/api/bookings', async (req, res) => {
  const { name, phone, email, guests, date, time, seating, occasion, requests } = req.body;
  
  // Basic validation
  if (!name || !phone || !email || !guests || !date || !time) {
    return res.status(400).json({ error: "Please fill out all required fields: name, phone, email, guests, date, time" });
  }
  
  const bookingData = {
    name,
    phone,
    email,
    guests,
    date,
    time,
    seating: seating || 'Indoor',
    occasion: occasion || 'None',
    requests: requests || ''
  };
  
  try {
    const created = await db.addBooking(bookingData);
    res.status(201).json({ success: true, booking: created });
  } catch (err) {
    console.error("API Error (POST /api/bookings):", err);
    res.status(500).json({ error: "Failed to create reservation" });
  }
});

app.delete('/api/bookings/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const success = await db.deleteBooking(id);
    if (success) {
      res.json({ success: true, message: `Booking ${id} deleted successfully` });
    } else {
      res.status(404).json({ error: "Booking not found" });
    }
  } catch (err) {
    console.error("API Error (DELETE /api/bookings/:id):", err);
    res.status(500).json({ error: "Failed to delete booking" });
  }
});

// Cancel reservation API (updates status to 'cancelled')
app.post('/api/bookings/:id/cancel', async (req, res) => {
  const { id } = req.params;
  try {
    const updated = await db.cancelBooking(id);
    if (updated) {
      res.json({ success: true, booking: updated });
    } else {
      res.status(404).json({ error: "Booking not found" });
    }
  } catch (err) {
    console.error("API Error (POST /api/bookings/:id/cancel):", err);
    res.status(500).json({ error: "Failed to cancel booking" });
  }
});

// 3. Contact Messages API
app.get('/api/contact', async (req, res) => {
  try {
    const list = await db.getMessages();
    res.json(list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
  } catch (err) {
    console.error("API Error (/api/contact):", err);
    res.status(500).json({ error: "Failed to fetch contact messages" });
  }
});

app.post('/api/contact', async (req, res) => {
  const { name, email, subject, message } = req.body;
  
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: "Please fill out all fields: name, email, subject, message" });
  }
  
  try {
    const created = await db.addMessage({ name, email, subject, message });
    res.status(201).json({ success: true, message: created });
  } catch (err) {
    console.error("API Error (POST /api/contact):", err);
    res.status(500).json({ error: "Failed to save message" });
  }
});

app.post('/api/contact/:id/read', async (req, res) => {
  const { id } = req.params;
  try {
    const updated = await db.markMessageRead(id);
    if (updated) {
      res.json({ success: true, message: updated });
    } else {
      res.status(404).json({ error: "Message not found" });
    }
  } catch (err) {
    console.error("API Error (POST /api/contact/:id/read):", err);
    res.status(500).json({ error: "Failed to update message status" });
  }
});

module.exports = app;
