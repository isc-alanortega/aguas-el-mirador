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

  // 6. Filtros del catálogo
  const filterBtns = document.querySelectorAll('.filter-btn');
  const productCards = document.querySelectorAll('.product-card');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.dataset.filter;
      productCards.forEach((card) => {
        card.classList.toggle('hidden', filter !== 'all' && card.dataset.category !== filter);
      });
    });
  });

  // 7. Armador Interactivo de Hielera -> WhatsApp dinámico
  let selectedPurpose = 'un evento especial';
  const quantities = {};
  const purposeBtns = document.querySelectorAll('.purpose-btn');
  const flavorRows = document.querySelectorAll('.flavor-row');
  const totalBottlesEl = document.getElementById('totalBottles');
  const coolerEmpty = document.getElementById('coolerEmpty');
  const coolerLayers = document.getElementById('coolerLayers');
  const summaryText = document.getElementById('summaryText');
  const builderWaBtn = document.getElementById('builderWaBtn');

  const updateBuilder = () => {
    const entries = Object.entries(quantities).filter(([, qty]) => qty > 0);
    const total = entries.reduce((acc, [, qty]) => acc + qty, 0);
    totalBottlesEl.textContent = `${total} ${total === 1 ? 'botella' : 'botellas'}`;

    coolerLayers.innerHTML = '';
    if (total === 0) {
      coolerEmpty.style.display = 'flex';
      summaryText.textContent = `Cotización rápida para ${selectedPurpose}. Agrega botellas para personalizar tu mensaje.`;
      const msg = `¡Hola Aguas Frescas El Mirador! Quiero una cotización de botellas de Aguas El Mirador para ${selectedPurpose}.`;
      builderWaBtn.href = `https://wa.me/526741065761?text=${encodeURIComponent(msg)}`;
      return;
    }

    coolerEmpty.style.display = 'none';
    const maxHeight = 200;
    const listParts = [];

    entries.forEach(([flavor, qty]) => {
      const row = [...flavorRows].find((r) => r.dataset.flavor === flavor);
      const color = row ? row.dataset.color : '#F78E1E';
      const layer = document.createElement('div');
      layer.className = 'cooler-layer';
      layer.style.background = color;
      layer.style.height = `${Math.max(26, (qty / total) * maxHeight)}px`;
      layer.textContent = `${qty}x ${flavor.split(' ')[0]}`;
      coolerLayers.appendChild(layer);
      listParts.push(`${qty} de ${flavor}`);
    });

    summaryText.textContent = `Tu pedido para ${selectedPurpose}: ${listParts.join(', ')}.`;
    const msg = `¡Hola Aguas Frescas El Mirador! Quiero cotizar un pedido para ${selectedPurpose} con: ${listParts.join(', ')} (Total: ${total} botellas).`;
    builderWaBtn.href = `https://wa.me/526741065761?text=${encodeURIComponent(msg)}`;
  };

  purposeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      purposeBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      selectedPurpose = btn.dataset.purpose;
      updateBuilder();
    });
  });

  flavorRows.forEach((row) => {
    const flavor = row.dataset.flavor;
    const valEl = row.querySelector('.qty-val');
    quantities[flavor] = 0;

    row.querySelector('.plus').addEventListener('click', () => {
      quantities[flavor] += 1;
      valEl.textContent = quantities[flavor];
      updateBuilder();
    });

    row.querySelector('.minus').addEventListener('click', () => {
      if (quantities[flavor] > 0) {
        quantities[flavor] -= 1;
        valEl.textContent = quantities[flavor];
        updateBuilder();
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
