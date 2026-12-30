// Current year
const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = new Date().getFullYear();
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isTouchDevice = window.matchMedia("(hover: none) and (pointer: coarse)").matches;

// Scroll progress bar (like a timeline playhead)
const scrollProgress = document.getElementById("scrollProgress");
if (scrollProgress) {
  const updateScrollBar = () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
    scrollProgress.style.width = `${pct}%`;
  };
  window.addEventListener("scroll", updateScrollBar, { passive: true });
  updateScrollBar();
}

// Smooth interactive cursor glow + "WATCH" pill on edit cards
const cursorGlow = document.getElementById("cursorGlow");
const cursorPill = document.getElementById("cursorPill");

if (!isTouchDevice && !prefersReducedMotion && cursorGlow && cursorPill) {
  let mx = window.innerWidth / 2;
  let my = window.innerHeight / 2;
  let gx = mx;
  let gy = my;
  let moved = false;

  document.addEventListener("mousemove", (e) => {
    mx = e.clientX;
    my = e.clientY;
    if (!moved) {
      moved = true;
      cursorGlow.style.opacity = "1";
    }
    cursorPill.style.left = `${mx}px`;
    cursorPill.style.top = `${my}px`;
  });

  document.addEventListener("mouseleave", () => {
    cursorGlow.style.opacity = "0";
    cursorPill.classList.remove("is-active");
  });

  const animateGlow = () => {
    gx += (mx - gx) * 0.1;
    gy += (my - gy) * 0.1;
    cursorGlow.style.transform = `translate(${gx - 170}px, ${gy - 170}px)`;
    requestAnimationFrame(animateGlow);
  };
  requestAnimationFrame(animateGlow);

  document.querySelectorAll(".edit-media").forEach((media) => {
    media.addEventListener("mouseenter", () => cursorPill.classList.add("is-active"));
    media.addEventListener("mouseleave", () => cursorPill.classList.remove("is-active"));
  });
}

// Mobile navigation
const navToggle = document.getElementById("navToggle");
const siteNav = document.getElementById("siteNav");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Scroll reveal with smooth sibling stagger
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((el) => {
  const parent = el.parentElement;
  if (parent) {
    const siblings = Array.from(parent.children).filter((c) => c.classList.contains("reveal"));
    const idx = siblings.indexOf(el);
    if (idx > 0) {
      el.style.setProperty("--reveal-delay", `${Math.min(idx * 90, 360)}ms`);
    }
  }
  revealObserver.observe(el);
});

// Cursor-tracked radial spotlight & subtle 3D tilt on cards
if (!isTouchDevice && !prefersReducedMotion) {
  document.querySelectorAll(".edit-card, .skill-card, .process-step").forEach((card) => {
    const isEdit = card.classList.contains("edit-card");
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty("--mx", `${x}px`);
      card.style.setProperty("--my", `${y}px`);

      if (isEdit) {
        const rotateY = ((x / rect.width) - 0.5) * 6;
        const rotateX = ((y / rect.height) - 0.5) * -5;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
      }
    });

    card.addEventListener("mouseleave", () => {
      if (isEdit) {
        card.style.transform = "";
      }
    });
  });

  // Hero cinema frame subtle 3D tilt
  const heroFrame = document.getElementById("heroFrame");
  if (heroFrame) {
    heroFrame.addEventListener("mousemove", (e) => {
      const rect = heroFrame.getBoundingClientRect();
      const rotateY = (((e.clientX - rect.left) / rect.width) - 0.5) * 7;
      const rotateX = (((e.clientY - rect.top) / rect.height) - 0.5) * -5;
      heroFrame.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    heroFrame.addEventListener("mouseleave", () => {
      heroFrame.style.transform = "";
    });
  }

  // Magnetic pull on primary buttons
  document.querySelectorAll(".btn--primary").forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const dx = (e.clientX - rect.left - rect.width / 2) * 0.14;
      const dy = (e.clientY - rect.top - rect.height / 2) * 0.18;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "";
    });
  });
}

// Portfolio filter tabs
const filterBtns = document.querySelectorAll(".filter-btn");
const editCards = document.querySelectorAll(".edit-card");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    filterBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });

    editCards.forEach((card) => {
      const categories = (card.dataset.category || "").split(" ");
      const visible = filter === "all" || categories.includes(filter);
      card.classList.toggle("is-filtered-out", !visible);
    });
  });
});

// Before / After CC slider + live preset switcher
const ccSlider = document.getElementById("ccSlider");
const ccRange = document.getElementById("ccRange");
const gradedScene = document.querySelector(".cc-scene--graded");
const presetBtns = document.querySelectorAll(".cc-preset-btn");

if (ccSlider && ccRange) {
  const updateSplit = () => {
    ccSlider.style.setProperty("--split", `${ccRange.value}%`);
  };
  ccRange.addEventListener("input", updateSplit);
  updateSplit();
}

if (gradedScene && presetBtns.length) {
  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const grade = btn.dataset.grade;
      presetBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
      gradedScene.classList.remove("grade-teal", "grade-cinema", "grade-vintage");
      if (grade !== "warm") {
        gradedScene.classList.add(`grade-${grade}`);
      }
    });
  });
}

// Auto-activate hero & card videos when assets/edit-*.mp4 exist
const heroVideo = document.getElementById("heroVideo");
const heroPlaceholder = document.getElementById("heroPlaceholder");
const heroPlayBtn = document.getElementById("heroPlayBtn");
const heroMuteBtn = document.getElementById("heroMuteBtn");
const heroTime = document.getElementById("heroTime");
const heroProgressFill = document.getElementById("heroProgressFill");

const formatTime = (secs) => {
  const s = Math.floor(secs || 0);
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
};

if (heroVideo && heroPlaceholder) {
  const revealHero = () => {
    heroVideo.classList.add("is-ready");
    heroPlaceholder.classList.add("is-hidden");
    heroVideo.play().catch(() => {});
  };
  if (heroVideo.readyState >= 2) {
    revealHero();
  } else {
    heroVideo.addEventListener("loadeddata", revealHero, { once: true });
  }

  heroVideo.addEventListener("timeupdate", () => {
    if (heroTime) heroTime.textContent = formatTime(heroVideo.currentTime);
    if (heroProgressFill && heroVideo.duration) {
      heroProgressFill.style.width = `${(heroVideo.currentTime / heroVideo.duration) * 100}%`;
    }
  });

  if (heroPlayBtn) {
    heroPlayBtn.addEventListener("click", () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
        heroPlayBtn.textContent = "❚❚";
      } else {
        heroVideo.pause();
        heroPlayBtn.textContent = "▶";
      }
    });
  }

  if (heroMuteBtn) {
    heroMuteBtn.addEventListener("click", () => {
      heroVideo.muted = !heroVideo.muted;
      heroMuteBtn.textContent = heroVideo.muted ? "🔇" : "🔊";
    });
  }
}

document.querySelectorAll(".edit-media").forEach((cardBtn) => {
  const video = cardBtn.querySelector(".edit-video");
  const poster = cardBtn.querySelector(".edit-poster");
  if (!video || !poster) return;

  let ready = false;
  const markReady = () => {
    ready = true;
    video.classList.add("is-ready");
    poster.classList.add("is-hidden");
  };

  if (video.readyState >= 2) {
    markReady();
  } else {
    video.addEventListener("loadeddata", markReady, { once: true });
  }

  cardBtn.addEventListener("mouseenter", () => {
    if (ready) video.play().catch(() => {});
  });

  cardBtn.addEventListener("mouseleave", () => {
    if (ready) {
      video.pause();
      video.currentTime = 0;
    }
  });
});

// Lightbox Video Modal
const videoModal = document.getElementById("videoModal");
const modalBackdrop = document.getElementById("modalBackdrop");
const modalClose = document.getElementById("modalClose");
const modalVideo = document.getElementById("modalVideo");
const modalEmpty = document.getElementById("modalEmpty");
const modalTitle = document.getElementById("modalTitle");
const modalMeta = document.getElementById("modalMeta");
const modalExpectedPath = document.getElementById("modalExpectedPath");

function openModal({ src, title, meta }) {
  if (!videoModal || !modalVideo || !modalEmpty) return;

  modalTitle.textContent = title;
  modalMeta.textContent = meta;
  modalExpectedPath.textContent = src;

  modalEmpty.hidden = true;
  modalVideo.hidden = false;
  modalVideo.src = src;
  modalVideo.load();

  modalVideo.onerror = () => {
    modalVideo.hidden = true;
    modalEmpty.hidden = false;
  };

  modalVideo.onloadeddata = () => {
    modalEmpty.hidden = true;
    modalVideo.hidden = false;
    modalVideo.play().catch(() => {});
  };

  videoModal.hidden = false;
  videoModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  if (!videoModal || !modalVideo) return;
  modalVideo.pause();
  modalVideo.removeAttribute("src");
  modalVideo.load();
  videoModal.hidden = true;
  videoModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

document.querySelectorAll(".edit-media").forEach((btn) => {
  btn.addEventListener("click", () => {
    openModal({
      src: btn.dataset.video,
      title: btn.dataset.title,
      meta: btn.dataset.meta,
    });
  });
});

if (modalClose) modalClose.addEventListener("click", closeModal);
if (modalBackdrop) modalBackdrop.addEventListener("click", closeModal);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && videoModal && !videoModal.hidden) {
    closeModal();
  }
});

// Copy Fiverr handle with toast
const copyHandleBtn = document.getElementById("copyHandleBtn");
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 2200);
}

if (copyHandleBtn) {
  copyHandleBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("@sathwiksikha");
      showToast("Copied @sathwiksikha");
    } catch {
      showToast("Handle: @sathwiksikha");
    }
  });
}
