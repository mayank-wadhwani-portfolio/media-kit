// Mr. Hahakaar media kit interactions.
(() => {
  "use strict";
  const WHATSAPP_NUMBER = "916367078773";
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 
  // One theatrical curtain reveal per browser tab session; never run for reduced-motion users.
  const stageIntro = document.getElementById("stage-intro");
  if (stageIntro && !prefersReducedMotion) {
    let showIntro = true;
    try { showIntro = sessionStorage.getItem("mrHahakaarIntroSeen") !== "1"; } catch (_) {}
    if (showIntro) {
      stageIntro.hidden = false;
      stageIntro.setAttribute("aria-hidden", "false");
      try { sessionStorage.setItem("mrHahakaarIntroSeen", "1"); } catch (_) {}
      const skipIntro = stageIntro.querySelector(".stage-intro__skip");
      let introFinished = false;
      const openCurtains = () => {
        if (introFinished) return;
        introFinished = true;
        stageIntro.classList.add("is-opening");
        window.setTimeout(() => {
          stageIntro.classList.add("is-finished");
          stageIntro.setAttribute("aria-hidden", "true");
          window.setTimeout(() => { stageIntro.hidden = true; }, 400);
        }, 1420);
      };
      skipIntro?.addEventListener("click", openCurtains, {once:true});
      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !introFinished) openCurtains();
      }, {once:true});
      window.setTimeout(openCurtains, 420);
    }
  }


  // Thin page-progress line, updated once per animation frame while scrolling.
  const progressBar = document.getElementById("scroll-progress-bar");
  let progressFrame = 0;
  const updateScrollProgress = () => {
    if (progressBar) {
      const scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const progress = Math.max(0, Math.min(1, window.scrollY / scrollable));
      progressBar.style.transform = `scaleX(${progress})`;
    }
    progressFrame = 0;
  };
  const queueScrollProgress = () => {
    if (!progressFrame) progressFrame = window.requestAnimationFrame(updateScrollProgress);
  };
  window.addEventListener("scroll", queueScrollProgress, {passive:true});
  window.addEventListener("resize", queueScrollProgress, {passive:true});
  window.addEventListener("load", queueScrollProgress, {once:true});
  updateScrollProgress();

  // Mobile navigation
  const menuToggle = document.querySelector(".menu-toggle");
  const mainNav = document.querySelector(".main-nav");
  const closeMenu = () => {
    if (!menuToggle || !mainNav) return;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    mainNav.classList.remove("open");
    document.body.classList.remove("menu-open");
  };
  menuToggle?.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") !== "true";
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    mainNav?.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
  });
  mainNav?.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));

  // Reveal items only when motion is allowed. Existing reveal classes are reused.
  const revealItems = document.querySelectorAll(".reveal, .tour-photo-card, .tour-photo-coming, .tour-video-card, .press-clipping");
  revealItems.forEach(item => item.classList.add("reveal"));
  let revealObserver = null;
  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, {threshold:0.08, rootMargin:"0px 0px -4% 0px"});
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }
  const observeRevealItem = item => {
    item.classList.add("reveal");
    if (revealObserver) revealObserver.observe(item);
    else item.classList.add("is-visible");
  };

  // Subtle image parallax on the hero, comic portrait and venue photographs.
  const parallaxItems = [...document.querySelectorAll("[data-parallax]")];
  if (!prefersReducedMotion && parallaxItems.length) {
    let parallaxFrame = 0;
    const updateParallax = () => {
      const viewportCenter = window.innerHeight * 0.5;
      parallaxItems.forEach(item => {
        const rect = item.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > window.innerHeight + 100) return;
        const shift = Math.max(-16, Math.min(16, (rect.top + rect.height * 0.5 - viewportCenter) * -0.035));
        item.style.setProperty("--parallax-shift", `${shift.toFixed(2)}px`);
      });
      parallaxFrame = 0;
    };
    const queueParallax = () => {
      if (!parallaxFrame) parallaxFrame = window.requestAnimationFrame(updateParallax);
    };
    window.addEventListener("scroll", queueParallax, {passive:true});
    window.addEventListener("resize", queueParallax, {passive:true});
    updateParallax();
  }

  // Gallery filtering
  const galleryCards = [...document.querySelectorAll("#gallery-grid .gallery-card")];
  const filterButtons = [...document.querySelectorAll(".gallery-filters [data-filter]")];
  filterButtons.forEach(button => button.addEventListener("click", () => {
    filterButtons.forEach(item => item.classList.toggle("active", item === button));
    const filter = button.dataset.filter;
    galleryCards.forEach(card => { card.hidden = filter !== "all" && card.dataset.category !== filter; });
  }));

  // Shared lightbox for the general gallery, tour images and stage-credit photos.
  const lightbox = document.getElementById("lightbox");
  const lightboxImage = lightbox?.querySelector("figure img");
  const lightboxCaption = lightbox?.querySelector("figcaption");
  const closeButton = lightbox?.querySelector(".lightbox-close");
  let activeCards = [];
  let activeIndex = 0;
  let previousFocus = null;
  const getPhotoCards = () => [...document.querySelectorAll("[data-lightbox-card], #gallery-grid .gallery-card, #collabs-grid .collab-card")].filter(card => !card.hidden && (card.dataset.image || card.querySelector("img")));
  function showPhoto() {
    const card = activeCards[activeIndex];
    if (!card || !lightboxImage) return;
    lightboxImage.src = card.dataset.image || card.querySelector("img")?.src || "";
    lightboxImage.alt = card.querySelector("img")?.alt || card.dataset.caption || "Mayank Wadhwani photo";
    if (lightboxCaption) lightboxCaption.textContent = card.dataset.caption || "";
  }
  function openPhoto(card) {
    if (!lightbox) return;
    activeCards = getPhotoCards();
    activeIndex = activeCards.indexOf(card);
    if (activeIndex < 0) return;
    previousFocus = document.activeElement;
    showPhoto();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeButton?.focus();
  }
  function closePhoto() {
    if (!lightbox) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (previousFocus?.focus) previousFocus.focus();
  }
  document.addEventListener("click", event => {
    const card = event.target.closest("[data-lightbox-card], #gallery-grid .gallery-card, #collabs-grid .collab-card");
    if (card) openPhoto(card);
  });
  closeButton?.addEventListener("click", closePhoto);
  lightbox?.querySelector(".lightbox-prev")?.addEventListener("click", () => { activeIndex = (activeIndex - 1 + activeCards.length) % activeCards.length; showPhoto(); });
  lightbox?.querySelector(".lightbox-next")?.addEventListener("click", () => { activeIndex = (activeIndex + 1) % activeCards.length; showPhoto(); });
  lightbox?.addEventListener("click", event => { if (event.target === lightbox) closePhoto(); });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") { closeMenu(); if (lightbox?.classList.contains("open")) closePhoto(); }
    if (lightbox?.classList.contains("open") && event.key === "ArrowLeft") lightbox.querySelector(".lightbox-prev")?.click();
    if (lightbox?.classList.contains("open") && event.key === "ArrowRight") lightbox.querySelector(".lightbox-next")?.click();
  });

  // Collaborator cards are managed in collabs.json (existing gallery workflow).
  async function loadCollabsGallery() {
    const grid = document.getElementById("collabs-grid");
    if (!grid) return;
    try {
      const response = await fetch("collabs.json", {cache:"no-store"});
      if (!response.ok) throw new Error("Gallery data unavailable");
      const items = await response.json();
      if (!Array.isArray(items)) throw new Error("Gallery data is not a list");
      grid.replaceChildren();
      items.forEach((item, index) => {
        const card = document.createElement("button");
        card.type = "button"; card.className = "collab-card reveal";
        card.dataset.image = item.image; card.dataset.caption = item.caption || "Shared the stage";
        const img = document.createElement("img"); img.src = item.image; img.alt = item.alt || item.caption || "Mayank Wadhwani at an event"; img.loading = "lazy";
        const overlay = document.createElement("span"); overlay.className = "collab-overlay";
        const number = document.createElement("b"); number.textContent = String(index + 1).padStart(2,"0");
        const action = document.createElement("span"); action.textContent = "VIEW MOMENT ↗";
        overlay.append(number, action);
        const caption = document.createElement("span"); caption.className = "collab-caption"; caption.textContent = item.caption || "Shared the stage";
        card.append(img, overlay, caption); grid.append(card); observeRevealItem(card);
      });
    } catch (error) {
      grid.innerHTML = '<p class="collabs-loading">The stage-credit gallery could not load. Please refresh shortly.</p>';
    }
  }
  loadCollabsGallery();


  // Native players are visible immediately. Show a direct-file fallback if a source is unavailable.
  document.querySelectorAll(".tour-video-card video").forEach(video => {
    video.addEventListener("error", () => {
      const message = video.closest(".tour-video-card")?.querySelector(".tour-video-error");
      if (message) message.hidden = false;
    });
    video.addEventListener("loadedmetadata", () => {
      const message = video.closest(".tour-video-card")?.querySelector(".tour-video-error");
      if (message) message.hidden = true;
    });
  });

  // Booking enquiry opens WhatsApp with the manager's existing number.
  const bookingForm=document.getElementById("booking-form");
  bookingForm?.addEventListener("submit",event=>{
    event.preventDefault(); if(!bookingForm.reportValidity()) return;
    const data=new FormData(bookingForm);
    const lines=[
      "Hey! Mayank ko stage pe laane ka plan hai 😎 Event details discuss kar sakte hain?", "",
      `Name: ${data.get("name")}`, `Event / Organisation: ${data.get("event")}`,
      `Event type: ${data.get("type")}`, `Event city: ${data.get("city") || "Not specified"}`,
      `Event date: ${data.get("date") || "Not specified"}`, `Email: ${data.get("email")}`,
      `Additional details: ${data.get("details") || "Not specified"}`
    ];
    const url=`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
    const status=document.getElementById("form-status"); if(status) status.textContent="Opening WhatsApp with your enquiry. Review the message and press Send there.";
    window.open(url,"_blank","noopener,noreferrer");
  });
})();
