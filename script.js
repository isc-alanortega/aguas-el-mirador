document.addEventListener('DOMContentLoaded', () => {
  // 1. Canvas de burbujas reactivas a la velocidad del scroll
  const canvas = document.getElementById('bubbleCanvas');
  const ctx = canvas.getContext('2d');
  let bubbles = [];
  let scrollVelocity = 0;
  let lastScrollY = window.scrollY;

  const resizeCanvas = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const colors = ['rgba(247, 142, 30, 0.22)', 'rgba(118, 184, 42, 0.22)', 'rgba(149, 214, 58, 0.25)'];
  for (let i = 0; i < 28; i++) {
    bubbles.push({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: 4 + Math.random() * 14,
      speed: 0.3 + Math.random() * 0.7,
      drift: (Math.random() - 0.5) * 0.4,
      color: colors[i % colors.length]
    });
  }

  const animateBubbles = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    scrollVelocity *= 0.9;

    bubbles.forEach((b) => {
      b.y -= b.speed + Math.abs(scrollVelocity) * 0.14;
      b.x += b.drift;

      if (b.y + b.r < 0) {
        b.y = canvas.height + b.r;
        b.x = Math.random() * canvas.width;
      }

      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
    });

    requestAnimationFrame(animateBubbles);
  };
  animateBubbles();

  // 2. Scroll Progress + Parallax + Navbar
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');
  const parallaxItems = document.querySelectorAll('[data-parallax]');

  window.addEventListener('scroll', () => {
    const currentY = window.scrollY;
    scrollVelocity = currentY - lastScrollY;
    lastScrollY = currentY;

    // Navbar
    navbar.classList.toggle('scrolled', currentY > 24);

    // Barra de progreso líquida
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (currentY / docHeight) * 100 : 0;
    scrollProgress.style.width = `${progress}%`;

    // Parallax suave en elementos del hero
    parallaxItems.forEach((el) => {
      const speed = parseFloat(el.dataset.parallax);
      el.style.transform = `translateY(${currentY * speed}px)`;
    });
  });

  // 3. Menú móvil
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  // 4. Scroll Reveal + Contadores animados
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.target, 10);
          let current = 0;
          const step = Math.max(1, Math.ceil(target / 35));
          const timer = setInterval(() => {
            current += step;
            if (current >= target) {
              el.textContent = target;
              clearInterval(timer);
            } else {
              el.textContent = current;
            }
          }, 28);
          counterObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );
  document.querySelectorAll('.counter').forEach((c) => counterObserver.observe(c));

  // 5. Efecto Tilt 3D + Spotlight Glow en Cards
  document.querySelectorAll('.tilt-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = ((y / rect.height) - 0.5) * -8;
      const rotateY = ((x / rect.width) - 0.5) * 8;

      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // 6. Selector de presentación por tarjeta + Filtros del catálogo
  const productCards = document.querySelectorAll('.product-card');

  const applyCardSize = (card, targetSize) => {
    const pill = card.querySelector(`.size-pill[data-size="${targetSize}"]`);
    if (!pill) return;

    card.querySelectorAll('.size-pill').forEach((p) => p.classList.remove('active'));
    pill.classList.add('active');

    const imgEl = card.querySelector('.product-bottle-img');
    const wrapEl = card.querySelector('.product-img-wrap');
    const badgeEl = card.querySelector('.product-badge');
    const ctaBtn = card.querySelector('.btn-card');
    const productName = card.dataset.productName || card.querySelector('h3').textContent;
    const newSrc = pill.dataset.img;
    const sizeLabel = pill.dataset.label;

    if (imgEl && imgEl.getAttribute('src') !== newSrc) {
      imgEl.classList.add('switching');
      setTimeout(() => {
        imgEl.src = newSrc;
        imgEl.onload = () => imgEl.classList.remove('switching');
        setTimeout(() => imgEl.classList.remove('switching'), 120);
      }, 130);
    }

    if (badgeEl && pill.dataset.badge) {
      badgeEl.textContent = pill.dataset.badge;
    }

    if (wrapEl) {
      wrapEl.dataset.lightbox = newSrc;
      const baseTitle = card.querySelector('h3').textContent;
      wrapEl.dataset.title = `${baseTitle} · ${sizeLabel}`;
    }

    if (ctaBtn) {
      const msg = `¡Hola Aguas Frescas El Mirador! Me interesa pedir ${productName} (${sizeLabel}). ¿Me pueden dar información?`;
      ctaBtn.href = `https://wa.me/526741065761?text=${encodeURIComponent(msg)}`;
    }
  };

  productCards.forEach((card) => {
    card.querySelectorAll('.size-pill').forEach((pill) => {
      pill.addEventListener('click', (e) => {
        e.stopPropagation();
        applyCardSize(card, pill.dataset.size);
      });
    });
  });

  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      const viewSize = btn.dataset.viewSize;

      productCards.forEach((card) => {
        card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
        if (viewSize) {
          applyCardSize(card, viewSize);
        }
      });
    });
  });

  // 7. Armador Interactivo de Hielera -> Selección 1L / ½L en vivo + Modal de Hielera Completa
  let selectedPurpose = 'un evento especial';
  const quantities = {};
  const bottleSequence = []; // Orden exacto en que se agregan las botellas (1L y 500ml)
  const purposeBtns = document.querySelectorAll('.purpose-btn');
  const flavorRows = document.querySelectorAll('.flavor-row');
  const totalBottlesEl = document.getElementById('totalBottles');
  const coolerEmpty = document.getElementById('coolerEmpty');
  const coolerLayers = document.getElementById('coolerLayers');
  const coolerChips = document.getElementById('coolerChips');
  const coolerClearBtn = document.getElementById('coolerClearBtn');
  const coolerViewAllBtn = document.getElementById('coolerViewAllBtn');
  const summaryText = document.getElementById('summaryText');
  const builderWaBtn = document.getElementById('builderWaBtn');

  // Elementos del Modal de Hielera Completa
  const coolerModal = document.getElementById('coolerModal');
  const coolerModalBackdrop = document.getElementById('coolerModalBackdrop');
  const coolerModalClose = document.getElementById('coolerModalClose');
  const coolerModalKeepBtn = document.getElementById('coolerModalKeepBtn');
  const coolerModalStage = document.getElementById('coolerModalStage');
  const coolerModalControls = document.getElementById('coolerModalControls');
  const coolerModalSubtitle = document.getElementById('coolerModalSubtitle');
  const coolerModalWaBtn = document.getElementById('coolerModalWaBtn');

  const formatUnitLabel = (unit) => (unit === '500ml' ? '½ Litro (500 ml)' : '1 Litro');
  const shortUnitLabel = (unit) => (unit === '500ml' ? '½L' : '1L');

  const flavorMetaMap = {};
  flavorRows.forEach((r) => {
    const base = r.dataset.baseFlavor;
    flavorMetaMap[base] = {
      color: r.dataset.color,
      img1L: r.getAttribute('data-img-1l'),
      img500ml: r.getAttribute('data-img-500ml'),
      rowEl: r
    };
  });

  const syncRowDisplays = () => {
    flavorRows.forEach((row) => {
      const base = row.dataset.baseFlavor;
      row.querySelectorAll('.size-qty-box').forEach((box) => {
        const unit = box.dataset.unit;
        const key = `${base} (${unit})`;
        const count = quantities[key] || 0;
        box.querySelector('.qty-val').textContent = count;
        box.classList.toggle('has-qty', count > 0);
      });
    });
  };

  const createBottleNode = (itemKey, extraClass = '') => {
    const baseName = itemKey.replace(/\s*\([^)]+\)$/, '');
    const sizeMatch = itemKey.match(/\(([^)]+)\)/);
    const unit = sizeMatch ? sizeMatch[1] : '1L';
    const meta = flavorMetaMap[baseName] || {};
    const imgSrc = unit === '500ml' ? meta.img500ml : meta.img1L;

    const bottleEl = document.createElement('div');
    bottleEl.className = `cooler-bottle-item ${unit === '500ml' ? 'is-500ml' : 'is-1l'}${extraClass ? ` ${extraClass}` : ''}`;
    bottleEl.title = `${baseName} · ${formatUnitLabel(unit)} (Clic para quitar 1)`;

    const img = document.createElement('img');
    img.src = imgSrc;
    img.alt = `${baseName} ${unit}`;

    const tag = document.createElement('span');
    tag.className = 'cooler-bottle-size-tag';
    tag.textContent = shortUnitLabel(unit);

    bottleEl.appendChild(img);
    bottleEl.appendChild(tag);

    bottleEl.addEventListener('click', () => {
      removeOneBottle(itemKey);
    });

    return bottleEl;
  };

  const addOneBottle = (key) => {
    quantities[key] = (quantities[key] || 0) + 1;
    bottleSequence.push(key);
    syncRowDisplays();
    updateBuilder(true);
  };

  const removeOneBottle = (key) => {
    if ((quantities[key] || 0) > 0) {
      quantities[key] -= 1;
      const removeIdx = bottleSequence.lastIndexOf(key);
      if (removeIdx !== -1) bottleSequence.splice(removeIdx, 1);
      syncRowDisplays();
      updateBuilder(false);
    }
  };

  const renderCoolerModal = () => {
    if (!coolerModal || !coolerModal.classList.contains('open')) return;

    const entries = Object.entries(quantities).filter(([, qty]) => qty > 0);
    const total = entries.reduce((acc, [, qty]) => acc + qty, 0);

    if (total === 0) {
      closeCoolerModal();
      return;
    }

    coolerModalSubtitle.textContent = `Pedido para ${selectedPurpose} · ${total} ${total === 1 ? 'botella seleccionada' : 'botellas seleccionadas'}`;
    coolerModalWaBtn.href = builderWaBtn.href;

    coolerModalControls.innerHTML = '';
    entries.forEach(([key, qty]) => {
      const baseName = key.replace(/\s*\([^)]+\)$/, '');
      const sizeMatch = key.match(/\(([^)]+)\)/);
      const unit = sizeMatch ? sizeMatch[1] : '1L';
      const meta = flavorMetaMap[baseName] || {};

      const pill = document.createElement('div');
      pill.className = 'modal-flavor-pill';
      pill.innerHTML = `
        <span class="cooler-chip-dot" style="background:${meta.color || '#F78E1E'}"></span>
        <span>${baseName.split(' ')[0]} · ${shortUnitLabel(unit)}</span>
        <button type="button" class="modal-pill-btn minus" aria-label="Quitar 1">−</button>
        <strong>${qty}</strong>
        <button type="button" class="modal-pill-btn plus" aria-label="Agregar 1">+</button>
      `;
      pill.querySelector('.minus').addEventListener('click', () => removeOneBottle(key));
      pill.querySelector('.plus').addEventListener('click', () => addOneBottle(key));
      coolerModalControls.appendChild(pill);
    });

    coolerModalStage.innerHTML = '';
    bottleSequence.forEach((itemKey) => {
      coolerModalStage.appendChild(createBottleNode(itemKey));
    });
  };

  const openCoolerModal = () => {
    if (!coolerModal) return;
    coolerModal.classList.add('open');
    coolerModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    renderCoolerModal();
  };

  const closeCoolerModal = () => {
    if (!coolerModal) return;
    coolerModal.classList.remove('open');
    coolerModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (coolerViewAllBtn) coolerViewAllBtn.addEventListener('click', openCoolerModal);
  if (coolerModalClose) coolerModalClose.addEventListener('click', closeCoolerModal);
  if (coolerModalBackdrop) coolerModalBackdrop.addEventListener('click', closeCoolerModal);
  if (coolerModalKeepBtn) coolerModalKeepBtn.addEventListener('click', closeCoolerModal);

  const updateBuilder = (animateLast = false) => {
    const entries = Object.entries(quantities).filter(([, qty]) => qty > 0);
    const total = entries.reduce((acc, [, qty]) => acc + qty, 0);
    totalBottlesEl.textContent = `${total} ${total === 1 ? 'botella' : 'botellas'}`;

    if (coolerClearBtn) coolerClearBtn.hidden = total === 0;
    if (coolerViewAllBtn) coolerViewAllBtn.hidden = total === 0;

    coolerLayers.innerHTML = '';
    if (coolerChips) coolerChips.innerHTML = '';

    if (total === 0) {
      coolerEmpty.style.display = 'flex';
      if (coolerChips) coolerChips.hidden = true;
      summaryText.textContent = `Cotización rápida para ${selectedPurpose}. Agrega botellas de 1 Litro o ½ Litro (500 ml) para armar tu pedido.`;
      const msg = `¡Hola Aguas Frescas El Mirador! Quiero una cotización de botellas de Aguas El Mirador para ${selectedPurpose}.`;
      builderWaBtn.href = `https://wa.me/526741065761?text=${encodeURIComponent(msg)}`;
      renderCoolerModal();
      return;
    }

    coolerEmpty.style.display = 'none';

    coolerLayers.classList.remove('density-lg', 'density-md', 'density-sm');
    if (total <= 7) {
      coolerLayers.classList.add('density-lg');
    } else if (total <= 15) {
      coolerLayers.classList.add('density-md');
    } else {
      coolerLayers.classList.add('density-sm');
    }

    const MAX_VISIBLE_BOTTLES = 22;
    const hasOverflow = bottleSequence.length > MAX_VISIBLE_BOTTLES;
    const visibleLimit = hasOverflow ? MAX_VISIBLE_BOTTLES - 1 : MAX_VISIBLE_BOTTLES;
    const visibleItems = bottleSequence.slice(0, visibleLimit);

    visibleItems.forEach((itemKey, idx) => {
      const isLastAdded = animateLast && !hasOverflow && idx === visibleItems.length - 1;
      coolerLayers.appendChild(createBottleNode(itemKey, isLastAdded ? 'pop-in' : ''));
    });

    if (hasOverflow) {
      const remaining = bottleSequence.length - visibleLimit;
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button';
      moreBtn.className = 'cooler-more-btn';
      moreBtn.innerHTML = `🧊 +${remaining} · Ver toda la hielera`;
      moreBtn.addEventListener('click', openCoolerModal);
      coolerLayers.appendChild(moreBtn);
    }

    const listParts = [];
    if (coolerChips) coolerChips.hidden = false;

    entries.forEach(([flavorKey, qty]) => {
      const baseName = flavorKey.replace(/\s*\([^)]+\)$/, '');
      const sizeMatch = flavorKey.match(/\(([^)]+)\)/);
      const unit = sizeMatch ? sizeMatch[1] : '1L';
      const meta = flavorMetaMap[baseName] || {};

      if (coolerChips) {
        const chip = document.createElement('span');
        chip.className = 'cooler-chip';
        chip.innerHTML = `<span class="cooler-chip-dot" style="background:${meta.color || '#F78E1E'}"></span>${qty}× ${baseName.split(' ')[0]} ${shortUnitLabel(unit)}`;
        coolerChips.appendChild(chip);
      }

      listParts.push(`${qty} de ${baseName} (${formatUnitLabel(unit)})`);
    });

    summaryText.textContent = `Tu pedido para ${selectedPurpose}: ${listParts.join(', ')}.`;
    const msg = `¡Hola Aguas Frescas El Mirador! Quiero cotizar un pedido para ${selectedPurpose} con: ${listParts.join(', ')} (Total: ${total} botellas).`;
    builderWaBtn.href = `https://wa.me/526741065761?text=${encodeURIComponent(msg)}`;

    renderCoolerModal();
  };

  if (coolerClearBtn) {
    coolerClearBtn.addEventListener('click', () => {
      Object.keys(quantities).forEach((k) => { quantities[k] = 0; });
      bottleSequence.length = 0;
      syncRowDisplays();
      updateBuilder(false);
    });
  }

  purposeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      purposeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedPurpose = btn.dataset.purpose;
      updateBuilder(false);
    });
  });

  flavorRows.forEach((row) => {
    const baseFlavor = row.dataset.baseFlavor;
    const thumbImg = row.querySelector('.flavor-thumb');
    quantities[`${baseFlavor} (1L)`] = 0;
    quantities[`${baseFlavor} (500ml)`] = 0;

    row.querySelectorAll('.size-qty-box').forEach((box) => {
      const unit = box.dataset.unit;
      const key = `${baseFlavor} (${unit})`;

      box.querySelector('.plus').addEventListener('click', () => {
        if (thumbImg) {
          thumbImg.src = unit === '500ml'
            ? row.getAttribute('data-img-500ml')
            : row.getAttribute('data-img-1l');
          thumbImg.style.transform = unit === '500ml' ? 'scale(0.84)' : 'scale(1)';
        }
        addOneBottle(key);
      });

      box.querySelector('.minus').addEventListener('click', () => {
        removeOneBottle(key);
      });
    });
  });

  // 8. Lightbox Modal
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');

  const openLightbox = (src, title, desc) => {
    lightboxImg.src = src;
    lightboxImg.alt = title || 'Vista previa';
    lightboxTitle.textContent = title || '';
    lightboxDesc.textContent = desc || '';
    lightbox.classList.add('open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    lightbox.classList.remove('open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-lightbox]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openLightbox(trigger.dataset.lightbox, trigger.dataset.title, trigger.dataset.desc);
    });
  });

  document.getElementById('lightboxClose').addEventListener('click', closeLightbox);
  document.getElementById('lightboxBackdrop').addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (lightbox.classList.contains('open')) closeLightbox();
      if (coolerModal && coolerModal.classList.contains('open')) closeCoolerModal();
    }
  });
});
