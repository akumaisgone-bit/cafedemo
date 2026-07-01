// Dynamic Menu Loader - Clap Cafe

document.addEventListener("DOMContentLoaded", () => {
  const menuGrid = document.getElementById("menu-grid");
  const tabButtons = document.querySelectorAll(".menu-tab-btn");
  
  let menuItems = [];

  // Fetch menu data from API
  async function fetchMenu() {
    try {
      const response = await fetch("/api/menu");
      if (!response.ok) throw new Error("Failed to fetch menu items");
      
      menuItems = await response.json();
      renderMenu("all");
    } catch (err) {
      console.error(err);
      if (menuGrid) {
        menuGrid.innerHTML = `
          <div class="col-span-full text-center py-12">
            <span class="material-symbols-outlined text-4xl text-error mb-2">error</span>
            <p class="text-on-surface-variant font-medium">Unable to load the menu. Please try again later.</p>
          </div>
        `;
      }
    }
  }

  // Render cards based on selected filter
  function renderMenu(category) {
    if (!menuGrid) return;
    
    // Clear grid
    menuGrid.innerHTML = "";
    
    // Filter items
    const filteredItems = category === "all" 
      ? menuItems 
      : menuItems.filter(item => item.category === category);
      
    if (filteredItems.length === 0) {
      menuGrid.innerHTML = `
        <div class="col-span-full text-center py-12">
          <p class="text-on-surface-variant">No items found in this category.</p>
        </div>
      `;
      return;
    }
    
    // Create card elements
    filteredItems.forEach((item, index) => {
      const card = document.createElement("div");
      
      // Alternate sketch classes for aesthetic variation
      const borderClass = index % 2 === 0 ? "rounded-sketch" : "rounded-sketch-2";
      const imageBorderClass = index % 2 === 0 ? "rounded-sketch-2" : "rounded-sketch";
      
      card.className = `bg-surface-container-lowest p-4 shadow-bloom sketch-border flex flex-col justify-between gap-4 group fade-in-up visible ${borderClass}`;
      
      // Stock overlay HTML
      const stockOverlay = !item.inStock 
        ? `<div class="absolute inset-0 bg-primary/45 backdrop-blur-[1px] flex items-center justify-center z-10">
             <span class="bg-background text-primary font-bold text-xs uppercase tracking-widest px-4 py-2 rounded-full sketch-border border-primary">Sold Out</span>
           </div>`
        : "";
        
      // Tag badges
      const tagsHTML = (item.tags || []).map(tag => `
        <span class="text-[10px] bg-tertiary-fixed text-on-tertiary-fixed font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
          ${tag}
        </span>
      `).join("");

      // Price formatted in Indian Rupees
      const priceText = `₹${item.price}`;
      
      card.innerHTML = `
        <div class="space-y-4">
          <div class="w-full aspect-square overflow-hidden bg-surface-container relative ${imageBorderClass}">
            ${stockOverlay}
            <div class="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-700 ${!item.inStock ? 'opacity-65 grayscale' : ''}" 
                 style="background-image: url('${item.imageUrl || '/img/placeholder.jpg'}')">
            </div>
            <div class="absolute top-3 right-3 bg-surface-container-lowest/90 backdrop-blur-sm px-3 py-1 rounded-full font-bold text-sm text-primary sketch-border z-10">
              ${priceText}
            </div>
          </div>
          <div class="px-2">
            <div class="flex flex-wrap gap-1 mb-2">
              ${tagsHTML}
            </div>
            <h4 class="font-headline-lg text-lg text-primary mb-1">${item.name}</h4>
            <p class="font-body-md text-xs text-on-surface-variant leading-relaxed line-clamp-3">${item.description}</p>
          </div>
        </div>
      `;
      
      menuGrid.appendChild(card);
    });
  }

  // Setup tab filter listeners
  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      // Reset active state for all buttons
      tabButtons.forEach(b => {
        b.className = "menu-tab-btn px-6 py-3 rounded-full font-display-lg uppercase text-sm tracking-wider bg-surface-container-low text-on-surface-variant border border-outline-variant/30 hover:border-primary/50 transition-all duration-300";
      });
      
      // Set active state for clicked button
      btn.className = "menu-tab-btn px-6 py-3 rounded-full font-display-lg uppercase text-sm tracking-wider bg-primary text-on-primary border border-primary transition-all duration-300 shadow-bloom";
      
      const category = btn.getAttribute("data-category");
      renderMenu(category);
    });
  });

  // Init fetch
  fetchMenu();
});
