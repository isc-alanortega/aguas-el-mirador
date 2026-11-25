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

  // 7. Armador Interactivo de Hielera -> Botellitas reales en vivo + WhatsApp dinámico
  let selectedPurpose = 'un evento especial';
  const quantities = {};
  const bottleSequence = []; // Mantiene el orden real en que el usuario acomoda sus botellitas
  const purposeBtns = document.querySelectorAll('.purpose-btn');
  const flavorRows = document.querySelectorAll('.flavor-row');
  const totalBottlesEl = document.getElementById('totalBottles');
  const coolerEmpty = document.getElementById('coolerEmpty');
  const coolerLayers = document.getElementById('coolerLayers');
  const coolerChips = document.getElementById('coolerChips');
  const coolerClearBtn = document.getElementById('coolerClearBtn');
  const summaryText = document.getElementById('summaryText');
  const builderWaBtn = document.getElementById('builderWaBtn');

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
      const activeKey = row.dataset.flavor;
      row.querySelector('.qty-val').textContent = quantities[activeKey] || 0;
    });
  };

  const updateBuilder = (animateLast = false) => {
    const entries = Object.entries(quantities).filter(([, qty]) => qty > 0);
    const total = entries.reduce((acc, [, qty]) => acc + qty, 0);
    totalBottlesEl.textContent = `${total} ${total === 1 ? 'botella' : 'botellas'}`;

    if (coolerClearBtn) {
      coolerClearBtn.hidden = total === 0;
    }

    coolerLayers.innerHTML = '';
    if (coolerChips) coolerChips.innerHTML = '';

    if (total === 0) {
      coolerEmpty.style.display = 'flex';
      if (coolerChips) coolerChips.hidden = true;
      summaryText.textContent = `Cotización rápida para ${selectedPurpose}. Agrega botellas de 1 L o 500 ml para personalizar tu mensaje.`;
      const msg = `¡Hola Aguas Frescas El Mirador! Quiero una cotización de botellas de Aguas El Mirador para ${selectedPurpose}.`;
      builderWaBtn.href = `https://wa.me/526741065761?text=${encodeURIComponent(msg)}`;
      return;
    }

    coolerEmpty.style.display = 'none';

    // Ajustar escala de las botellitas según cantidad total para que luzcan siempre proporcionadas
    coolerLayers.classList.remove('density-lg', 'density-md', 'density-sm');
    if (total <= 7) {
      coolerLayers.classList.add('density-lg');
    } else if (total <= 16) {
      coolerLayers.classList.add('density-md');
    } else {
      coolerLayers.classList.add('density-sm');
    }

    const MAX_VISIBLE_BOTTLES = 24;
    const visibleItems = bottleSequence.slice(0, MAX_VISIBLE_BOTTLES);

    visibleItems.forEach((itemKey, idx) => {
      const baseName = itemKey.replace(/\s*\([^)]+\)$/, '');
      const sizeMatch = itemKey.match(/\(([^)]+)\)/);
      const sizeStr = sizeMatch ? sizeMatch[1] : '1L';
      const meta = flavorMetaMap[baseName] || {};
      const imgSrc = sizeStr === '500ml' ? meta.img500ml : meta.img1L;

      const bottleEl = document.createElement('div');
      const isLastAdded = animateLast && idx === visibleItems.length - 1 && bottleSequence.length <= MAX_VISIBLE_BOTTLES;
      bottleEl.className = `cooler-bottle-item ${sizeStr === '500ml' ? 'is-500ml' : 'is-1l'}${isLastAdded ? ' pop-in' : ''}`;
      bottleEl.title = `${baseName} (${sizeStr}) · Clic para quitar 1`;

      const img = document.createElement('img');
      img.src = imgSrc;
      img.alt = `${baseName} ${sizeStr}`;

      const tag = document.createElement('span');
      tag.className = 'cooler-bottle-size-tag';
      tag.textContent = sizeStr === '500ml' ? '500' : '1L';

      bottleEl.appendChild(img);
      bottleEl.appendChild(tag);

      bottleEl.addEventListener('click', () => {
        if ((quantities[itemKey] || 0) > 0) {
          quantities[itemKey] -= 1;
          const removeIdx = bottleSequence.lastIndexOf(itemKey);
          if (removeIdx !== -1) bottleSequence.splice(removeIdx, 1);
          syncRowDisplays();
          updateBuilder(false);
        }
      });

      coolerLayers.appendChild(bottleEl);
    });

    if (bottleSequence.length > MAX_VISIBLE_BOTTLES) {
      const moreBadge = document.createElement('div');
      moreBadge.className = 'cooler-more-badge';
      moreBadge.textContent = `+${bottleSequence.length - MAX_VISIBLE_BOTTLES} más`;
      coolerLayers.appendChild(moreBadge);
    }

    const listParts = [];
    if (coolerChips) coolerChips.hidden = false;

    entries.forEach(([flavorKey, qty]) => {
      const baseName = flavorKey.replace(/\s*\([^)]+\)$/, '');
      const sizeMatch = flavorKey.match(/\(([^)]+)\)/);
      const shortSize = sizeMatch ? sizeMatch[1] : '';
      const meta = flavorMetaMap[baseName] || {};

      if (coolerChips) {
        const chip = document.createElement('span');
        chip.className = 'cooler-chip';
        chip.innerHTML = `<span class="cooler-chip-dot" style="background:${meta.color || '#F78E1E'}"></span>${qty}× ${baseName.split(' ')[0]} ${shortSize}`;
        coolerChips.appendChild(chip);
      }

      listParts.push(`${qty} de ${flavorKey}`);
    });

    summaryText.textContent = `Tu pedido para ${selectedPurpose}: ${listParts.join(', ')}.`;
    const msg = `¡Hola Aguas Frescas El Mirador! Quiero cotizar un pedido para ${selectedPurpose} con: ${listParts.join(', ')} (Total: ${total} botellas).`;
    builderWaBtn.href = `https://wa.me/526741065761?text=${encodeURIComponent(msg)}`;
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
    const valEl = row.querySelector('.qty-val');
    const thumbImg = row.querySelector('.flavor-thumb');
    let activeSize = '1L';

    const getKey = () => `${baseFlavor} (${activeSize})`;
    quantities[`${baseFlavor} (1L)`] = 0;
    quantities[`${baseFlavor} (500ml)`] = 0;

    row.querySelectorAll('.b-size').forEach((sBtn) => {
      sBtn.addEventListener('click', () => {
        row.querySelectorAll('.b-size').forEach((b) => b.classList.remove('active'));
        sBtn.classList.add('active');
        activeSize = sBtn.dataset.bsize;
        row.dataset.flavor = getKey();
        valEl.textContent = quantities[getKey()] || 0;
        if (thumbImg) {
          thumbImg.src = activeSize === '500ml'
            ? row.getAttribute('data-img-500ml')
            : row.getAttribute('data-img-1l');
          thumbImg.style.transform = activeSize === '500ml' ? 'scale(0.84)' : 'scale(1)';
        }
      });
    });

    row.querySelector('.plus').addEventListener('click', () => {
      const key = getKey();
      quantities[key] = (quantities[key] || 0) + 1;
      bottleSequence.push(key);
      valEl.textContent = quantities[key];
      updateBuilder(true);
    });

    row.querySelector('.minus').addEventListener('click', () => {
      const key = getKey();
      if ((quantities[key] || 0) > 0) {
        quantities[key] -= 1;
        const removeIdx = bottleSequence.lastIndexOf(key);
        if (removeIdx !== -1) bottleSequence.splice(removeIdx, 1);
        valEl.textContent = quantities[key];
        updateBuilder(false);
      }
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
    if (e.key === 'Escape' && lightbox.classList.contains('open')) closeLightbox();
  });
});
