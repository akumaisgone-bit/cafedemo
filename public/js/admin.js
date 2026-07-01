// Manager Portal Controller - Clap Cafe

document.addEventListener("DOMContentLoaded", () => {
  // Tabs selectors
  const tabBtnBookings = document.getElementById("tab-btn-bookings");
  const tabBtnInbox = document.getElementById("tab-btn-inbox");
  const tabBtnMenu = document.getElementById("tab-btn-menu");
  
  const tabContentBookings = document.getElementById("tab-content-bookings");
  const tabContentInbox = document.getElementById("tab-content-inbox");
  const tabContentMenu = document.getElementById("tab-content-menu");
  
  // Data holders
  let bookings = [];
  let messages = [];
  let menu = [];
  
  // Search state
  const searchInput = document.getElementById("booking-search");
  
  // Tab Switch Handler
  const tabButtons = [tabBtnBookings, tabBtnInbox, tabBtnMenu];
  const tabPanels = [tabContentBookings, tabContentInbox, tabContentMenu];
  
  function switchTab(targetIndex) {
    tabButtons.forEach((btn, i) => {
      if (i === targetIndex) {
        btn.className = "admin-tab-btn border-b-2 border-primary text-primary font-bold pb-3 px-1 transition-all";
        tabPanels[i].classList.remove("hidden");
      } else {
        btn.className = "admin-tab-btn border-b-2 border-transparent text-on-surface-variant pb-3 px-1 transition-all hover:text-primary";
        tabPanels[i].classList.add("hidden");
      }
    });
  }
  
  tabBtnBookings.addEventListener("click", () => switchTab(0));
  tabBtnInbox.addEventListener("click", () => switchTab(1));
  tabBtnMenu.addEventListener("click", () => switchTab(2));
  
  // Fetch All Admin Data
  async function loadData() {
    try {
      const [bookingsRes, messagesRes, menuRes] = await Promise.all([
        fetch("/api/bookings"),
        fetch("/api/contact"),
        fetch("/api/menu")
      ]);
      
      bookings = await bookingsRes.json();
      messages = await messagesRes.json();
      menu = await menuRes.json();
      
      updateMetrics();
      renderBookings();
      renderInbox();
      renderMenuControls();
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    }
  }
  
  // Update Overview Metrics Card values
  function updateMetrics() {
    // 1. Total bookings count
    document.getElementById("stat-bookings-count").textContent = bookings.length;
    
    // 2. Expected Guests count (sum up parsed integers)
    let totalGuests = 0;
    bookings.forEach(b => {
      if (b.status !== 'cancelled') {
        const num = parseInt(b.guests, 10);
        if (!isNaN(num)) totalGuests += num;
      }
    });
    document.getElementById("stat-guests-count").textContent = totalGuests;
    
    // 3. Unread Messages count
    const unreadCount = messages.filter(m => !m.read).length;
    document.getElementById("stat-messages-count").textContent = unreadCount;
    
    // 4. In Stock Menu items
    const inStockCount = menu.filter(item => item.inStock).length;
    document.getElementById("stat-menu-count").textContent = inStockCount;
  }
  
  // Render Booking Table
  function renderBookings(filterText = "") {
    const tbody = document.getElementById("bookings-table-body");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    
    const filtered = bookings.filter(b => {
      const searchStr = `${b.id} ${b.name} ${b.phone} ${b.email} ${b.date}`.toLowerCase();
      return searchStr.includes(filterText.toLowerCase());
    });
    
    if (filtered.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="6" class="p-8 text-center text-on-surface-variant">No reservations found.</td>
        </tr>
      `;
      return;
    }
    
    filtered.forEach(b => {
      const tr = document.createElement("tr");
      tr.className = "hover:bg-surface-container-low/40 transition-colors";
      
      // Formatting time display
      const [hourStr, minStr] = b.time.split(':');
      const hour = parseInt(hourStr, 10);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      const timeStr = `${hour12.toString().padStart(2, '0')}:${minStr} ${ampm}`;
      
      const dateObj = new Date(b.date + 'T00:00:00');
      const dateStr = dateObj.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
      
      // Status badge style
      const statusBadge = b.status === 'cancelled'
        ? `<span class="bg-error-container text-on-error-container text-xs font-semibold px-2.5 py-1 rounded-full sketch-border border-error/20 uppercase tracking-wider">Cancelled</span>`
        : `<span class="bg-tertiary-fixed text-on-tertiary-fixed text-xs font-semibold px-2.5 py-1 rounded-full sketch-border border-tertiary/20 uppercase tracking-wider">Confirmed</span>`;
        
      // Cancel Action button hook
      const actionButton = b.status !== 'cancelled'
        ? `<button data-id="${b.id}" class="btn-cancel-booking text-xs bg-surface-container-high border border-outline-variant/60 text-primary px-3 py-1.5 rounded-full hover:bg-error-container hover:text-on-error-container hover:border-error/20 transition-all font-semibold uppercase tracking-wider">Cancel</button>`
        : `<span class="text-xs text-on-surface-variant font-medium">No actions</span>`;
        
      tr.innerHTML = `
        <td class="p-4 pl-6 font-bold text-tertiary">${b.id}</td>
        <td class="p-4">
          <div class="font-bold text-primary">${b.name}</div>
          <div class="text-xs text-on-surface-variant mt-0.5">${b.email} | ${b.phone}</div>
        </td>
        <td class="p-4">
          <div class="font-semibold text-primary">${dateStr}</div>
          <div class="text-xs text-on-surface-variant mt-0.5">${timeStr} | ${b.guests} | ${b.seating}</div>
        </td>
        <td class="p-4 max-w-[200px] truncate text-xs text-on-surface-variant italic" title="${b.requests || ''}">
          ${b.requests || '<span class="text-gray-300">None</span>'}
        </td>
        <td class="p-4">${statusBadge}</td>
        <td class="p-4 pr-6 text-center flex justify-center items-center gap-2 pt-5">
          ${actionButton}
          <button data-id="${b.id}" class="btn-delete-booking text-xs bg-error text-on-error px-3 py-1.5 rounded-full hover:bg-red-700 transition-all font-semibold uppercase tracking-wider">Delete</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
    
    // Add event listeners to Cancel buttons
    document.querySelectorAll(".btn-cancel-booking").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        if (confirm(`Are you sure you want to cancel booking ${id}?`)) {
          await cancelBooking(id);
        }
      });
    });
    
    // Add event listeners to Delete buttons
    document.querySelectorAll(".btn-delete-booking").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        if (confirm(`Are you sure you want to PERMANENTLY delete booking ${id}?`)) {
          await deleteBooking(id);
        }
      });
    });
  }
  
  // Cancel reservation fetch API
  async function cancelBooking(id) {
    try {
      const response = await fetch(`/api/bookings/${id}/cancel`, {
        method: "POST"
      });
      if (response.ok) {
        await loadData();
      }
    } catch (err) {
      console.error("Error cancelling booking:", err);
    }
  }
  
  // Delete reservation fetch API
  async function deleteBooking(id) {
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: "DELETE"
      });
      if (response.ok) {
        await loadData();
      }
    } catch (err) {
      console.error("Error deleting booking:", err);
    }
  }
  
  // Render Inbox messages
  function renderInbox() {
    const container = document.getElementById("inbox-messages-container");
    if (!container) return;
    
    container.innerHTML = "";
    
    if (messages.length === 0) {
      container.innerHTML = `
        <div class="p-8 text-center text-on-surface-variant font-medium">Your inbox is empty. No messages yet!</div>
      `;
      return;
    }
    
    messages.forEach(msg => {
      const item = document.createElement("div");
      
      // Formatting date
      const dateObj = new Date(msg.createdAt);
      const dateStr = dateObj.toLocaleString();
      
      const unreadBadge = !msg.read
        ? `<span class="bg-tertiary-fixed text-on-tertiary-fixed text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider sketch-border border-tertiary/20">New</span>`
        : "";
        
      const readBtn = !msg.read
        ? `<button data-id="${msg.id}" class="btn-read-msg text-xs font-semibold bg-primary text-on-primary px-3 py-1 rounded-full hover:bg-tertiary transition-colors uppercase tracking-wider">Mark Read</button>`
        : "";
        
      item.className = `p-6 flex flex-col md:flex-row justify-between items-start gap-4 transition-colors ${!msg.read ? 'bg-tertiary-fixed/10' : ''}`;
      item.innerHTML = `
        <div class="space-y-2 flex-grow">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="font-bold text-primary text-base">${msg.subject}</span>
            ${unreadBadge}
            <span class="text-xs text-on-surface-variant font-medium">| Received: ${dateStr}</span>
          </div>
          <div class="text-xs text-on-surface-variant">From: <strong class="text-primary font-semibold">${msg.name}</strong> (${msg.email})</div>
          <p class="text-sm text-primary leading-relaxed mt-2 p-3 bg-surface-container-low rounded-xl font-medium border border-outline-variant/30">${msg.message}</p>
        </div>
        <div class="flex-shrink-0 self-end md:self-center">
          ${readBtn}
        </div>
      `;
      container.appendChild(item);
    });
    
    // Add mark read listeners
    document.querySelectorAll(".btn-read-msg").forEach(btn => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-id");
        await readMessage(id);
      });
    });
  }
  
  // Read message fetch API
  async function readMessage(id) {
    try {
      const response = await fetch(`/api/contact/${id}/read`, {
        method: "POST"
      });
      if (response.ok) {
        await loadData();
      }
    } catch (err) {
      console.error("Error marking message as read:", err);
    }
  }
  
  // Render Menu controls
  function renderMenuControls() {
    const grid = document.getElementById("menu-controller-grid");
    if (!grid) return;
    
    grid.innerHTML = "";
    
    if (menu.length === 0) {
      grid.innerHTML = `
        <div class="col-span-full text-center py-8 text-on-surface-variant font-medium">No menu items loaded. Seeding issues?</div>
      `;
      return;
    }
    
    menu.forEach(item => {
      const card = document.createElement("div");
      card.className = `p-4 border border-outline-variant/40 rounded-xl shadow-bloom-sm flex items-center justify-between gap-4 transition-all ${!item.inStock ? 'opacity-60 bg-surface-container-low/40 grayscale' : 'bg-surface-container-lowest'}`;
      
      card.innerHTML = `
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 bg-cover bg-center rounded-lg flex-shrink-0" style="background-image: url('${item.imageUrl}')"></div>
          <div>
            <h4 class="font-bold text-primary text-sm">${item.name}</h4>
            <div class="text-xs text-on-surface-variant mt-0.5 capitalize">${item.category} | ₹${item.price}</div>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs font-semibold ${item.inStock ? 'text-green-700' : 'text-error'} uppercase tracking-wider">${item.inStock ? 'In Stock' : 'Out of Stock'}</span>
          <label class="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" data-id="${item.id}" class="menu-stock-toggle sr-only peer" ${item.inStock ? 'checked' : ''}>
            <div class="w-11 h-6 bg-surface-container-high peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
          </label>
        </div>
      `;
      grid.appendChild(card);
    });
    
    // Add stock toggles listeners
    document.querySelectorAll(".menu-stock-toggle").forEach(toggle => {
      toggle.addEventListener("change", async (e) => {
        const id = toggle.getAttribute("data-id");
        const inStock = e.target.checked;
        await toggleMenuItemStock(id, inStock);
      });
    });
  }
  
  // Toggle stock fetch API
  async function toggleMenuItemStock(id, inStock) {
    try {
      const response = await fetch(`/api/menu/${id}/toggle`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ inStock })
      });
      if (response.ok) {
        await loadData();
      }
    } catch (err) {
      console.error("Error toggling menu item stock:", err);
    }
  }
  
  // Setup Search Input event
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      renderBookings(e.target.value);
    });
  }
  
  // Initial loading
  loadData();
  
  // Auto refresh every 30 seconds for live updates
  setInterval(loadData, 30000);
});
