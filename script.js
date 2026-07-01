/* TechNova — vanilla JS */

(() => {
  // Footer year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // Mobile nav
  const nav = document.querySelector('.nav');
  const toggle = document.querySelector('.nav__toggle');
  const links = document.querySelector('.nav__links');

  function setExpanded(isOpen) {
    if (toggle) toggle.setAttribute('aria-expanded', String(isOpen));
    if (nav) nav.classList.toggle('nav--open', isOpen);
  }

  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const isOpen = nav.classList.contains('nav--open');
      setExpanded(!isOpen);
    });

    links.addEventListener('click', (e) => {
      const a = e.target.closest('a');
      if (!a) return;
      setExpanded(false);
    });
  }

  // Close mobile menu on outside click (optional UX)
  document.addEventListener('click', (e) => {
    if (!nav || !nav.classList.contains('nav--open')) return;
    const t = e.target;
    const insideToggle = t === toggle || (toggle && toggle.contains(t));
    const insideLinks = links && links.contains(t);
    if (!insideToggle && !insideLinks) setExpanded(false);
  });

  // Smooth anchor scrolling + offset for sticky nav
  const NAV_HEIGHT = () => {
    const h = document.querySelector('.nav');
    return h ? h.getBoundingClientRect().height : 0;
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;

    const href = a.getAttribute('href');
    if (!href || href === '#') return;

    const id = href.slice(1);
    const target = document.getElementById(id);
    if (!target) return;

    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT() - 10;
    window.scrollTo({ top, behavior: 'smooth' });

    // close menu if open
    setExpanded(false);
  });

  // Contact form: simple front-end validation
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  const fillDemo = document.getElementById('fillDemo');

  function setFeedback(msg, isOk) {
    if (!feedback) return;
    feedback.textContent = msg;
    feedback.style.opacity = '1';
    feedback.style.color = isOk ? 'rgba(34,197,94,.95)' : 'rgba(110,231,255,.95)';
  }

  function serializeForm(f) {
    const data = new FormData(f);
    return {
      name: String(data.get('name') || '').trim(),
      email: String(data.get('email') || '').trim(),
      message: String(data.get('message') || '').trim()
    };
  }

  function validate({ name, email, message }) {
    const errors = [];

    if (name.length < 2) errors.push('请填写至少 2 个字符的姓名。');
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!emailOk) errors.push('请填写有效的邮箱地址。');
    if (message.length < 10) errors.push('请描述至少 10 个字符的需求。');

    return errors;
  }

  if (fillDemo && form) {
    fillDemo.addEventListener('click', () => {
      const demo = {
        name: '张三',
        email: 'you@email.com',
        message: '想要一个科技感/简洁高级的响应式官网，包含导航、首屏、关于、服务卡片与联系表单，并带有悬浮动画与平滑滚动。'
      };
      const inputs = form.querySelectorAll('input[name], textarea[name]');
      for (const el of inputs) {
        if (el.name in demo) el.value = demo[el.name];
      }
      setFeedback('已填充示例内容。你可以直接提交。', true);
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!feedback) return;

      const data = serializeForm(form);
      const errors = validate(data);
      if (errors.length) {
        setFeedback(errors[0], false);
        return;
      }

      // Demo-only: no backend
      setFeedback('提交成功（前端演示）。可以复制表单内容用于对接。', true);
      form.reset();
    });
  }

  // Card reveal on scroll (adds a more premium feel)
  const revealEls = document.querySelectorAll('.card, .about-card, .section__head');
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReduced && revealEls.length) {
    revealEls.forEach((el) => el.classList.add('reveal'));

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.15 }
    );

    revealEls.forEach((el) => io.observe(el));
  } else {
    // If reduced motion, just make them visible
    revealEls.forEach((el) => el.classList.remove('reveal'));
  }

  // Subtle parallax glow on cards using pointer
  const cards = document.querySelectorAll('.card');
  if (cards.length) {
    cards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const mx = (x / rect.width) * 100;
        const my = (y / rect.height) * 100;
        card.style.setProperty('--mx', mx.toFixed(2) + '%');
        card.style.setProperty('--my', my.toFixed(2) + '%');
      });
      card.addEventListener('pointerleave', () => {
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '20%');
      });
    });
  }

  // Lightweight background canvas particles
  const canvas = document.getElementById('bg-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  if (canvas && ctx) {
    let w = 0;
    let h = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const prefersReducedBg =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const particles = [];
    const COUNT_BASE = 60;

    function rand(min, max) {
      return min + Math.random() * (max - min);
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      particles.length = 0;
      const count = Math.floor(COUNT_BASE * Math.min(1.2, (w * h) / (1200 * 800)));
      const safeCount = Math.max(25, Math.min(95, count));

      for (let i = 0; i < safeCount; i++) {
        particles.push({
          x: rand(0, w),
          y: rand(0, h),
          vx: rand(-0.25, 0.25),
          vy: rand(-0.18, 0.18),
          r: rand(1.0, 2.4),
          a: rand(0.18, 0.55)
        });
      }
    }

    let raf = 0;
    function draw() {
      ctx.clearRect(0, 0, w, h);

      // gradient haze
      const grad = ctx.createRadialGradient(w * 0.25, h * 0.15, 0, w * 0.25, h * 0.15, Math.max(w, h) * 0.8);
      grad.addColorStop(0, 'rgba(110,231,255,0.10)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;

        ctx.beginPath();
        ctx.fillStyle = `rgba(167,139,250,${p.a})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // connect lines (cheap)
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist2 = dx * dx + dy * dy;
          const maxDist = 140;
          if (dist2 < maxDist * maxDist) {
            const dist = Math.sqrt(dist2);
            const alpha = (1 - dist / maxDist) * 0.22;
            ctx.strokeStyle = `rgba(110,231,255,${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      raf = window.requestAnimationFrame(draw);
    }

    function start() {
      resize();
      if (prefersReducedBg) {
        // Draw a single frame
        draw();
        window.cancelAnimationFrame(raf);
      } else {
        raf = window.requestAnimationFrame(draw);
      }
    }

    window.addEventListener('resize', () => {
      resize();
    });

    start();
  }
})();
