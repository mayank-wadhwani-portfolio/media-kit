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
  const revealItems = document.querySelectorAll(".reveal, .tour-photo-card, .tour-video-placeholder, .press-placeholder, .instagram-placeholder");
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

  // Tour: real photos/videos are added through tour-media.json.
  function showTourPhotoSlots(grid, count=3) {
    for (let i=0;i<count;i++) {
      const slot=document.createElement("div"); slot.className="tour-photo-card tour-photo-placeholder";
      slot.innerHTML=`<span class="slot-number">0${i+1}</span><b>TOUR PHOTO SLOT</b><small>ADD A TOUR MOMENT</small><span class="slot-plus">+</span>`;
      grid.append(slot);
    }
  }
  async function loadTourMedia() {
    const photos=document.getElementById("tour-photo-grid");
    const videos=document.getElementById("tour-video-grid");
    if (!photos || !videos) return;
    try {
      const response=await fetch("tour-media.json",{cache:"no-store"});
      if (!response.ok) throw new Error("Tour media data unavailable");
      const data=await response.json();
      photos.replaceChildren();
      if (Array.isArray(data.photos) && data.photos.length) {
        data.photos.forEach((item,index)=>{
          const card=document.createElement("button"); card.type="button"; card.className="tour-photo-card"; card.dataset.lightboxCard="true"; card.dataset.image=item.src; card.dataset.caption=item.caption || item.title || "Tour photograph";
          const img=document.createElement("img"); img.src=item.src; img.alt=item.alt || item.caption || "Baap Baap Hota Hai India tour"; img.loading="lazy";
          const label=document.createElement("span"); label.className="tour-photo-caption"; label.textContent=item.label || `TOUR FRAME / ${String(index+1).padStart(2,"0")}`;
          card.append(img,label); photos.append(card);
        });
      } else showTourPhotoSlots(photos,3);

      videos.replaceChildren();
      if (Array.isArray(data.videos) && data.videos.length) {
        data.videos.forEach((item,index)=>{
          const card=document.createElement("article"); card.className="tour-video-card";
          if (item.embedUrl) {
            const frame=document.createElement("iframe"); frame.src=item.embedUrl; frame.title=item.title || `Tour video ${index+1}`; frame.loading="lazy"; frame.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"; frame.allowFullscreen=true; card.append(frame);
          } else if (item.src) {
            const video=document.createElement("video"); video.src=item.src; video.controls=true; video.preload="metadata"; if(item.poster) video.poster=item.poster; card.append(video);
          }
          const caption=document.createElement("div"); caption.className="tour-video-caption"; caption.innerHTML=`<b></b><span></span>`; caption.querySelector("b").textContent=item.title || `TOUR CLIP ${String(index+1).padStart(2,"0")}`; caption.querySelector("span").textContent=item.caption || "BAAP BAAP HOTA HAI / INDIA TOUR"; card.append(caption); videos.append(card);
        });
      } else {
        for(let i=0;i<2;i++) { const slot=document.createElement("div"); slot.className="tour-video-placeholder"; slot.innerHTML=`<span class="video-play">▶</span><b>TOUR VIDEO SLOT 0${i+1}</b><small>ADD A YOUTUBE / VIMEO / MP4 LINK</small>`; videos.append(slot); }
      }
    } catch(error) {
      showTourPhotoSlots(photos,3);
    }
  }
  loadTourMedia();

  // Press features: image clippings and linked Instagram posts are maintained in features.json.
  function pressPlaceholder(grid) {
    const card=document.createElement("article"); card.className="press-placeholder";
    card.innerHTML='<span class="paper-topline">THE PRESS WALL</span><strong>YOUR<br>CLIPPING<br>GOES HERE.</strong><p>Add the original scan or photograph.</p><span class="paper-caption">PUBLICATION · DATE</span>';
    grid.append(card);
  }
  async function loadFeatures() {
    const press=document.getElementById("press-grid"), instagram=document.getElementById("instagram-feature-grid");
    if(!press || !instagram) return;
    try {
      const response=await fetch("features.json",{cache:"no-store"}); if(!response.ok) throw new Error("Feature list unavailable");
      const data=await response.json();
      press.replaceChildren(); instagram.replaceChildren();
      if(Array.isArray(data.newspaper) && data.newspaper.length) data.newspaper.forEach((item,index)=>{
        const card=document.createElement("button"); card.type="button"; card.className="press-clipping"; card.dataset.lightboxCard="true"; card.dataset.image=item.image; card.dataset.caption=[item.publication,item.date,item.headline].filter(Boolean).join(" · ");
        const img=document.createElement("img"); img.src=item.image; img.alt=item.alt || `${item.publication || "Newspaper"} feature clipping`; img.loading="lazy";
        const caption=document.createElement("span"); caption.className="clipping-meta"; caption.innerHTML='<b></b><small></small>'; caption.querySelector("b").textContent=item.publication || `PRESS FEATURE ${index+1}`; caption.querySelector("small").textContent=[item.headline,item.date].filter(Boolean).join(" · "); card.append(img,caption); press.append(card);
      }); else { pressPlaceholder(press); pressPlaceholder(press); }
      const addPress=document.createElement("article"); addPress.className="press-add-card"; addPress.innerHTML='<span class="press-add-icon">＋</span><b>MORE PRESS?</b><small>ADD THE NEXT CLIPPING HERE</small>'; press.append(addPress);

      if(Array.isArray(data.instagram) && data.instagram.length) data.instagram.forEach((item,index)=>{
        const card=document.createElement("a"); card.className="instagram-feature-card"; card.href=item.url || "#features"; if(item.url){card.target="_blank";card.rel="noopener noreferrer";}
        if(item.image){const img=document.createElement("img");img.src=item.image;img.alt=item.alt || item.title || "Instagram feature cover";img.loading="lazy";card.append(img);}
        const copy=document.createElement("span");copy.className="instagram-card-copy";copy.innerHTML='<small></small><b></b><span>READ THE FEATURE ↗</span>';copy.querySelector("small").textContent=item.account || `INSTAGRAM FEATURE ${index+1}`;copy.querySelector("b").textContent=item.title || "Featured on the feed";card.append(copy);instagram.append(card);
      }); else {
        for(let i=0;i<2;i++){const card=document.createElement("article");card.className="instagram-placeholder";card.innerHTML=`<span class="ig-window"><b>◎</b><small>INSTAGRAM FEATURE 0${i+1}</small><strong>FEATURED<br>ON THE FEED.</strong><i>POST COVER GOES HERE</i></span><div><b>ORIGINAL POST LINK</b><small>Add the Instagram article URL to make this card clickable.</small></div>`;instagram.append(card);}
      }
    } catch(error) { pressPlaceholder(press); }
  }
  loadFeatures();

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
