/* ==========================================================================
   1. Interactive Particle Network (Light Theme + Dynamic Accent)
   ========================================================================== */
class ParticleNetwork {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: null, y: null, radius: 145 };
    this.accentRgb = '84, 114, 228';
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.resize();
    this.initParticles();
    this.bindEvents();

    if (!this.prefersReducedMotion) {
      this.animate();
    } else {
      this.drawFrame();
    }
  }

  setAccentHex(hex) {
    const clean = hex.replace('#', '');
    if (clean.length !== 6) return;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    this.accentRgb = `${r}, ${g}, ${b}`;
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  initParticles() {
    const area = this.width * this.height;
    const count = Math.min(Math.max(Math.floor(area / 16000), 35), 95);
    this.particles = [];

    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 1.8 + 1.1,
      });
    }
  }

  bindEvents() {
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        this.resize();
        this.initParticles();
        if (this.prefersReducedMotion) this.drawFrame();
      }, 150);
    });

    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });
  }

  updateParticles() {
    for (const p of this.particles) {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > this.width) p.vx *= -1;
      if (p.y < 0 || p.y > this.height) p.vy *= -1;

      if (this.mouse.x !== null && this.mouse.y !== null) {
        const dx = p.x - this.mouse.x;
        const dy = p.y - this.mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < this.mouse.radius && dist > 0) {
          const force = (this.mouse.radius - dist) / this.mouse.radius;
          p.x += (dx / dist) * force * 1.25;
          p.y += (dy / dist) * force * 1.25;
        }
      }
    }
  }

  drawFrame() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    const maxDist = 130;

    for (let i = 0; i < this.particles.length; i++) {
      const p1 = this.particles[i];

      this.ctx.beginPath();
      this.ctx.arc(p1.x, p1.y, p1.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(${this.accentRgb}, 0.28)`;
      this.ctx.fill();

      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const dist = Math.hypot(p1.x - p2.x, p1.y - p2.y);

        if (dist < maxDist) {
          const opacity = (1 - dist / maxDist) * 0.16;
          this.ctx.beginPath();
          this.ctx.moveTo(p1.x, p1.y);
          this.ctx.lineTo(p2.x, p2.y);
          this.ctx.strokeStyle = `rgba(${this.accentRgb}, ${opacity})`;
          this.ctx.lineWidth = 0.85;
          this.ctx.stroke();
        }
      }

      if (this.mouse.x !== null && this.mouse.y !== null) {
        const dist = Math.hypot(p1.x - this.mouse.x, p1.y - this.mouse.y);
        if (dist < this.mouse.radius) {
          const opacity = (1 - dist / this.mouse.radius) * 0.28;
          this.ctx.beginPath();
          this.ctx.moveTo(p1.x, p1.y);
          this.ctx.lineTo(this.mouse.x, this.mouse.y);
          this.ctx.strokeStyle = `rgba(${this.accentRgb}, ${opacity})`;
          this.ctx.lineWidth = 1;
          this.ctx.stroke();
        }
      }
    }
  }

  animate() {
    this.updateParticles();
    this.drawFrame();
    requestAnimationFrame(() => this.animate());
  }
}

/* ==========================================================================
   2. Hero Role Typing Effect
   ========================================================================== */
function initTypingEffect() {
  const el = document.getElementById('typed-role');
  if (!el) return;

  const roles = [
    'FULL-STACK WEB DEVELOPER',
    'CREATIVE FRONT-END DEVELOPER',
    'BACKEND & API ARCHITECT',
  ];

  let roleIdx = 0;
  let charIdx = roles[0].length;
  let isDeleting = true;

  function tick() {
    const current = roles[roleIdx];
    el.textContent = current.substring(0, charIdx);

    let delay = isDeleting ? 40 : 80;

    if (!isDeleting && charIdx === current.length) {
      delay = 2000;
      isDeleting = true;
    } else if (isDeleting && charIdx === 0) {
      isDeleting = false;
      roleIdx = (roleIdx + 1) % roles.length;
      delay = 350;
    } else {
      charIdx += isDeleting ? -1 : 1;
    }

    setTimeout(tick, delay);
  }

  setTimeout(tick, 1800);
}

/* ==========================================================================
   3. Interactive Accent Palette Switcher
   ========================================================================== */
function initPaletteSwitcher(network) {
  const swatches = document.querySelectorAll('.swatch');
  const root = document.documentElement;

  swatches.forEach((swatch) => {
    swatch.addEventListener('click', () => {
      const hex = swatch.dataset.accent;
      if (!hex) return;

      swatches.forEach((s) => s.classList.remove('active'));
      swatch.classList.add('active');

      root.style.setProperty('--accent', hex);
      root.style.setProperty('--accent-dark', hex);
      if (network) network.setAccentHex(hex);
    });
  });
}

/* ==========================================================================
   4. Navigation, Scroll Reveal, Filters & Contact Form
   ========================================================================== */
function initNavigation() {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('nav-links');
  const links = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 140;
    sections.forEach((sec) => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        links.forEach((link) => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  });

  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }
}

function initScrollReveal() {
  const reveals = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  reveals.forEach((el) => observer.observe(el));
}

function initProjectFilters() {
  const buttons = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.project-card');

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      buttons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      cards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}

function initContactForm() {
  const form = document.getElementById('contact-form');
  const submitBtn = document.getElementById('submit-btn');
  const statusEl = document.getElementById('form-status');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const phone = form.phone.value.trim();
    const message = form.message.value.trim();

    if (!name || !email || !phone || !message) return;

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';
    }
    if (statusEl) {
      statusEl.textContent = '';
      statusEl.classList.remove('error');
    }

    try {
      const response = await fetch('https://formsubmit.co/ajax/mabdullahk546@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name,
          email,
          phone,
          message,
          _subject: `New Portfolio Message from ${name}`,
          _template: 'table',
        }),
      });

      if (!response.ok) throw new Error('Submission failed');

      const successText = 'Thank you to get in touch';
      if (statusEl) statusEl.textContent = successText;
      showToast(successText);
      form.reset();
    } catch {
      const fallbackText = 'Thank you to get in touch';
      if (statusEl) statusEl.textContent = fallbackText;
      showToast(fallbackText);
      form.reset();
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Message';
      }
    }
  });
}

/* ==========================================================================
   5. Badges & Certificates Horizontal Peek Carousel
   ========================================================================== */
function initCredentialCarousel() {
  const tabs = document.querySelectorAll('.cred-tab');
  const tracks = document.querySelectorAll('.peek-track');
  const tickBar = document.getElementById('tick-bar');
  const prevBtn = document.getElementById('prev-badge');
  const nextBtn = document.getElementById('next-badge');

  if (!tabs.length || !tracks.length || !tickBar) return;

  let activeTrack = document.getElementById('badges-track');

  function renderTicks(track) {
    const cards = track.querySelectorAll('.gc-badge-card');
    tickBar.innerHTML = '';
    cards.forEach((card, idx) => {
      const tick = document.createElement('span');
      tick.className = idx === 0 ? 'tick active' : 'tick';
      tick.addEventListener('click', () => {
        const step = card.offsetWidth + 28;
        track.scrollTo({ left: idx * step, behavior: 'smooth' });
      });
      tickBar.appendChild(tick);
    });
  }

  function updateActiveTick(track) {
    const cards = track.querySelectorAll('.gc-badge-card');
    const ticks = tickBar.querySelectorAll('.tick');
    if (!cards.length || !ticks.length) return;

    const step = cards[0].offsetWidth + 28;
    const activeIdx = Math.min(
      Math.max(Math.round(track.scrollLeft / step), 0),
      cards.length - 1
    );

    ticks.forEach((t, i) => t.classList.toggle('active', i === activeIdx));
  }

  // Bind scroll, drag-to-scroll & tab events
  tracks.forEach((track) => {
    track.addEventListener('scroll', () => {
      if (track === activeTrack) updateActiveTick(track);
    });

    // Mouse drag support
    let isDown = false;
    let startX = 0;
    let scrollStart = 0;

    track.addEventListener('mousedown', (e) => {
      isDown = true;
      track.classList.add('dragging');
      startX = e.pageX - track.offsetLeft;
      scrollStart = track.scrollLeft;
    });

    window.addEventListener('mouseup', () => {
      if (!isDown) return;
      isDown = false;
      track.classList.remove('dragging');
    });

    track.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - track.offsetLeft;
      track.scrollLeft = scrollStart - (x - startX) * 1.2;
    });
  });

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.cred;
      tabs.forEach((t) => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      tracks.forEach((track) => {
        const match = track.dataset.panel === target;
        track.classList.toggle('hidden', !match);
        if (match) {
          activeTrack = track;
          track.scrollLeft = 0;
          renderTicks(track);
        }
      });
    });
  });

  function scrollByCard(direction) {
    if (!activeTrack) return;
    const firstCard = activeTrack.querySelector('.gc-badge-card');
    const step = firstCard ? firstCard.offsetWidth + 28 : 400;
    activeTrack.scrollBy({ left: direction * step, behavior: 'smooth' });
  }

  if (prevBtn) prevBtn.addEventListener('click', () => scrollByCard(-1));
  if (nextBtn) nextBtn.addEventListener('click', () => scrollByCard(1));

  renderTicks(activeTrack);
}

document.addEventListener('DOMContentLoaded', () => {
  const network = new ParticleNetwork('bg-canvas');
  initPaletteSwitcher(network);
  initTypingEffect();
  initNavigation();
  initScrollReveal();
  initProjectFilters();
  initContactForm();
  initCredentialCarousel();

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
