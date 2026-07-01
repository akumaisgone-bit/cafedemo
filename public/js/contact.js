// Contact Form Handler - Clap Cafe

document.addEventListener("DOMContentLoaded", () => {
  const contactForm = document.getElementById("contact-form");
  const successAlert = document.getElementById("success-alert");
  const formError = document.getElementById("form-error");

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      formError.classList.add("hidden");
      successAlert.classList.add("hidden");
      
      const formData = new FormData(contactForm);
      const payload = {
        name: formData.get("name"),
        email: formData.get("email"),
        subject: formData.get("subject"),
        message: formData.get("message")
      };
      
      try {
        const response = await fetch("/api/contact", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
          throw new Error(data.error || "An error occurred while sending your message.");
        }
        
        if (data.success) {
          // Show Alert
          successAlert.classList.remove("hidden");
          contactForm.reset();
          // Scroll to alert
          successAlert.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      } catch (err) {
        formError.textContent = err.message;
        formError.classList.remove("hidden");
        formError.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  }
});
