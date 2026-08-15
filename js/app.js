/* ===== Swarm Choreography Builder — App Logic ===== */

const STORAGE_SELECTED = "scb_selected_shapes";
const STORAGE_PLACEMENTS = "scb_placements";
const MAX_SELECT = 5;
const SLOT_TIMES = ["0:00", "0:30", "1:00", "1:30", "2:00"];

function getSelected() {
  try { return JSON.parse(localStorage.getItem(STORAGE_SELECTED)) || []; }
  catch (e) { return []; }
}
function setSelected(arr) {
  localStorage.setItem(STORAGE_SELECTED, JSON.stringify(arr));
}
function getPlacements() {
  try {
    const p = JSON.parse(localStorage.getItem(STORAGE_PLACEMENTS));
    return p || [null, null, null, null, null];
  } catch (e) { return [null, null, null, null, null]; }
}
function setPlacements(arr) {
  localStorage.setItem(STORAGE_PLACEMENTS, JSON.stringify(arr));
}
function resetShow() {
  localStorage.removeItem(STORAGE_SELECTED);
  localStorage.removeItem(STORAGE_PLACEMENTS);
}

/* ---------- Choose Your Shapes page ---------- */
function initShapesPage() {
  const cards = Array.from(document.querySelectorAll(".shape-card"));
  const nextBtn = document.getElementById("nextBtn");
  const hint = document.getElementById("selectionHint");
  let selected = getSelected();

  function render() {
    cards.forEach(card => {
      const id = card.dataset.shapeId;
      const isSelected = selected.includes(id);
      card.classList.toggle("selected", isSelected);
      card.setAttribute("aria-pressed", isSelected ? "true" : "false");
      card.disabled = !isSelected && selected.length >= MAX_SELECT;
    });
    nextBtn.disabled = selected.length === 0;
    if (hint) {
      hint.textContent = hint.dataset.template.replace("{n}", selected.length).replace("{max}", MAX_SELECT);
    }
  }

  cards.forEach(card => {
    card.addEventListener("click", () => {
      const id = card.dataset.shapeId;
      if (selected.includes(id)) {
        selected = selected.filter(s => s !== id);
      } else if (selected.length < MAX_SELECT) {
        selected.push(id);
      }
      setSelected(selected);
      render();
    });
  });

  render();

  nextBtn.addEventListener("click", () => {
    if (selected.length === 0) return;
    // Reset any old placements when a fresh selection is made
    setPlacements(new Array(5).fill(null));
    window.location.href = "timeline.html";
  });
}

/* ---------- Timeline page ---------- */
function initTimelinePage(shapeMeta) {
  const selected = getSelected();
  let placements = getPlacements();

  // If a shape id in placements no longer exists in selected, drop it (fresh selection safety)
  placements = placements.map(id => (id && selected.includes(id) ? id : null));
  setPlacements(placements);

  const paletteEl = document.getElementById("palette");
  const slotsEl = document.getElementById("timelineSlots");
  const previewEl = document.getElementById("previewArea");
  const playBtn = document.getElementById("playBtn");
  const emptyNote = document.getElementById("paletteEmptyNote");

  let armedId = null;

  function availableShapes() {
    return selected.filter(id => !placements.includes(id));
  }

  function renderPreview() {
    // Keep the timeline preview area intentionally blank on the timeline page.
    // Show the default empty panel text so the preview stays as a static blue panel.
    previewEl.innerHTML = `<div class="preview-empty">${previewEl.dataset.emptyText}</div>`;
  }

  function renderPalette() {
    const avail = availableShapes();
    paletteEl.innerHTML = "";
    if (avail.length === 0 && selected.length > 0) {
      emptyNote.style.display = "block";
      emptyNote.textContent = emptyNote.dataset.allPlacedText;
    } else if (selected.length === 0) {
      emptyNote.style.display = "block";
      emptyNote.textContent = emptyNote.dataset.noneSelectedText;
    } else {
      emptyNote.style.display = "none";
    }
    avail.forEach(id => {
      const meta = shapeMeta[id];
      const btn = document.createElement("button");
      btn.className = "palette-item" + (armedId === id ? " armed" : "");
      btn.setAttribute("aria-label", meta.label);
      btn.innerHTML = `<img src="../img/${id}.jpg" alt="${meta.label}">`;
      btn.addEventListener("click", () => {
        armedId = (armedId === id) ? null : id;
        renderPalette();
      });
      paletteEl.appendChild(btn);
    });
  }

  function renderSlots() {
    const previous = renderSlots._prev || [null, null, null, null, null];
    slotsEl.innerHTML = "";
    placements.forEach((id, i) => {
      const btn = document.createElement("button");
      btn.className = "timeline-slot";
      const iconWrap = document.createElement("div");
      iconWrap.className = "slot-icon" + (id ? "" : " empty");
      if (id) {
        iconWrap.innerHTML = `<img src="../img/${id}.jpg" alt="${shapeMeta[id].label}">`;
        // if this slot was just placed, animate it
        if (previous[i] !== id) {
          iconWrap.classList.add('placed');
          setTimeout(() => iconWrap.classList.remove('placed'), 700);
        }
      }
      btn.appendChild(iconWrap);
      btn.addEventListener("click", () => {
        if (id) {
          // Tapping a filled slot clears it back to the palette
          placements[i] = null;
          setPlacements(placements);
          renderAll();
          return;
        }
        if (armedId) {
          placements[i] = armedId;
          armedId = null;
          setPlacements(placements);
          renderAll();
        }
      });
      slotsEl.appendChild(btn);
    });
    playBtn.disabled = placements.filter(Boolean).length === 0;
    renderSlots._prev = placements.slice();
  }

  function renderAll() {
    renderPalette();
    renderSlots();
    renderPreview();
  }

  renderAll();

  playBtn.addEventListener("click", () => {
    if (placements.filter(Boolean).length === 0) return;
    window.location.href = "playback.html";
  });
}

/* ---------- Playback page ---------- */
function initPlaybackPage(shapeMeta) {
  const placements = getPlacements();
  const slotsEl = document.getElementById("timelineSlots");
  const previewEl = document.getElementById("previewArea");
  // render static slot icons
  slotsEl.innerHTML = "";
  placements.forEach(id => {
    const wrap = document.createElement("div");
    wrap.className = "timeline-slot";
    const iconWrap = document.createElement("div");
    iconWrap.className = "slot-icon" + (id ? "" : " empty");
    if (id) {
      iconWrap.innerHTML = `<img src="../img/${id}.jpg" alt="${shapeMeta[id].label}">`;
    }
    wrap.appendChild(iconWrap);
    slotsEl.appendChild(wrap);
  });

  // preview image
  const placedCount = placements.filter(Boolean).length;
  if (placedCount >= 2) {
    previewEl.innerHTML = `<img class="preview-image visible" src="../img/transition.jpg" alt="Show playing">`;
  } else if (placedCount === 1) {
    const id = placements.find(Boolean);
    previewEl.innerHTML = `<img class="preview-image visible" src="../img/${id}.jpg" alt="${id} preview">`;
  }

  // add or reuse playhead element and animate it across the timeline
  const trackWrap = document.querySelector('.timeline-track-wrap');
  let playhead = trackWrap && trackWrap.querySelector('.timeline-playhead');
  if (!playhead && trackWrap) {
    playhead = document.createElement('div');
    playhead.className = 'timeline-playhead';
    trackWrap.appendChild(playhead);
  }

  // animate playhead left from 0% to 100% matching progress bar (duration 8000ms)
  const duration = 8000;
  if (playhead) {
    playhead.style.left = '0%';
    const start = performance.now();
    function step(ts) {
      const t = Math.min(1, (ts - start) / duration);
      playhead.style.left = (t * 100) + '%';
      if (t < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // add a small pulse to each placed slot sequentially during playback
  const placedIndexes = placements.map((id, i) => id ? i : -1).filter(i => i >= 0);
  if (placedIndexes.length > 0) {
    const slotEls = Array.from(slotsEl.querySelectorAll('.slot-icon'));
    const stepTime = Math.max(600, Math.floor(duration / Math.max(1, placedIndexes.length)));
    placedIndexes.forEach((slotIdx, k) => {
      setTimeout(() => {
        const el = slotEls[slotIdx];
        if (el) {
          el.classList.add('pulse');
          setTimeout(() => el.classList.remove('pulse'), 900);
        }
      }, k * stepTime + 200);
    });
  }
}

/* ---------- Result page ---------- */
function initResultPage() {
  const returnBtn = document.getElementById("returnHomeBtn");
  if (returnBtn) {
    returnBtn.addEventListener("click", (e) => {
      resetShow();
    });
  }
}

/* ---------- Home carousel ---------- */
function initHomeCarousel() {
  const stage = document.querySelector('.hero-stage');
  if (!stage) return;
  const images = (stage.dataset.images || '').split(',').map(s => s.trim()).filter(Boolean);
  if (images.length === 0) return;

  const leftEl = stage.querySelector('.hero-side-card.left');
  const centerEl = stage.querySelector('.hero-center-card');
  const rightEl = stage.querySelector('.hero-side-card.right');
  const prevBtn = stage.querySelector('.carousel-prev');
  const nextBtn = stage.querySelector('.carousel-next');
  const indicatorsWrap = stage.querySelector('.carousel-indicators');

  let index = 0;
  let autoplayId = null;
  let isPaused = false;

  function updateCards() {
    const leftIdx = (index - 1 + images.length) % images.length;
    const rightIdx = (index + 1) % images.length;
    if (leftEl) leftEl.querySelector('img').src = `../img/${images[leftIdx]}.jpg`;
    if (leftEl) leftEl.querySelector('img').alt = images[leftIdx];
    if (centerEl) {
      const cimg = centerEl.querySelector('img');
      // apply a subtle pop/fade when center image changes
      if (cimg) {
        cimg.src = `../img/${images[index]}.jpg`;
        cimg.alt = images[index];
        centerEl.classList.add('animate-pop');
        setTimeout(() => centerEl.classList.remove('animate-pop'), 480);
      }
    }
    if (rightEl) rightEl.querySelector('img').src = `../img/${images[rightIdx]}.jpg`;
    if (rightEl) rightEl.querySelector('img').alt = images[rightIdx];
    // indicators
    if (indicatorsWrap) {
      indicatorsWrap.innerHTML = '';
      images.forEach((img, i) => {
        const btn = document.createElement('button');
        btn.className = i === index ? 'active' : '';
        btn.addEventListener('click', () => { index = i; updateCards(); restartAutoplay(); });
        indicatorsWrap.appendChild(btn);
      });
    }
  }

  function next() { index = (index + 1) % images.length; updateCards(); }
  function prev() { index = (index - 1 + images.length) % images.length; updateCards(); }

  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); restartAutoplay(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); restartAutoplay(); });

  // make stage focusable for keyboard control
  if (!stage.hasAttribute('tabindex')) stage.setAttribute('tabindex', '0');
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { prev(); restartAutoplay(); }
    if (e.key === 'ArrowRight') { next(); restartAutoplay(); }
  });

  // preload neighbors for smoother transitions
  function preloadFor(i) {
    const img = new Image(); img.src = `../img/${images[(i+1)%images.length]}.jpg`;
    const img2 = new Image(); img2.src = `../img/${images[(i-1+images.length)%images.length]}.jpg`;
  }

  // touch swipe support
  let touchStartX = 0;
  stage.addEventListener('touchstart', (e) => { touchStartX = e.touches[0].clientX; stage.classList.add('dragging'); });
  stage.addEventListener('touchend', (e) => {
    const dx = (e.changedTouches[0].clientX - touchStartX);
    stage.classList.remove('dragging');
    if (Math.abs(dx) > 40) {
      if (dx < 0) next(); else prev();
      restartAutoplay();
    }
  });

  // pause on hover / focus
  stage.addEventListener('mouseenter', () => { isPaused = true; stopAutoplay(); });
  stage.addEventListener('mouseleave', () => { isPaused = false; restartAutoplay(); });

  function startAutoplay() {
    if (autoplayId) return;
    autoplayId = setInterval(() => { if (!isPaused) next(); }, 4200);
  }
  function stopAutoplay() { if (autoplayId) { clearInterval(autoplayId); autoplayId = null; } }
  function restartAutoplay() { stopAutoplay(); startAutoplay(); }

  updateCards();
  preloadFor(index);
  startAutoplay();
}

// Auto-initialize on DOMContentLoaded for pages without inline init
document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.hero-stage')) initHomeCarousel();
});
