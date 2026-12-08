// Mr. Hahakaar media kit interactions.
(() => {
  "use strict";
  const WHATSAPP_NUMBER = "918079028032";
  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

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

  // Reveal items only when motion is allowed.
  const revealItems = document.querySelectorAll(".reveal, .tour-photo-card, .tour-photo-coming, .tour-video-card, .press-clipping");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, {threshold:0.08});
    revealItems.forEach(item => observer.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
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
        card.type = "button"; card.className = "collab-card";
        card.dataset.image = item.image; card.dataset.caption = item.caption || "Shared the stage";
        const img = document.createElement("img"); img.src = item.image; img.alt = item.alt || item.caption || "Mayank Wadhwani at an event"; img.loading = "lazy";
        const overlay = document.createElement("span"); overlay.className = "collab-overlay";
        const number = document.createElement("b"); number.textContent = String(index + 1).padStart(2,"0");
        const action = document.createElement("span"); action.textContent = "VIEW MOMENT ↗";
        overlay.append(number, action);
        const caption = document.createElement("span"); caption.className = "collab-caption"; caption.textContent = item.caption || "Shared the stage";
        card.append(img, overlay, caption); grid.append(card);
      });
    } catch (error) {
      grid.innerHTML = '<p class="collabs-loading">The stage-credit gallery could not load. Please refresh shortly.</p>';
    }
  }
  loadCollabsGallery();


  // Tour videos: show a JPG poster first, then reveal the native player on click.
  document.querySelectorAll("[data-play-video]").forEach(button => {
    button.addEventListener("click", () => {
      const videoId = button.dataset.playVideo;
      const video = document.getElementById(videoId);
      const card = button.closest("[data-video-card]");
      if (!video || !card) return;
      button.hidden = true;
      video.style.display = "block";
      video.load();
      const promise = video.play();
      if (promise && typeof promise.catch === "function") {
        promise.catch(() => {
          const fallback = card.querySelector(".tour-video-error");
          if (fallback) fallback.hidden = false;
        });
      }
      video.addEventListener("error", () => {
        const fallback = card.querySelector(".tour-video-error");
        if (fallback) fallback.hidden = false;
      }, {once:true});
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
