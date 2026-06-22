/* script.js - Interactive Logic for Max Glamour Beauty Salon & Training Centre */

document.addEventListener("DOMContentLoaded", () => {
  // --- 1. Dynamic Business Hours Operating Status (Pakistan Timezone UTC +5) ---
  const updateStatus = () => {
    const statusText = document.getElementById("operating-status");
    const statusDot = document.getElementById("status-dot");
    if (!statusText || !statusDot) return;

    try {
      // Create a date object in Pakistan (PKT, UTC+5)
      const pkTime = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Karachi" }));
      const day = pkTime.getDay(); // 0 = Sunday, 1 = Monday, 2 = Tuesday, etc.
      const hour = pkTime.getHours();
      const min = pkTime.getMinutes();

      // Salon Operating Times: Tue - Sun (11:00 AM to 9:00 PM), Monday is Closed
      const isOpenDay = day !== 1; // Monday is 1
      const isTimeRange = (hour > 11 || (hour === 11 && min >= 0)) && hour < 21;

      if (isOpenDay && isTimeRange) {
        statusText.textContent = "Open Now (Until 9:00 PM)";
        statusText.className = "text-emerald-600 font-medium text-sm";
        statusDot.className = "h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse";
      } else {
        if (!isOpenDay) {
          statusText.textContent = "Closed Today (Monday)";
        } else {
          statusText.textContent = "Closed Now (Opens Tue-Sun 11:00 AM)";
        }
        statusText.className = "text-rose-500 font-medium text-sm";
        statusDot.className = "h-2.5 w-2.5 rounded-full bg-rose-400";
      }
    } catch (e) {
      // Fallback
      statusText.textContent = "Open Tue-Sun: 11:00 AM - 9:00 PM";
      statusText.className = "text-accent font-medium text-sm";
    }
  };
  updateStatus();
  setInterval(updateStatus, 60000); // Check every minute


  // --- 2. Mobile Navigation Toggle ---
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
    });
    // Close when clicking nav links
    mobileMenu.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        mobileMenu.classList.add("hidden");
      });
    });
  }


  // --- 3. Dynamic Service Filter ---
  const tabButtons = document.querySelectorAll(".filter-btn");
  const serviceCards = document.querySelectorAll(".service-card");

  tabButtons.forEach(button => {
    button.addEventListener("click", () => {
      // Remove active classes
      tabButtons.forEach(btn => {
        btn.classList.remove("border-accent", "text-accent", "bg-cream");
        btn.classList.add("border-gray-200", "text-gray-600", "hover:bg-gray-50");
      });

      // Add active to clicked
      button.classList.add("border-accent", "text-accent", "bg-cream");
      button.classList.remove("border-gray-200", "text-gray-600");

      const category = button.getAttribute("data-category");

      serviceCards.forEach(card => {
        const cardCategory = card.getAttribute("data-category");
        if (category === "all" || cardCategory === category) {
          card.classList.remove("hidden");
          setTimeout(() => {
            card.style.opacity = "1";
            card.style.transform = "scale(1)";
          }, 50);
        } else {
          card.classList.add("hidden");
          card.style.opacity = "0";
          card.style.transform = "scale(0.95)";
        }
      });
    });
  });


  // --- 4. Interactive Testimonial Slider ---
  const testimonials = document.querySelectorAll(".testimonial-slide");
  const prevBtn = document.getElementById("testimonial-prev");
  const nextBtn = document.getElementById("testimonial-next");
  const dots_container = document.getElementById("slider-dots");
  let currentSlide = 0;

  if (testimonials.length > 0) {
    // Generate dots
    testimonials.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.className = `h-2 w-2 rounded-full transition-all duration-300 ${index === 0 ? "bg-accent w-4" : "bg-gray-300"}`;
      dot.setAttribute("aria-label", `Go to slide ${index + 1}`);
      dot.addEventListener("click", () => goToSlide(index));
      if (dots_container) dots_container.appendChild(dot);
    });

    const dots = dots_container ? dots_container.querySelectorAll("button") : [];

    const updateSlider = () => {
      testimonials.forEach((slide, index) => {
        if (index === currentSlide) {
          slide.classList.remove("hidden");
          slide.classList.add("opacity-100");
        } else {
          slide.classList.add("hidden");
          slide.classList.remove("opacity-100");
        }
      });

      dots.forEach((dot, index) => {
        if (index === currentSlide) {
          dot.className = "h-2 w-4 rounded-full bg-accent transition-all duration-300";
        } else {
          dot.className = "h-2 w-2 rounded-full bg-gray-300 transition-all duration-300";
        }
      });
    };

    const goToSlide = (index) => {
      currentSlide = index;
      updateSlider();
    };

    const nextSlide = () => {
      currentSlide = (currentSlide + 1) % testimonials.length;
      updateSlider();
    };

    const prevSlide = () => {
      currentSlide = (currentSlide - 1 + testimonials.length) % testimonials.length;
      updateSlider();
    };

    if (nextBtn) nextBtn.addEventListener("click", nextSlide);
    if (prevBtn) prevBtn.addEventListener("click", prevSlide);

    // Auto rotate every 6 seconds
    setInterval(nextSlide, 6000);
    updateSlider();
  }


  // --- 5. Full-Screen luxury Lightbox Gallery ---
  const galleryItems = document.querySelectorAll(".gallery-item");
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");
  const lightboxPrev = document.getElementById("lightboxPrev");
  const lightboxNext = document.getElementById("lightboxNext");

  let activeGalleryIndex = 0;
  const galleryImagesData = [];

  // Populate gallery data
  galleryItems.forEach((item, index) => {
    const img = item.querySelector("img");
    const title = item.querySelector("h3")?.textContent || "Salon Portfolio Image";
    const category = item.querySelector("span")?.textContent || "Service Work";
    galleryImagesData.push({
      src: img ? img.src : "",
      title: title,
      category: category
    });

    item.addEventListener("click", (e) => {
      e.preventDefault();
      activeGalleryIndex = index;
      openLightbox();
    });
  });

  const openLightbox = () => {
    if (!lightboxModal) return;
    const currentItem = galleryImagesData[activeGalleryIndex];
    if (lightboxImg) {
      if (currentItem.src) {
        lightboxImg.src = currentItem.src;
        lightboxImg.style.display = "block";
        const placeholderDiv = document.getElementById("lightbox-placeholder");
        if (placeholderDiv) placeholderDiv.remove();
      } else {
        lightboxImg.style.display = "none";
        let placeholderDiv = document.getElementById("lightbox-placeholder");
        if (!placeholderDiv) {
          placeholderDiv = document.createElement("div");
          placeholderDiv.id = "lightbox-placeholder";
          placeholderDiv.className = "w-[400px] max-w-full aspect-square flex flex-col items-center justify-center bg-gradient-to-tr from-[#F8F4F2] to-white p-8 rounded-xl text-center border border-[#B76E79]/20 relative overflow-hidden select-none mx-auto";
          lightboxImg.parentNode.insertBefore(placeholderDiv, lightboxImg);
        }
        placeholderDiv.innerHTML = `
          <div class="absolute inset-4 border border-[#B76E79]/10 pointer-events-none"></div>
          <div class="h-14 w-14 rounded-full border border-[#B76E79]/30 flex items-center justify-center text-[#B76E79] font-serif italic text-xl bg-white mx-auto shadow-sm">M</div>
          <h4 class="font-serif text-[#2D2D2D]/90 text-lg font-bold tracking-wide mt-4">${currentItem.title}</h4>
          <p class="text-[10px] uppercase tracking-[0.25em] text-[#B76E79] font-semibold mt-1">${currentItem.category}</p>
          <span class="text-xs text-gray-400 mt-4 leading-relaxed block max-w-xs mx-auto">Premium concept presentation frame. This workspace is fully responsive and ready for your actual photos.</span>
        `;
      }
    }
    if (lightboxCaption) {
      lightboxCaption.innerHTML = `<span class="text-xs uppercase tracking-widest text-[#B76E79]">${currentItem.category}</span><h4 class="font-serif text-lg font-semibold mt-1 text-white">${currentItem.title}</h4>`;
    }
    lightboxModal.classList.remove("hidden", "opacity-0");
    lightboxModal.classList.add("flex", "opacity-100");
    document.body.classList.add("overflow-hidden");
  };

  const closeLightbox = () => {
    if (!lightboxModal) return;
    lightboxModal.classList.add("opacity-0");
    setTimeout(() => {
      lightboxModal.classList.remove("flex", "opacity-100");
      lightboxModal.classList.add("hidden");
      document.body.classList.remove("overflow-hidden");
      const placeholderDiv = document.getElementById("lightbox-placeholder");
      if (placeholderDiv) placeholderDiv.remove();
    }, 200);
  };

  const navigateLightbox = (direction) => {
    activeGalleryIndex = (activeGalleryIndex + direction + galleryImagesData.length) % galleryImagesData.length;
    if (lightboxImg) {
      lightboxImg.classList.add("opacity-40");
      setTimeout(() => {
        const item = galleryImagesData[activeGalleryIndex];
        if (item.src) {
          lightboxImg.src = item.src;
          lightboxImg.style.display = "block";
          const placeholderDiv = document.getElementById("lightbox-placeholder");
          if (placeholderDiv) placeholderDiv.remove();
        } else {
          lightboxImg.style.display = "none";
          let placeholderDiv = document.getElementById("lightbox-placeholder");
          if (!placeholderDiv) {
            placeholderDiv = document.createElement("div");
            placeholderDiv.id = "lightbox-placeholder";
            placeholderDiv.className = "w-[400px] max-w-full aspect-square flex flex-col items-center justify-center bg-gradient-to-tr from-[#F8F4F2] to-white p-8 rounded-xl text-center border border-[#B76E79]/20 relative overflow-hidden select-none mx-auto";
            lightboxImg.parentNode.insertBefore(placeholderDiv, lightboxImg);
          }
          placeholderDiv.innerHTML = `
            <div class="absolute inset-4 border border-[#B76E79]/10 pointer-events-none"></div>
            <div class="h-14 w-14 rounded-full border border-[#B76E79]/30 flex items-center justify-center text-[#B76E79] font-serif italic text-xl bg-white mx-auto shadow-sm">M</div>
            <h4 class="font-serif text-[#2D2D2D]/90 text-lg font-bold tracking-wide mt-4">${item.title}</h4>
            <p class="text-[10px] uppercase tracking-[0.25em] text-[#B76E79] font-semibold mt-1">${item.category}</p>
            <span class="text-xs text-gray-400 mt-4 leading-relaxed block max-w-xs mx-auto">Premium concept presentation frame. This workspace is fully responsive and ready for your actual photos.</span>
          `;
        }
        if (lightboxCaption) {
          lightboxCaption.innerHTML = `<span class="text-xs uppercase tracking-widest text-[#B76E79]">${item.category}</span><h4 class="font-serif text-lg font-semibold mt-1 text-white">${item.title}</h4>`;
        }
        lightboxImg.classList.remove("opacity-40");
      }, 150);
    }
  };

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => navigateLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => navigateLightbox(1));
  
  if (lightboxModal) {
    lightboxModal.addEventListener("click", (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });
  }

  // Keyboard navigation for elegance
  document.addEventListener("keydown", (e) => {
    if (!lightboxModal || lightboxModal.classList.contains("hidden")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") navigateLightbox(-1);
    if (e.key === "ArrowRight") navigateLightbox(1);
  });


  // --- 6. Form Submission Compiler to WhatsApp ---
  const bookingForm = document.getElementById("booking-form");
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const nameInput = document.getElementById("booking-name")?.value.trim();
      const phoneInput = document.getElementById("booking-phone")?.value.trim();
      const serviceSelect = document.getElementById("booking-service");
      const serviceText = serviceSelect?.options[serviceSelect.selectedIndex]?.text || "Beauty Service Inquiry";
      const dateInput = document.getElementById("booking-date")?.value;
      const timeInput = document.getElementById("booking-time")?.value;
      const messageInput = document.getElementById("booking-notes")?.value.trim() || "No additional comments.";

      if (!nameInput || !phoneInput || !dateInput || !timeInput) {
        alert("Please fill in all the required booking fields.");
        return;
      }

      // Format elegant booking text for WhatsApp
      const template = `Hello Max Glamour Beauty Salon!
I would like to book a luxury appointment.

Details:
• Name: ${nameInput}
• Contact: ${phoneInput}
• Chosen Treatment: ${serviceText}
• Preferred Date: ${dateInput}
• Preferred Time: ${timeInput}
• Note/Request: ${messageInput}

Please let me know if this slot is available. Thank you!`;

      const encodedText = encodeURIComponent(template);
      const whatsappURL = `https://wa.me/923130319634?text=${encodedText}`;

      // Open in a new tab
      window.open(whatsappURL, "_blank");
    });
  }


  // --- 7. Dynamic Style Quiz / Beauty Consultation Lead Generator ---
  const quizForm = document.getElementById("consultation-quiz");
  const quizResultBox = document.getElementById("quiz-result");

  if (quizForm && quizResultBox) {
    quizForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const concern = document.querySelector('input[name="concern"]:checked')?.value;
      const subtype = document.querySelector('input[name="subtype"]:checked')?.value;
      const training = document.querySelector('input[name="training"]:checked')?.value;

      let suggestionTitle = "";
      let suggestionDesc = "";
      let recommendedClasses = [];
      let treatmentPrice = "";

      // Logic calculating high-end custom recommendation
      if (concern === "bridal") {
        suggestionTitle = "Max Royal Signature Bridal Glow Package";
        suggestionDesc = "Our absolute masterpiece. Features high-end moisture-lock pre-bridal facial therapy, professional waterproof traditional/modern HD makeup contouring, premium lash extensions, luxurious hair styling, and detailed dupatta/jewelry alignment. Designed for high jewelry stability and pristine photography.";
        treatmentPrice = "Custom Quote - WhatsApp exclusive";
        recommendedClasses = ["Professional Bridal Makeup Artistry Masterclass (6 weeks)"];
      } else if (concern === "hair") {
        if (subtype === "dry") {
          suggestionTitle = "Luxury Keratin Hair Infusion & Velvet Botox Care";
          suggestionDesc = "High-end hair reconstruction designed to reverse severe thermal styling damage. Infuses pure amino acids and seals with a protective moisture shield, eliminating 100% frizz while leaving hair weightless, shiny and incredibly smooth.";
          treatmentPrice = "RS. 8,500 - 15,000 (Based on length)";
        } else {
          suggestionTitle = "Balayage Artistry & Moisture Restore Glossing";
          suggestionDesc = "Multi-tone hand-painted caramel, honey or platinum highlights paired with a deep-conditioning root shadow treatment. Keeps your locks looking natural and healthy while adding dramatic depth and motion.";
          treatmentPrice = "RS. 12,000+";
        }
        recommendedClasses = ["Advanced Hair Styling & Chemistry Certification (4 weeks)"];
      } else if (concern === "skincare") {
        suggestionTitle = "Supreme 7-Step Advanced Clinical HydraFacial";
        suggestionDesc = "The ultimate skincare. Features painless vacuum blackheads extraction, deep lactic acid chemical exfoliation, luxury gold-peptide sheet dynamic mask, deep thermal collagen synthesis, and cold hammer cellular tightening. Leaves your face looking 2-tones brighter with immediate velvet hydration.";
        treatmentPrice = "RS. 6,500";
        recommendedClasses = ["Clinical Aesthetics & Beauty Therapy Training (8 weeks)"];
      } else {
        suggestionTitle = "Max Glamour Signature Party Glow & Styling";
        suggestionDesc = "The quintessential transformation. Complete with luminous mineral-glow party makeup, custom sleek or blow-dried hair waves, and high-security lash alignment. Flawless on HD cameras.";
        treatmentPrice = "RS. 4,500";
        recommendedClasses = ["Self-Grooming Personal Makeup Certification (2 weeks)"];
      }

      // Append education if user wants to learn
      if (training === "yes") {
        suggestionDesc += `<br><br><strong class="text-accent">Academy Recommendation:</strong> Since you are interested in beauty career development, we highly recommend our accredited <span class="underline font-semibold">${recommendedClasses[0]}</span>, designed for beginners to professional salon launch level!`;
      }

      // Populate results
      const recTitleEl = document.getElementById("rec-title");
      const recDescEl = document.getElementById("rec-desc");
      const recPriceEl = document.getElementById("rec-price");
      const recBookBtn = document.getElementById("rec-book");

      if (recTitleEl) recTitleEl.textContent = suggestionTitle;
      if (recDescEl) recDescEl.innerHTML = suggestionDesc;
      if (recPriceEl) recPriceEl.textContent = `Investment: ${treatmentPrice}`;

      if (recBookBtn) {
        // Set dynamic WhatsApp action link
        const whatsappMsg = `Hello Max Glamour!
I completed your dynamic beauty quiz and was recommended the:
"${suggestionTitle}"

I would like to inquire about booking details or enrollment options for this program. Let me know your slots!`;
        recBookBtn.href = `https://wa.me/923130319634?text=${encodeURIComponent(whatsappMsg)}`;
      }

      // Show box with styling elegance
      quizResultBox.classList.remove("hidden");
      quizResultBox.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }


  // --- 8. Dynamic Scroll Back To Top Button ---
  const shadowTopBtn = document.createElement("button");
  shadowTopBtn.id = "back-to-top";
  shadowTopBtn.className = "fixed bottom-6 left-6 p-3 bg-white border border-accent/20 rounded-full text-accent shadow-lg shadow-accent/5 cursor-pointer z-40 hidden hover:bg-cream hover:scale-105 transition-all duration-300";
  shadowTopBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-up"><path d="m18 15-6-6-6 6"/></svg>`;
  document.body.appendChild(shadowTopBtn);

  window.addEventListener("scroll", () => {
    if (window.scrollY > 600) {
      shadowTopBtn.classList.remove("hidden");
    } else {
      shadowTopBtn.classList.add("hidden");
    }
  });

  shadowTopBtn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

});
