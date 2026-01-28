document.addEventListener("DOMContentLoaded", () => {
  // --- 1. Loader Logic ---
  const loader = document.getElementById("loader");
  setTimeout(() => {
    loader.style.opacity = "0";
    setTimeout(() => {
      loader.style.display = "none";
    }, 500);
  }, 1500); // Fake load time

  // --- 2. Initialize AOS (Animate On Scroll) ---
  AOS.init({
    duration: 800,
    offset: 100,
    once: true,
    easing: "ease-out-cubic",
  });

  // --- 3. Navbar Interactions ---
  const navbar = document.getElementById("navbar");
  const backToTop = document.getElementById("backToTop");
  const hamburger = document.getElementById("hamburger");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileLinks = document.querySelectorAll(".mobile-link");

  window.addEventListener("scroll", () => {
    if (window.scrollY > 50) {
      navbar.classList.add("scrolled");
      backToTop.classList.add("show");
    } else {
      navbar.classList.remove("scrolled");
      backToTop.classList.remove("show");
    }
  });

  backToTop.addEventListener("click", () => {
    window.scrollTo(0, 0);
  });

  // Mobile Menu Toggle
  hamburger.addEventListener("click", () => {
    mobileMenu.classList.toggle("active");
    hamburger.classList.toggle("active"); // Add css for X animation if needed
  });

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("active");
    });
  });

  // --- 4. Menu Filtering ---
  const filterBtns = document.querySelectorAll(".filter-btn");
  const menuItems = document.querySelectorAll(".menu-item");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      // Remove active class from all
      filterBtns.forEach((b) => b.classList.remove("active"));
      // Add active to clicked
      btn.classList.add("active");

      const filterValue = btn.getAttribute("data-filter");

      menuItems.forEach((item) => {
        const category = item.getAttribute("data-category");

        if (filterValue === "all" || category === filterValue) {
          item.style.display = "flex";
          // Re-trigger animation
          item.style.animation = "none";
          item.offsetHeight; /* trigger reflow */
          item.style.animation = "fadeIn 0.5s ease";
        } else {
          item.style.display = "none";
        }
      });
    });
  });

  // --- 5. Accordion ---
  const accordionBtn = document.querySelector(".accordion-trigger");
  const accordionContent = document.querySelector(".accordion-content");
  const accordionIcon = accordionBtn.querySelector("i");

  accordionBtn.addEventListener("click", () => {
    if (accordionContent.style.maxHeight) {
      accordionContent.style.maxHeight = null;
      accordionIcon.style.transform = "rotate(0deg)";
    } else {
      accordionContent.style.maxHeight = accordionContent.scrollHeight + "px";
      accordionIcon.style.transform = "rotate(180deg)";
    }
  });

  // --- 6. Number Counter Animation ---
  const counters = document.querySelectorAll(".counter");
  const speed = 200; // The lower the slower

  const startCounters = (entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const counter = entry.target;
        const target = +counter.getAttribute("data-target");

        const updateCount = () => {
          const count = +counter.innerText;
          const inc = target / speed;

          if (count < target) {
            counter.innerText = Math.ceil(count + inc);
            setTimeout(updateCount, 20);
          } else {
            counter.innerText = target;
          }
        };
        updateCount();
        observer.unobserve(counter);
      }
    });
  };

  const counterObserver = new IntersectionObserver(startCounters, {
    threshold: 0.5,
  });
  counters.forEach((counter) => counterObserver.observe(counter));

  // --- 7. Swiper Slider (Reviews) ---
  new Swiper(".review-swiper", {
    loop: true,
    autoplay: {
      delay: 4000,
      disableOnInteraction: false,
    },
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
    slidesPerView: 1,
    spaceBetween: 20,
  });

  // --- 8. GLightbox (Gallery) ---
  const lightbox = GLightbox({
    touchNavigation: true,
    loop: true,
    autoplayVideos: true,
  });

  // --- 9. Cart System (LocalStorage) ---
  let cart = JSON.parse(localStorage.getItem("fornoCart")) || [];

  const cartBtn = document.getElementById("cartBtn");
  const cartOverlay = document.getElementById("cartOverlay");
  const cartDrawer = document.getElementById("cartDrawer");
  const closeCart = document.getElementById("closeCart");
  const cartItemsContainer = document.getElementById("cartItems");
  const cartTotalEl = document.getElementById("cartTotal");
  const cartCountEl = document.getElementById("cartCount");
  const addToCartBtns = document.querySelectorAll(".add-to-cart");

  function updateCartUI() {
    cartItemsContainer.innerHTML = "";
    let total = 0;
    let count = 0;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML =
        '<div class="empty-cart-msg">Your cart is empty.</div>';
    } else {
      cart.forEach((item, index) => {
        total += item.price * item.qty;
        count += item.qty;

        const itemEl = document.createElement("div");
        itemEl.classList.add("cart-item");
        itemEl.innerHTML = `
                    <div>
                        <h5>${item.name}</h5>
                        <span class="cart-item-price">$${item.price} x ${item.qty}</span>
                    </div>
                    <div class="remove-item" data-index="${index}"><i class="fa-solid fa-trash"></i></div>
                `;
        cartItemsContainer.appendChild(itemEl);
      });
    }

    cartTotalEl.innerText = "$" + total.toFixed(2);
    cartCountEl.innerText = count;

    // Add delete event listeners
    document.querySelectorAll(".remove-item").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const index = e.currentTarget.getAttribute("data-index");
        cart.splice(index, 1);
        saveCart();
        updateCartUI();
      });
    });
  }

  function saveCart() {
    localStorage.setItem("fornoCart", JSON.stringify(cart));
  }

  function toggleCart() {
    cartOverlay.classList.toggle("active");
    cartDrawer.classList.toggle("active");
  }

  cartBtn.addEventListener("click", toggleCart);
  closeCart.addEventListener("click", toggleCart);
  cartOverlay.addEventListener("click", toggleCart);

  addToCartBtns.forEach((btn) => {
    btn.addEventListener("click", function () {
      const name = this.getAttribute("data-name");
      const price = parseFloat(this.getAttribute("data-price"));

      // Check if item exists
      const existingItem = cart.find((item) => item.name === name);
      if (existingItem) {
        existingItem.qty++;
      } else {
        cart.push({ name, price, qty: 1 });
      }

      saveCart();
      updateCartUI();
      showToast(`Added ${name} to cart!`);

      // Open cart
      if (!cartDrawer.classList.contains("active")) {
        toggleCart();
      }
    });
  });

  // Initialize Cart
  updateCartUI();

  // --- 10. Form Validation & Toast ---
  const showToast = (message) => {
    const toast = document.getElementById("toast");
    toast.innerText = message;
    toast.classList.add("active");
    setTimeout(() => {
      toast.classList.remove("active");
    }, 3000);
  };

  const resForm = document.getElementById("reservationForm");
  resForm.addEventListener("submit", (e) => {
    e.preventDefault();
    // Basic check (HTML5 required attribute handles mostly everything)
    // Here you would normally send an API request
    showToast("Table Request Sent! We will call you shortly.");
    resForm.reset();
  });

  const newsForm = document.getElementById("newsletterForm");
  newsForm.addEventListener("submit", (e) => {
    e.preventDefault();
    showToast("Subscribed to the Inner Circle!");
    newsForm.reset();
  });

  // --- 11. GSAP Simple Interactions (Optional Enhancements) ---
  // Make badges float subtly on hover
  gsap.utils.toArray(".badge").forEach((badge) => {
    badge.addEventListener("mouseenter", () => {
      gsap.to(badge, { scale: 1.1, duration: 0.3 });
    });
    badge.addEventListener("mouseleave", () => {
      gsap.to(badge, { scale: 1, duration: 0.3 });
    });
  });
});
