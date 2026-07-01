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
app.get('/api/menu', (req, res) => {
  const items = db.getMenuItems();
  res.json(items);
});

// Toggle menu item availability (Admin action)
app.post('/api/menu/:id/toggle', (req, res) => {
  const { id } = req.params;
  const { inStock } = req.body;
  
  if (typeof inStock !== 'boolean') {
    return res.status(400).json({ error: "Missing 'inStock' boolean in request body" });
  }
  
  const updated = db.updateMenuItemStatus(id, inStock);
  if (updated) {
    res.json({ success: true, item: updated });
  } else {
    res.status(404).json({ error: "Menu item not found" });
  }
});

// 2. Bookings API
app.get('/api/bookings', (req, res) => {
  const list = db.getBookings();
  // Sort by date and time descending or ascending
  const sorted = list.sort((a, b) => new Date(a.date + 'T' + a.time) - new Date(b.date + 'T' + b.time));
  res.json(sorted);
});

app.post('/api/bookings', (req, res) => {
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
  
  const created = db.addBooking(bookingData);
  res.status(201).json({ success: true, booking: created });
});

app.delete('/api/bookings/:id', (req, res) => {
  const { id } = req.params;
  const success = db.deleteBooking(id);
  if (success) {
    res.json({ success: true, message: `Booking ${id} deleted successfully` });
  } else {
    res.status(404).json({ error: "Booking not found" });
  }
});

// Cancel reservation API (updates status to 'cancelled')
app.post('/api/bookings/:id/cancel', (req, res) => {
  const { id } = req.params;
  const updated = db.cancelBooking(id);
  if (updated) {
    res.json({ success: true, booking: updated });
  } else {
    res.status(404).json({ error: "Booking not found" });
  }
});

// 3. Contact Messages API
app.get('/api/contact', (req, res) => {
  const list = db.getMessages();
  res.json(list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
});

app.post('/api/contact', (req, res) => {
  const { name, email, subject, message } = req.body;
  
  if (!name || !email || !subject || !message) {
    return res.status(400).json({ error: "Please fill out all fields: name, email, subject, message" });
  }
  
  const created = db.addMessage({ name, email, subject, message });
  res.status(201).json({ success: true, message: created });
});

app.post('/api/contact/:id/read', (req, res) => {
  const { id } = req.params;
  const updated = db.markMessageRead(id);
  if (updated) {
    res.json({ success: true, message: updated });
  } else {
    res.status(404).json({ error: "Message not found" });
  }
});

module.exports = app;
