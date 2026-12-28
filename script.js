/**
 * ============================================================================
 * PORTAL INFORMASI PENULIS — INKVENTURE S01 (RANAH MENULIS)
 * Interactive Features & Admin Configuration Binding
 * ============================================================================
 */

(function () {
  "use strict";

  const config = window.PORTAL_CONFIG || {};

  // Helper: Format Rupiah
  function formatRupiah(amount) {
    const num = Number(amount) || 0;
    return "Rp" + num.toLocaleString("id-ID");
  }

  // Helper: Safe localStorage
  const storage = {
    get(key, fallback) {
      try {
        const raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_) {
        return fallback;
      }
    },
    set(key, value) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch (_) {
        // Ignore quota / private mode errors
      }
    }
  };

  // Helper: Escape HTML for safe dynamic rendering
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ==========================================================================
     1. EXTERNAL LINK MANAGEMENT & PROGRAM BINDINGS
     ========================================================================== */
  function initConfigBindings() {
    const links = config.links || {};
    const program = config.program || {};

    // Bind deadline text if configured
    if (program.deadlineNaskah) {
      document.querySelectorAll('[data-bind="deadlineNaskah"]').forEach((el) => {
        el.textContent = program.deadlineNaskah;
      });
    }

    // Bind all centralized external/internal CTA links
    document.querySelectorAll("[data-config-link]").forEach((anchor) => {
      const key = anchor.getAttribute("data-config-link");
      const url = links[key];
      if (!url) return;

      anchor.setAttribute("href", url);

      const isInternalHash = url.startsWith("#");
      if (isInternalHash) {
        anchor.removeAttribute("target");
        anchor.removeAttribute("rel");
      } else {
        anchor.setAttribute("target", "_blank");
        anchor.setAttribute("rel", "noopener noreferrer");
      }
    });
  }

  /* ==========================================================================
     2. MANUSCRIPT FORMAT SPECS & COPY FILE NAMING
     ========================================================================== */
  function initManuscriptSpecs() {
    const specs = config.manuscriptSpecs || {};

    const namingTarget = document.getElementById("spec-file-naming");
    if (namingTarget && specs.fileNamingFormat) {
      namingTarget.textContent = specs.fileNamingFormat;
    }

    const techListEl = document.getElementById("technical-specs-list");
    if (techListEl && Array.isArray(specs.additionalTechnicalNotes)) {
      techListEl.innerHTML = specs.additionalTechnicalNotes
        .map(
          (row) => `
          <div class="admin-spec-row">
            <dt class="admin-spec-dt">${escapeHtml(row.label)}</dt>
            <dd class="admin-spec-dd">${escapeHtml(row.value)}</dd>
          </div>
        `
        )
        .join("");
    }

    // Copy file naming button
    const copyBtn = document.getElementById("copy-naming-btn");
    const namingEl = document.getElementById("spec-file-naming");
    if (copyBtn && namingEl) {
      copyBtn.addEventListener("click", () => {
        const rawText = (namingEl.textContent || "").split("(")[0].trim();
        const textToCopy = rawText || "NAMA PENULIS_JUDUL NASKAH.docx";

        const onCopied = () => {
          const original = copyBtn.innerHTML;
          copyBtn.textContent = "Tersalin";
          window.setTimeout(() => {
            copyBtn.innerHTML = original;
          }, 1800);
        };

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).then(onCopied).catch(() => {});
        } else {
          const textarea = document.createElement("textarea");
          textarea.value = textToCopy;
          textarea.style.position = "fixed";
          textarea.style.opacity = "0";
          document.body.appendChild(textarea);
          textarea.select();
          try {
            document.execCommand("copy");
            onCopied();
          } catch (_) {}
          document.body.removeChild(textarea);
        }
      });
    }
  }

  /* ==========================================================================
     4. INTERACTIVE CHECKLISTS (ROADMAP 9 STEPS + PRE-SUBMIT 6 ITEMS)
     ========================================================================== */
  function initChecklists() {
    // A. Roadmap Checklist
    const ROADMAP_KEY = "inkventure_s01_roadmap_v1";
    const roadmapBoxes = Array.from(document.querySelectorAll(".roadmap-checkbox"));
    const roadmapText = document.getElementById("roadmap-progress-text");
    const roadmapFill = document.getElementById("roadmap-progress-fill");
    const roadmapBar = document.getElementById("roadmap-progressbar");
    const roadmapReset = document.getElementById("roadmap-reset-btn");

    if (roadmapBoxes.length > 0) {
      const savedSteps = new Set(storage.get(ROADMAP_KEY, []));

      function updateRoadmapUI() {
        const total = roadmapBoxes.length;
        let completed = 0;

        roadmapBoxes.forEach((box) => {
          const card = box.closest(".roadmap-card");
          if (box.checked) {
            completed += 1;
            if (card) card.classList.add("is-checked");
          } else if (card) {
            card.classList.remove("is-checked");
          }
        });

        const pct = Math.round((completed / total) * 100);
        if (roadmapText) roadmapText.textContent = `${completed} / ${total} Selesai`;
        if (roadmapFill) roadmapFill.style.width = `${pct}%`;
        if (roadmapBar) roadmapBar.setAttribute("aria-valuenow", String(completed));
      }

      roadmapBoxes.forEach((box) => {
        box.checked = savedSteps.has(box.value);
        box.addEventListener("change", () => {
          const checkedValues = roadmapBoxes.filter((b) => b.checked).map((b) => b.value);
          storage.set(ROADMAP_KEY, checkedValues);
          updateRoadmapUI();
        });
      });

      if (roadmapReset) {
        roadmapReset.addEventListener("click", () => {
          roadmapBoxes.forEach((b) => {
            b.checked = false;
          });
          storage.set(ROADMAP_KEY, []);
          updateRoadmapUI();
        });
      }

      updateRoadmapUI();
    }

    // B. Pre-Submission Checklist
    const PRESUBMIT_KEY = "inkventure_s01_presubmit_v1";
    const presubmitBoxes = Array.from(document.querySelectorAll(".presubmit-checkbox"));
    const presubmitCount = document.getElementById("presubmit-count");
    const presubmitStatus = document.getElementById("presubmit-status");

    if (presubmitBoxes.length > 0) {
      const savedChecks = new Set(storage.get(PRESUBMIT_KEY, []));

      function updatePresubmitUI() {
        const total = presubmitBoxes.length;
        let checked = 0;

        presubmitBoxes.forEach((box) => {
          const row = box.closest(".check-row");
          if (box.checked) {
            checked += 1;
            if (row) row.classList.add("is-checked");
          } else if (row) {
            row.classList.remove("is-checked");
          }
        });

        if (presubmitCount) presubmitCount.textContent = `${checked} / ${total}`;
        if (presubmitStatus) {
          if (checked === total) {
            presubmitStatus.textContent =
              "Seluruh 6 poin pemeriksaan telah lengkap. Naskahmu siap dikirim melalui kanal pengumpulan resmi admin.";
            presubmitStatus.classList.add("is-complete");
          } else {
            presubmitStatus.textContent =
              "Centang seluruh poin di atas untuk memastikan naskahmu benar-benar siap dikirim.";
            presubmitStatus.classList.remove("is-complete");
          }
        }
      }

      presubmitBoxes.forEach((box) => {
        box.checked = savedChecks.has(box.value);
        box.addEventListener("change", () => {
          const active = presubmitBoxes.filter((b) => b.checked).map((b) => b.value);
          storage.set(PRESUBMIT_KEY, active);
          updatePresubmitUI();
        });
      });

      updatePresubmitUI();
    }
  }

  /* ==========================================================================
     5. TIMELINE PROGRAM RENDERER
     ========================================================================== */
  function initTimeline() {
    const container = document.getElementById("timeline-container");
    if (!container) return;

    const stages = Array.isArray(config.timeline) ? config.timeline : [];
    container.innerHTML = stages
      .map((item) => {
        const classes = ["v-timeline-item"];
        if (item.status === "completed") classes.push("is-completed");
        if (item.highlight) classes.push("is-highlight");

        return `
          <li class="${classes.join(" ")}">
            <span class="v-timeline-dot" aria-hidden="true"></span>
            <div class="v-timeline-top">
              <div class="v-timeline-title-wrap">
                <span class="v-timeline-step">${escapeHtml(item.step)}</span>
                <h3 class="v-timeline-title">${escapeHtml(item.title)}</h3>
              </div>
              <span class="v-timeline-date">${escapeHtml(item.date)}</span>
            </div>
            <p class="v-timeline-desc">${escapeHtml(item.description)}</p>
          </li>
        `;
      })
      .join("");
  }

  /* ==========================================================================
     5. INTERACTIVE ROYALTY SIMULATOR (Fee = Persentase x Rp84.900)
     ========================================================================== */
  function initRoyaltySimulator() {
    const rangeEl = document.getElementById("royalty-qty-range");
    const inputEl = document.getElementById("royalty-qty-input");
    const tierNameEl = document.getElementById("sim-tier-name");
    const tierRateEl = document.getElementById("sim-tier-rate");
    const totalEl = document.getElementById("sim-total-royalty");
    const breakdownEl = document.getElementById("sim-formula-breakdown");
    const bonusEl = document.getElementById("sim-tier-bonus");
    const presetBtns = Array.from(document.querySelectorAll("[data-preset-qty]"));

    if (!rangeEl || !inputEl) return;

    const BOOK_PRICE = (config.program && config.program.bookPrice) || 84900;

    function getTier(qty) {
      if (qty >= 55) {
        return {
          name: "Tingkat 5 (55 Buku ke Atas)",
          rate: 0.25,
          rateLabel: "25%",
          bonus:
            "Gratis 4 buku dan seluruh bonus tingkat sebelumnya (sertifikat digital, bookmark, gantungan kunci, serta foto quotes)."
        };
      }
      if (qty >= 26) {
        return {
          name: "Tingkat 4 (26–54 Buku)",
          rate: 0.2,
          rateLabel: "20%",
          bonus:
            "Gratis 3 buku dan seluruh bonus tingkat sebelumnya (sertifikat digital, bookmark, gantungan kunci, foto quotes)."
        };
      }
      if (qty >= 13) {
        return {
          name: "Tingkat 3 (13–25 Buku)",
          rate: 0.15,
          rateLabel: "15%",
          bonus:
            "Gratis 2 buku dan seluruh bonus tingkat sebelumnya (sertifikat digital, bookmark, gantungan kunci, foto quotes)."
        };
      }
      if (qty >= 6) {
        return {
          name: "Tingkat 2 (6–12 Buku)",
          rate: 0.1,
          rateLabel: "10%",
          bonus:
            "Gratis 1 buku, sertifikat digital, bookmark, gantungan kunci, dan foto quotes."
        };
      }
      return {
        name: "Tingkat 1 (1–5 Buku)",
        rate: 0.05,
        rateLabel: "5%",
        bonus: "Sertifikat digital dan bookmark."
      };
    }

    function updateSimulator(rawQty) {
      const qty = Math.max(1, Math.min(999, parseInt(rawQty, 10) || 1));
      const tier = getTier(qty);
      const perBook = Math.round(tier.rate * BOOK_PRICE);
      const authorPrice = BOOK_PRICE - perBook;
      const totalRoyalty = perBook * qty;

      inputEl.value = String(qty);
      rangeEl.value = String(Math.min(75, qty));

      if (tierNameEl) tierNameEl.textContent = tier.name;
      if (tierRateEl) tierRateEl.textContent = `Fee ${tier.rateLabel}`;
      if (totalEl) totalEl.textContent = formatRupiah(totalRoyalty);
      if (breakdownEl) {
        breakdownEl.textContent = `${qty} buku × ${formatRupiah(perBook)} • Harga ke penulis: ${formatRupiah(authorPrice)}/buku`;
      }
      if (bonusEl) bonusEl.textContent = tier.bonus;

      presetBtns.forEach((btn) => {
        const presetVal = parseInt(btn.getAttribute("data-preset-qty"), 10);
        btn.classList.toggle("is-active", presetVal === qty);
      });
    }

    rangeEl.addEventListener("input", () => updateSimulator(rangeEl.value));
    inputEl.addEventListener("input", () => {
      if (inputEl.value !== "") updateSimulator(inputEl.value);
    });
    inputEl.addEventListener("blur", () => updateSimulator(inputEl.value));

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-preset-qty");
        updateSimulator(val);
      });
    });

    updateSimulator(10);
  }

  /* ==========================================================================
     7. FAQ ACCORDION, LIVE SEARCH & CATEGORY FILTER
     ========================================================================== */
  function initFaq() {
    const container = document.getElementById("faq-container");
    const searchInput = document.getElementById("faq-search-input");
    const clearBtn = document.getElementById("faq-clear-btn");
    const catFilters = document.getElementById("faq-category-filters");
    const emptySearch = document.getElementById("faq-empty-search");

    if (!container) return;

    let activeCategory = "Tentang Program";

    // Accordion toggle
    container.addEventListener("click", (e) => {
      const trigger = e.target.closest(".faq-trigger");
      if (!trigger) return;

      const item = trigger.closest(".faq-item");
      const panel = item ? item.querySelector(".faq-panel") : null;
      if (!item || !panel) return;

      const isOpen = trigger.getAttribute("aria-expanded") === "true";

      // Close sibling open items for clean reading
      container.querySelectorAll(".faq-item.is-open").forEach((otherItem) => {
        if (otherItem !== item) {
          otherItem.classList.remove("is-open");
          const otherBtn = otherItem.querySelector(".faq-trigger");
          const otherPanel = otherItem.querySelector(".faq-panel");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      trigger.setAttribute("aria-expanded", String(!isOpen));
      panel.hidden = isOpen;
      item.classList.toggle("is-open", !isOpen);
    });

    function applyFaqFilter() {
      const query = (searchInput ? searchInput.value : "").toLowerCase().trim();
      if (clearBtn) clearBtn.hidden = query.length === 0;

      let visibleItemsCount = 0;

      container.querySelectorAll(".faq-group").forEach((group) => {
        const groupName = group.getAttribute("data-faq-group") || "";
        // When user types a search query, search across ALL categories automatically
        const categoryMatches =
          query.length > 0 || activeCategory === "Semua" || groupName === activeCategory;

        if (!categoryMatches) {
          group.hidden = true;
          return;
        }

        let groupVisibleCount = 0;
        group.querySelectorAll(".faq-item").forEach((item) => {
          const text = item.textContent.toLowerCase();
          const keywords = (item.getAttribute("data-keywords") || "").toLowerCase();
          const matchesQuery = !query || text.includes(query) || keywords.includes(query);

          item.hidden = !matchesQuery;
          if (matchesQuery) {
            groupVisibleCount += 1;
            visibleItemsCount += 1;
          }
        });

        group.hidden = groupVisibleCount === 0;
      });

      if (emptySearch) {
        emptySearch.hidden = visibleItemsCount > 0;
      }
    }

    if (searchInput) {
      searchInput.addEventListener("input", applyFaqFilter);
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        applyFaqFilter();
        searchInput.focus();
      });
    }

    if (catFilters) {
      catFilters.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-faq-cat]");
        if (!btn) return;
        activeCategory = btn.getAttribute("data-faq-cat") || "Semua";
        catFilters.querySelectorAll(".filter-pill").forEach((p) => {
          p.classList.toggle("is-active", p === btn);
        });
        applyFaqFilter();
      });
    }

    // Initialize default tab view
    applyFaqFilter();
  }

  /* ==========================================================================
     9. NAVIGATION, STICKY HEADER, PROGRESS BAR & ACTIVE SECTION STATE
     ========================================================================== */
  function initNavigationAndScroll() {
    const header = document.getElementById("site-header");
    const progressBar = document.getElementById("reading-progress");
    const mobileToggle = document.getElementById("mobile-menu-toggle");
    const mobileMenu = document.getElementById("mobile-menu");
    const floatingTopBtn = document.getElementById("floating-top-btn");

    function closeMobileMenu() {
      if (!mobileToggle || !mobileMenu) return;
      mobileToggle.setAttribute("aria-expanded", "false");
      mobileMenu.hidden = true;
    }

    if (mobileToggle && mobileMenu) {
      mobileToggle.addEventListener("click", () => {
        const expanded = mobileToggle.getAttribute("aria-expanded") === "true";
        mobileToggle.setAttribute("aria-expanded", String(!expanded));
        mobileMenu.hidden = expanded;
      });

      mobileMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", closeMobileMenu);
      });

      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeMobileMenu();
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth >= 1140) closeMobileMenu();
      });
    }

    if (floatingTopBtn) {
      floatingTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    // Reading Progress & Header Shadow
    function onScroll() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

      if (progressBar) {
        progressBar.style.width = `${pct}%`;
      }
      if (header) {
        header.classList.toggle("is-scrolled", scrollTop > 8);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Active Navigation State via Scroll Spy
    const sections = Array.from(document.querySelectorAll("[data-section]"));
    const desktopLinks = Array.from(document.querySelectorAll(".nav-desktop .nav-link"));
    const mobileLinks = Array.from(document.querySelectorAll(".mobile-nav-link"));

    // Map secondary sections without top-bar desktop tab to their parent desktop tab
    const desktopFallbackMap = {
      etika: "format"
    };

    function updateActiveSection() {
      const offset = 130;
      let currentId = "beranda";

      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= offset) {
          currentId = sec.id;
        }
      }

      const desktopId = desktopFallbackMap[currentId] || currentId;

      desktopLinks.forEach((link) => {
        const target = link.getAttribute("data-nav-section");
        link.classList.toggle("is-active", target === desktopId);
      });

      mobileLinks.forEach((link) => {
        const target = link.getAttribute("data-nav-section");
        link.classList.toggle("is-active", target === currentId);
      });
    }

    window.addEventListener("scroll", updateActiveSection, { passive: true });
    updateActiveSection();
  }

  /* ==========================================================================
     BOOTSTRAP
     ========================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initConfigBindings();
    initManuscriptSpecs();
    initChecklists();
    initTimeline();
    initRoyaltySimulator();
    initFaq();
    initNavigationAndScroll();
  });
})();
