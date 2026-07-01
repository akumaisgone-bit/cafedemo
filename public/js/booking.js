// Table Booking Handler - Clap Cafe

document.addEventListener("DOMContentLoaded", () => {
  const bookingForm = document.getElementById("booking-form");
  const dateInput = document.getElementById("date");
  const formError = document.getElementById("form-error");
  
  const receiptModal = document.getElementById("receipt-modal");
  const closeReceiptBtn = document.getElementById("close-receipt-btn");
  
  // Set date picker min value to today
  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    let mm = today.getMonth() + 1; // Months start at 0
    let dd = today.getDate();
    
    if (dd < 10) dd = '0' + dd;
    if (mm < 10) mm = '0' + mm;
    
    dateInput.min = `${yyyy}-${mm}-${dd}`;
    dateInput.value = `${yyyy}-${mm}-${dd}`;
  }

  // Handle Form Submission
  if (bookingForm) {
    bookingForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      formError.classList.add("hidden");
      
      const formData = new FormData(bookingForm);
      const payload = {
        name: formData.get("name"),
        phone: formData.get("phone"),
        email: formData.get("email"),
        guests: formData.get("guests"),
        date: formData.get("date"),
        time: formData.get("time"),
        seating: formData.get("seating"),
        occasion: formData.get("occasion"),
        requests: formData.get("requests")
      };
      
      try {
        const response = await fetch("/api/bookings", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || "An error occurred while confirming your reservation.");
        }
        
        if (data.success && data.booking) {
          showReceipt(data.booking);
        }
      } catch (err) {
        formError.textContent = err.message;
        formError.classList.remove("hidden");
        // Scroll to top of form
        bookingForm.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  // Helper to populate and show the receipt modal
  function showReceipt(booking) {
    document.getElementById("receipt-id").textContent = booking.id;
    document.getElementById("receipt-name").textContent = booking.name;
    document.getElementById("receipt-guests").textContent = booking.guests;
    
    // Format Date beautifully
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const dateObj = new Date(booking.date + 'T00:00:00');
    document.getElementById("receipt-date").textContent = dateObj.toLocaleDateString(undefined, options);
    
    // Format time display (e.g., 18:00 to 06:00 PM)
    const [hourStr, minStr] = booking.time.split(':');
    const hour = parseInt(hourStr, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    const formattedTime = `${hour12.toString().padStart(2, '0')}:${minStr} ${ampm}`;
    document.getElementById("receipt-time").textContent = formattedTime;
    
    document.getElementById("receipt-seating").textContent = booking.seating;
    
    // Requests
    const reqText = document.getElementById("receipt-requests");
    const reqContainer = document.getElementById("receipt-req-container");
    if (booking.requests && booking.requests.trim() !== "") {
      reqText.textContent = `"${booking.requests}"`;
      reqContainer.classList.remove("hidden");
    } else {
      reqContainer.classList.add("hidden");
    }
    
    // Show Modal
    receiptModal.classList.remove("hidden");
  }

  // Close Receipt Modal & Reset Form
  if (closeReceiptBtn && receiptModal) {
    closeReceiptBtn.addEventListener("click", () => {
      receiptModal.classList.add("hidden");
      if (bookingForm) {
        bookingForm.reset();
        // Reset date to today
        if (dateInput) {
          const today = new Date();
          const yyyy = today.getFullYear();
          let mm = today.getMonth() + 1;
          let dd = today.getDate();
          if (dd < 10) dd = '0' + dd;
          if (mm < 10) mm = '0' + mm;
          dateInput.value = `${yyyy}-${mm}-${dd}`;
        }
      }
    });
  }
});
