(() => {
  "use strict";

  // Dynamic nav scale unit --u for inner pages (hero page updates --u in main.js)
  const isHeroPage = Boolean(document.getElementById("hero"));
  function updateInnerNavScale() {
    if (isHeroPage) return;
    const isNarrow = window.innerWidth < 820;
    const isShort = window.innerHeight <= 500;
    const u = isNarrow || isShort ? 1 : Math.min(window.innerWidth / 1440, window.innerHeight / 900);
    document.documentElement.style.setProperty("--u", `${u}px`);
  }
  updateInnerNavScale();
  window.addEventListener("resize", updateInnerNavScale);

  // Scrolled backing for fixed inner-page navigation
  const siteNav = document.querySelector(".site-nav");
  if (siteNav) {
    const syncNavScroll = () => {
      if (window.scrollY > 36) {
        siteNav.classList.add("is-scrolled");
      } else {
        siteNav.classList.remove("is-scrolled");
      }
    };
    syncNavScroll();
    window.addEventListener("scroll", syncNavScroll, { passive: true });
  }

  // Language dropdown toggle (present on every page)
  const langBtn = document.querySelector("[data-lang-toggle]");
  const langMenu = document.querySelector("[data-lang-menu]");
  const langLabel = document.querySelector("[data-lang-label]");

  if (langBtn && langMenu) {
    const closeMenu = () => {
      langMenu.classList.remove("is-open");
      langBtn.setAttribute("aria-expanded", "false");
    };

    langBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !langMenu.classList.contains("is-open");
      langMenu.classList.toggle("is-open", willOpen);
      langBtn.setAttribute("aria-expanded", String(willOpen));
    });

    langMenu.querySelectorAll("[data-lang-code]").forEach((opt) => {
      opt.addEventListener("click", () => {
        const code = opt.getAttribute("data-lang-code");
        langMenu.querySelectorAll(".lang-option").forEach((el) => el.classList.remove("is-selected"));
        opt.classList.add("is-selected");
        if (langLabel && code) langLabel.textContent = code;
        closeMenu();
      });
    });

    document.addEventListener("click", closeMenu);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }

  // Scroll-reveal observer
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if (revealEls.length) {
    const reduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || !("IntersectionObserver" in window)) {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
      );
      revealEls.forEach((el) => io.observe(el));
    }
  }

  // FAQ accordion
  document.querySelectorAll(".faq-item").forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    const answer = item.querySelector(".faq-answer");
    if (!trigger || !answer) return;

    trigger.addEventListener("click", () => {
      const open = item.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", String(open));
      answer.style.maxHeight = open ? `${answer.scrollHeight}px` : "0px";
    });
  });

  // Residence catalog data (used by Skyline Homes modal & Enquire prefill)
  const RESIDENCES = {
    "crown-88": {
      name: "The Crown 88",
      location: "Central Harbourfront · Level 88",
      status: "Available",
      price: "$42,800,000",
      area: "9,420 sq ft",
      terrace: "2,180 sq ft",
      bedrooms: "5 Beds · 6.5 Baths",
      aspect: "270° Harbour & Peak",
      elevation: "368 m above sea level",
      summary:
        "A full-floor triplex crown anchored by a 22-metre cantilevered glass gallery, private rooftop infinity pool, smoked-oak library, and direct dual-lift sky lobby arrival.",
      image:
        "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063055_ee1debcd-d200-484f-b94f-fad6dcffd4eb.png&w=2000&q=85",
      rooms: [
        ["Great Room", "x=22 y=26 w=250 h=110"],
        ["Infinity Terrace", "x=22 y=148 w=456 h=54"],
        ["Primary Suite", "x=284 y=26 w=194 h=110"],
      ],
    },
    "meridian-79": {
      name: "Meridian Duplex 79",
      location: "West Kowloon Pinnacle · Levels 79–80",
      status: "Available",
      price: "$29,500,000",
      area: "6,840 sq ft",
      terrace: "1,410 sq ft",
      bedrooms: "4 Beds · 5 Baths",
      aspect: "South-East Harbour",
      elevation: "326 m above sea level",
      summary:
        "Double-height corner living volume wrapped in acoustic low-iron glazing, bespoke Calacatta Viola dining salon, climate-controlled 640-bottle cellar, and private winter garden.",
      image: "assets/penthouse-living.jpg",
      rooms: [
        ["Sky Salon", "x=22 y=26 w=220 h=110"],
        ["Wrap Balcony", "x=22 y=148 w=456 h=54"],
        ["Garden Wing", "x=254 y=26 w=224 h=110"],
      ],
    },
    "vesper-74": {
      name: "Vesper Suite 74",
      location: "Admiralty Crest · Level 74",
      status: "Private Offer",
      price: "$24,200,000",
      area: "5,360 sq ft",
      terrace: "920 sq ft",
      bedrooms: "4 Beds · 4.5 Baths",
      aspect: "Full North Harbour",
      elevation: "301 m above sea level",
      summary:
        "Designed around dusk light and storm drama, pairing fluted black-lacquer entry doors with monolithic basalt stone terraces, spa hammam, and silent circadian lighting.",
      image:
        "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063048_97fd9a70-adbe-46bd-bfce-ec1004f6c7d8.png&w=2000&q=85",
      rooms: [
        ["Entry Gallery", "x=22 y=26 w=138 h=110"],
        ["Living Pavilion", "x=172 y=26 w=306 h=110"],
        ["Loggia Deck", "x=22 y=148 w=456 h=54"],
      ],
    },
    "apex-85": {
      name: "The Apex Observatory",
      location: "Victoria Point · Level 85",
      status: "Available",
      price: "$36,900,000",
      area: "7,950 sq ft",
      terrace: "1,760 sq ft",
      bedrooms: "5 Beds · 6 Baths",
      aspect: "360° Panoramic",
      elevation: "352 m above sea level",
      summary:
        "Uninterrupted skyline geometry spanning both sides of the strait. Includes a cantilevered glass study, private cinema room, butler's service core, and heated lap terrace.",
      image:
        "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063252_b9f2fecf-9be0-485f-842f-3aa6bbc251f2.png&w=2000&q=85",
      rooms: [
        ["Observatory", "x=22 y=26 w=290 h=110"],
        ["Terrace Spine", "x=22 y=148 w=456 h=54"],
        ["Private Wing", "x=324 y=26 w=154 h=110"],
      ],
    },
    "solstice-66": {
      name: "Solstice Residence 66",
      location: "Mid-Levels East · Level 66",
      status: "Available",
      price: "$18,600,000",
      area: "4,480 sq ft",
      terrace: "680 sq ft",
      bedrooms: "3 Beds · 4 Baths",
      aspect: "Harbour & Ridge",
      elevation: "268 m above sea level",
      summary:
        "An intimate lateral residence calibrated for serene solo or couple living, with frameless corner glass, limestone bath suite, and concierge valet arrival beneath the tower.",
      image:
        "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063151_7804d758-a2eb-4499-9b56-8f493edbb206.png&w=2000&q=85",
      rooms: [
        ["Corner Lounge", "x=22 y=26 w=230 h=110"],
        ["Bedroom Suite", "x=264 y=26 w=214 h=110"],
        ["Viewing Rail", "x=22 y=148 w=456 h=54"],
      ],
    },
    "nocturne-91": {
      name: "Nocturne Sky Villa",
      location: "Central Harbourfront · Level 91",
      status: "Reserved",
      price: "$54,000,000",
      area: "11,200 sq ft",
      terrace: "2,940 sq ft",
      bedrooms: "6 Beds · 7.5 Baths",
      aspect: "360° Unobstructed",
      elevation: "392 m above sea level",
      summary:
        "The signature private villa crowning Aurevant's flagship tower, complete with helipad transfer lounge, glass-floored storm deck, art-vault gallery, and dedicated residence manager.",
      image:
        "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261117_063055_ee1debcd-d200-484f-b94f-fad6dcffd4eb.png&w=2000&q=85",
      rooms: [
        ["Grand Hall", "x=22 y=26 w=270 h=110"],
        ["Villa Pool Deck", "x=22 y=148 w=456 h=54"],
        ["Guest Pavilion", "x=304 y=26 w=174 h=110"],
      ],
    },
  };

  // Skyline Homes filter pills
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const filterCards = Array.from(document.querySelectorAll("[data-residence-card]"));
  const filterCount = document.getElementById("filterCount");

  if (filterButtons.length && filterCards.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        filterButtons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        let shown = 0;
        filterCards.forEach((card) => {
          const cats = (card.getAttribute("data-category") || "").split(/\s+/);
          const match = filter === "all" || cats.includes(filter);
          card.style.display = match ? "" : "none";
          if (match) shown += 1;
        });

        if (filterCount) {
          filterCount.textContent = `${shown} ${shown === 1 ? "residence" : "residences"} shown`;
        }
      });
    });
  }

  // Residence detail modal
  const modal = document.getElementById("residenceModal");
  if (modal) {
    const mImg = document.getElementById("modalImg");
    const mBadge = document.getElementById("modalBadge");
    const mLoc = document.getElementById("modalLoc");
    const mName = document.getElementById("modalName");
    const mPrice = document.getElementById("modalPrice");
    const mDesc = document.getElementById("modalDesc");
    const mArea = document.getElementById("modalArea");
    const mTerrace = document.getElementById("modalTerrace");
    const mBeds = document.getElementById("modalBeds");
    const mElev = document.getElementById("modalElev");
    const mAspect = document.getElementById("modalAspect");
    const mSvg = document.getElementById("modalFloorSvg");
    const mCta = document.getElementById("modalEnquireLink");

    const closeModal = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    const openModal = (id) => {
      const data = RESIDENCES[id];
      if (!data) return;

      mImg.src = data.image;
      mImg.alt = data.name;
      mBadge.textContent = data.status;
      mLoc.textContent = data.location;
      mName.textContent = data.name;
      mPrice.textContent = data.price;
      mDesc.textContent = data.summary;
      mArea.textContent = data.area;
      mTerrace.textContent = data.terrace;
      mBeds.textContent = data.bedrooms;
      mElev.textContent = data.elevation;
      mAspect.textContent = data.aspect;
      mCta.href = `enquire.html?residence=${encodeURIComponent(id)}`;

      if (mSvg) {
        const rects = data.rooms
          .map(([label, attrs]) => {
            const x = Number(attrs.match(/x=(\d+)/)[1]);
            const y = Number(attrs.match(/y=(\d+)/)[1]);
            const w = Number(attrs.match(/w=(\d+)/)[1]);
            const h = Number(attrs.match(/h=(\d+)/)[1]);
            const isTerrace = y >= 140;
            return `
              <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"
                fill="${isTerrace ? "rgba(242,184,192,0.08)" : "rgba(145,135,255,0.09)"}"
                stroke="${isTerrace ? "rgba(242,184,192,0.48)" : "rgba(255,255,255,0.34)"}"
                stroke-width="1"/>
              <text x="${x + w / 2}" y="${y + h / 2 + 4}" text-anchor="middle"
                fill="rgba(255,255,255,0.82)" font-family="Inter, sans-serif"
                font-size="11" letter-spacing="1.4">${label.toUpperCase()}</text>
            `;
          })
          .join("");

        mSvg.innerHTML = `
          <rect x="8" y="12" width="484" height="204" rx="8"
            fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.16)" stroke-width="1" stroke-dasharray="4 4"/>
          ${rects}
          <line x1="22" y1="208" x2="478" y2="208" stroke="rgba(242,184,192,0.65)" stroke-width="1.5"/>
        `;
      }

      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    };

    document.querySelectorAll("[data-open-residence]").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn.getAttribute("data-open-residence")));
    });

    modal.querySelectorAll("[data-close-modal]").forEach((btn) => {
      btn.addEventListener("click", closeModal);
    });

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
    });
  }

  // Enquire page pre-fill from ?residence=<id> and interactive summary card
  const enquiryForm = document.getElementById("enquiryForm");
  if (enquiryForm) {
    const resSelect = document.getElementById("residenceSelect");
    const summaryName = document.getElementById("summaryName");
    const summaryPrice = document.getElementById("summaryPrice");
    const summaryLoc = document.getElementById("summaryLoc");
    const summaryArea = document.getElementById("summaryArea");
    const summaryImg = document.getElementById("summaryImg");

    const syncSummary = () => {
      if (!resSelect) return;
      const item = RESIDENCES[resSelect.value];
      if (!item) return;
      if (summaryName) summaryName.textContent = item.name;
      if (summaryPrice) summaryPrice.textContent = item.price;
      if (summaryLoc) summaryLoc.textContent = item.location;
      if (summaryArea) summaryArea.textContent = `${item.area} · ${item.bedrooms}`;
      if (summaryImg) summaryImg.src = item.image;
    };

    const params = new URLSearchParams(window.location.search);
    const requested = params.get("residence");
    if (requested && resSelect && RESIDENCES[requested]) {
      resSelect.value = requested;
    }
    syncSummary();
    if (resSelect) resSelect.addEventListener("change", syncSummary);

    enquiryForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("enqName");
      const modeInput = enquiryForm.querySelector('input[name="viewingMode"]:checked');
      const successBox = document.getElementById("enquirySuccess");
      const successText = document.getElementById("enquirySuccessText");
      const successRef = document.getElementById("enquiryRef");
      const selected = resSelect && RESIDENCES[resSelect.value] ? RESIDENCES[resSelect.value].name : "your selected residence";
      const refNum = `AVR-${Math.floor(100000 + Math.random() * 899999)}`;

      if (successText) {
        const guest = nameInput && nameInput.value.trim() ? nameInput.value.trim() : "Guest";
        const mode = modeInput ? modeInput.value : "Private Viewing";
        successText.textContent = `Thank you, ${guest}. Your senior private client advisor has received your request for ${selected} (${mode}) and will respond within two hours with confidential dossier access and proposed arrival slots.`;
      }
      if (successRef) successRef.textContent = `Reference ${refNum}`;
      enquiryForm.style.display = "none";
      if (successBox) successBox.classList.add("is-visible");
    });
  }

  // Talk To Us contact form
  const contactForm = document.getElementById("contactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const successBox = document.getElementById("contactSuccess");
      const contactRef = document.getElementById("contactRef");
      if (contactRef) {
        contactRef.textContent = `Inquiry ${Math.floor(10000 + Math.random() * 89999)}`;
      }
      contactForm.style.display = "none";
      if (successBox) successBox.classList.add("is-visible");
    });
  }
})();
