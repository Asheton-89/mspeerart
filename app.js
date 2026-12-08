(() => {
  const artworks = window.MSPEER_ARTWORKS || [];
  const genres = ["All", "Places", "People", "Objects", "Concepts & Abstracts"];

  let activeGenre = "All";
  let filtered = [...artworks];
  let currentIndex = 0;

  const filterBar = document.getElementById("filter-bar");
  const galleryEl = document.getElementById("gallery-grid");
  const artworkSelect = document.getElementById("artwork-select");

  // Lightbox elements
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lb-img");
  const lbTitle = document.getElementById("lb-title");
  const lbSub = document.getElementById("lb-sub");
  const lbInquire = document.getElementById("lb-inquire");
  const lbClose = document.getElementById("lb-close");
  const lbPrev = document.getElementById("lb-prev");
  const lbNext = document.getElementById("lb-next");

  // Populate inquiry dropdown with all 36 artworks
  if (artworkSelect) {
    artworks.forEach((art) => {
      const opt = document.createElement("option");
      opt.value = `${art.title} (${art.genre})`;
      opt.textContent = `${art.title} — ${art.genre}`;
      artworkSelect.appendChild(opt);
    });
  }

  function countFor(genre) {
    if (genre === "All") return artworks.length;
    return artworks.filter((a) => a.genre === genre).length;
  }

  function renderFilters() {
    if (!filterBar) return;
    filterBar.innerHTML = "";
    genres.forEach((genre) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn" + (genre === activeGenre ? " active" : "");
      const label = genre === "All" ? "All Works" : genre;
      btn.innerHTML = `${label} <span class="count">${countFor(genre)}</span>`;
      btn.addEventListener("click", () => {
        activeGenre = genre;
        filtered = genre === "All" ? [...artworks] : artworks.filter((a) => a.genre === genre);
        renderFilters();
        renderGallery();
      });
      filterBar.appendChild(btn);
    });
  }

  function renderGallery() {
    if (!galleryEl) return;
    galleryEl.innerHTML = "";
    filtered.forEach((art, idx) => {
      const card = document.createElement("article");
      card.className = "art-card";

      const details = [art.medium, art.dimensions, art.year].filter(Boolean).join(" · ");

      card.innerHTML = `
        <div class="art-image-wrap" data-index="${idx}">
          <img
            src="${art.thumb}"
            alt="${art.title} by M. Speer (Margaret Speer Carter)"
            width="${art.width}"
            height="${art.height}"
            loading="lazy"
            decoding="async"
          />
          <span class="art-zoom-hint">View Work</span>
        </div>
        <div class="art-meta">
          <div>
            <h3 class="art-title" data-index="${idx}">${art.title}</h3>
            <span class="art-genre">${art.genre}${details ? " · " + details : ""}</span>
          </div>
          <a href="#inquire" class="art-inquire-link" data-title="${art.title} (${art.genre})">Inquire</a>
        </div>
      `;

      card.querySelector(".art-image-wrap").addEventListener("click", () => openLightbox(idx));
      card.querySelector(".art-title").addEventListener("click", () => openLightbox(idx));
      card.querySelector(".art-inquire-link").addEventListener("click", (e) => {
        prefillInquiry(e.currentTarget.dataset.title);
      });

      galleryEl.appendChild(card);
    });
  }

  function openLightbox(idx) {
    currentIndex = idx;
    updateLightbox();
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  function updateLightbox() {
    const art = filtered[currentIndex];
    if (!art) return;
    lbImg.src = art.full;
    lbImg.alt = `${art.title} by M. Speer`;
    lbTitle.textContent = art.title;
    const extras = [art.genre, art.medium, art.dimensions, art.year].filter(Boolean).join(" · ");
    lbSub.textContent = `${extras}  ·  ${currentIndex + 1} of ${filtered.length}`;
    lbInquire.dataset.title = `${art.title} (${art.genre})`;
  }

  function stepLightbox(delta) {
    if (!filtered.length) return;
    currentIndex = (currentIndex + delta + filtered.length) % filtered.length;
    updateLightbox();
  }

  function prefillInquiry(artworkLabel) {
    if (artworkSelect && artworkLabel) {
      artworkSelect.value = artworkLabel;
    }
    const msg = document.getElementById("message");
    if (msg && !msg.value.trim()) {
      msg.value = `Hello, I am interested in learning more about "${artworkLabel}" from the M. Speer collection (dimensions, availability, and pricing).`;
    }
  }

  // Hero frame opens Grand Canyon in lightbox
  const heroFrame = document.getElementById("hero-frame");
  if (heroFrame) {
    heroFrame.addEventListener("click", () => {
      activeGenre = "All";
      filtered = [...artworks];
      renderFilters();
      renderGallery();
      const idx = filtered.findIndex((a) => a.slug === "grand-canyon");
      openLightbox(idx >= 0 ? idx : 0);
    });
  }

  // Lightbox controls
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lbPrev) lbPrev.addEventListener("click", () => stepLightbox(-1));
  if (lbNext) lbNext.addEventListener("click", () => stepLightbox(1));
  if (lbInquire) {
    lbInquire.addEventListener("click", () => {
      prefillInquiry(lbInquire.dataset.title);
      closeLightbox();
    });
  }

  if (lightbox) {
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", (e) => {
    if (!lightbox || !lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") stepLightbox(-1);
    if (e.key === "ArrowRight") stepLightbox(1);
  });

  // Touch swipe for lightbox
  let touchStartX = 0;
  if (lightbox) {
    lightbox.addEventListener("touchstart", (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    lightbox.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(dx) > 48) stepLightbox(dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  // CV Tabs
  document.querySelectorAll(".cv-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      document.querySelectorAll(".cv-tab").forEach((t) => t.classList.toggle("active", t === tab));
      document.querySelectorAll(".cv-panel").forEach((p) => p.classList.toggle("active", p.id === `panel-${target}`));
    });
  });

  // Mobile nav toggle
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      navLinks.classList.toggle("open");
    });
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => navLinks.classList.remove("open"));
    });
  }

  // Copy email button
  const copyBtn = document.getElementById("copy-email");
  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("asheton@fastmail.com");
        copyBtn.textContent = "Copied";
        setTimeout(() => (copyBtn.textContent = "Copy Email"), 2000);
      } catch {
        copyBtn.textContent = "asheton@fastmail.com";
      }
    });
  }

  // Inquiry form AJAX submission via FormSubmit (with graceful mailto fallback for local file preview)
  const form = document.getElementById("inquiry-form");
  const statusEl = document.getElementById("form-status");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = form.querySelector("#name").value.trim();
      const email = form.querySelector("#email").value.trim();
      const artwork = form.querySelector("#artwork-select").value;
      const message = form.querySelector("#message").value.trim();

      if (window.location.protocol === "file:") {
        const subject = encodeURIComponent(`M. Speer Art Inquiry — ${artwork}`);
        const body = encodeURIComponent(`From: ${name} (${email})\nArtwork: ${artwork}\n\n${message}`);
        window.location.href = `mailto:asheton@fastmail.com?subject=${subject}&body=${body}`;
        statusEl.textContent = "Opening your email client to send this inquiry to asheton@fastmail.com.";
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";
      statusEl.textContent = "";

      try {
        const res = await fetch("https://formsubmit.co/ajax/asheton@fastmail.com", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({
            name,
            email,
            artwork,
            message,
            _subject: `M. Speer Art Inquiry — ${artwork}`,
            _template: "table",
          }),
        });
        if (!res.ok) throw new Error("FormSubmit error");
        form.reset();
        statusEl.textContent = "Thank you — your inquiry has been sent. We will respond shortly.";
      } catch {
        statusEl.textContent = "Unable to send automatically. Please email asheton@fastmail.com directly.";
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send Inquiry";
      }
    });
  }

  renderFilters();
  renderGallery();
})();
