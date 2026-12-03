/* Ash & Hollow – page behaviour: nav, filters, sprite sizing, talking NPCs, ember particles and GSAP motion.
   The HTML itself comes from js/render.js (prerendered into the pages by tools/build.mjs). */
(function () {
  const A = window.AH;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const h = (html) => {
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content;
  };
  const fmt = (n) => n.toLocaleString('en-US');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!window.gsap;
  if (hasGsap && !reduce) document.documentElement.classList.add('js-anim');

  const page = document.body.dataset.page;
  const { R, FILTERS } = window.AHR;

  /* ------------------------------------------------------------ chrome */
  // The build writes header and footer into each page; this only adds them if a page was opened unbuilt.
  function chrome() {
    if (!$('header.site')) document.body.prepend(h(R.header(page)));
    if (!$('footer.site')) document.body.append(h(R.footer()));
    const header = $('header.site');
    const toggle = $('.nav-toggle');
    toggle.addEventListener('click', () => {
      const open = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open);
    });
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* filter tabs, animated with GSAP Flip when it is there */
  function filterable(root, test) {
    const cards = $$('[data-reveal]', root);
    const animate = hasGsap && window.Flip && !reduce;
    let flip = null;
    $$('.tab', root).forEach((btn) =>
      btn.addEventListener('click', () => {
        $$('.tab', root).forEach((b) => b.setAttribute('aria-pressed', b === btn));
        const f = btn.dataset.filter;
        // finish a reshuffle that is still running, or its cards stay where it left them
        if (flip) flip.progress(1).kill();
        // take every card out of the scroll reveal for good: its tweens would fight the reshuffle
        cards.forEach((c) => (c.dataset.shown = '1'));
        if (hasGsap) {
          gsap.killTweensOf(cards);
          gsap.set(cards, { opacity: 1, clearProps: 'transform' });
        } else cards.forEach((c) => (c.style.opacity = 1));

        const state = animate ? Flip.getState(cards) : null;
        cards.forEach((c) => c.classList.toggle('is-hidden', !test(c, f)));
        if (!state) {
          if (window.ScrollTrigger) ScrollTrigger.refresh();
          return;
        }
        flip = Flip.from(state, {
          duration: 0.5,
          ease: 'power3.inOut',
          absolute: true,
          stagger: 0.01,
          onEnter: (els) => gsap.fromTo(els, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.4 }),
          onComplete: () => {
            flip = null;
            gsap.set(cards, { clearProps: 'transform' });
            ScrollTrigger.refresh();
          },
        });
      })
    );
  }

  /* ------------------------------------------------------------ embers */
  function embers() {
    const cv = $('#embers');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    let w, hgt, dpr, parts;
    const N = () => Math.round(Math.min(110, (w * hgt) / 16000));
    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * hgt : hgt + 10,
      r: Math.random() * 1.8 + 0.4,
      vy: -(Math.random() * 0.6 + 0.25),
      vx: (Math.random() - 0.5) * 0.25,
      sway: Math.random() * Math.PI * 2,
      life: Math.random(),
      hue: 18 + Math.random() * 22,
    });
    const size = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth;
      hgt = cv.clientHeight;
      cv.width = w * dpr;
      cv.height = hgt * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = Array.from({ length: N() }, () => spawn(true));
    };
    size();
    window.addEventListener('resize', size);
    let scrollV = 0;
    let lastY = window.scrollY;
    window.addEventListener('scroll', () => {
      scrollV += (window.scrollY - lastY) * 0.02;
      lastY = window.scrollY;
    }, { passive: true });

    const draw = (t) => {
      ctx.clearRect(0, 0, w, hgt);
      ctx.globalCompositeOperation = 'lighter';
      scrollV *= 0.92;
      for (const p of parts) {
        p.sway += 0.02;
        p.x += p.vx + Math.sin(p.sway) * 0.3;
        p.y += p.vy - scrollV;
        p.life += 0.004;
        if (p.y < -20 || p.life > 1.6) Object.assign(p, spawn(false), { life: 0 });
        const flick = 0.55 + Math.sin(t * 0.008 + p.sway * 3) * 0.45;
        const a = Math.max(0, Math.min(1, p.life * 3)) * Math.max(0, 1 - p.life / 1.6) * flick;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
        g.addColorStop(0, `hsla(${p.hue + 15},100%,75%,${a})`);
        g.addColorStop(0.3, `hsla(${p.hue},100%,55%,${a * 0.6})`);
        g.addColorStop(1, `hsla(${p.hue},100%,40%,0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
    };
    if (reduce) {
      draw(0);
      return;
    }
    let running = true;
    document.addEventListener('visibilitychange', () => {
      running = !document.hidden;
      if (running) requestAnimationFrame(loop);
    });
    const loop = (t) => {
      if (!running) return;
      draw(t);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  /* ------------------------------------------------------------ motion */
  function motion() {
    // pointer glow position for cards and buttons works even without GSAP
    document.addEventListener('pointermove', (e) => {
      const c = e.target.closest && e.target.closest('.card, .btn');
      if (!c) return;
      const r = c.getBoundingClientRect();
      c.style.setProperty('--mx', ((e.clientX - r.left) / r.width) * 100 + '%');
      c.style.setProperty('--my', ((e.clientY - r.top) / r.height) * 100 + '%');
    });

    if (!hasGsap || reduce) {
      $$('[data-reveal]').forEach((n) => (n.style.opacity = 1));
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    if (window.Flip) gsap.registerPlugin(Flip);
    gsap.defaults({ ease: 'power3.out' });

    // hero intro
    const tl = gsap.timeline({ delay: 0.15 });
    tl.from('.hero-glow', { opacity: 0, scale: 0.6, duration: 2.2, ease: 'power2.out' }, 0)
      .fromTo('.hero-logo', { opacity: 0, scale: 1.12, filter: 'blur(14px) brightness(2)' }, { opacity: 1, scale: 1, filter: 'blur(0px) brightness(1)', duration: 1.8, ease: 'expo.out' }, 0.1)
      .from('.hero .game-title', { opacity: 0, y: 40, letterSpacing: '0.3em', duration: 1.4, ease: 'expo.out' }, 0.7)
      .from('.hero-sub', { opacity: 0, letterSpacing: '1.2em', duration: 1.6, ease: 'expo.out' }, 0.8)
      .from('.hero-tag, .hero-meta > div, .hero-cta > *', { opacity: 0, y: 24, duration: 0.9, stagger: 0.08 }, 1.1)
      .from('.hero-cast img', { opacity: 0, y: 60, duration: 1.2, stagger: 0.07 }, 0.6)
      .from('.scroll-cue', { opacity: 0, duration: 1 }, 1.8);

    // logo shimmer: a slow brightness breath
    gsap.to('.hero-logo', { filter: 'brightness(1.12) drop-shadow(0 0 30px rgba(255,150,70,.35))', duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2 });
    gsap.to('.scroll-cue i', { scaleY: 0.3, transformOrigin: 'top', duration: 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut' });

    // hero parallax out
    gsap.to('.hero-inner', { yPercent: 25, opacity: 0.1, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-cast', { yPercent: -12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // section heads: kicker, carved title, copy
    $$('.section-head').forEach((sh) => {
      gsap.from(sh.children, { y: 40, opacity: 0, duration: 1, stagger: 0.1, scrollTrigger: { trigger: sh, start: 'top 85%' } });
    });

    // lore: words light up as you scroll
    $$('.lore').forEach((p) => {
      const walk = (node) => {
        Array.from(node.childNodes).forEach((n) => {
          if (n.nodeType === 3) {
            const frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach((part) => {
              if (!part) return;
              if (/^\s+$/.test(part)) frag.append(part);
              else {
                const s = document.createElement('span');
                s.className = 'word';
                s.textContent = part;
                frag.append(s);
              }
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) walk(n);
        });
      };
      walk(p);
      gsap.fromTo($$('.word', p), { opacity: 0.12 }, { opacity: 1, stagger: 0.05, ease: 'none', scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    });

    // cards and blocks: batched fade-up
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 92%',
      once: true,
      onEnter: (els) => {
        els = els.filter((e) => !e.dataset.shown);
        els.forEach((e) => (e.dataset.shown = '1'));
        if (els.length) gsap.fromTo(els, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.06, clearProps: 'transform' });
      },
    });

    // game panels on the index
    $$('.game').forEach((g) => {
      const art = $('.game-art', g);
      const imgs = $$('.cast img', g);
      const st = { trigger: g, start: 'top 78%' };
      gsap.from(art, { clipPath: 'inset(0 0 100% 0)', duration: 1.3, ease: 'expo.inOut', scrollTrigger: st });
      gsap.from(imgs, { y: 80, opacity: 0, duration: 1, stagger: 0.08, delay: 0.5, scrollTrigger: st });
      gsap.from($('.game-copy', g).children, { x: 40, opacity: 0, duration: 0.9, stagger: 0.08, scrollTrigger: st });
      gsap.to(imgs, { y: (i) => (i % 2 ? -18 : -30), ease: 'none', scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // boss parade: pinned horizontal scroll on wide screens
    const track = $('.parade-track');
    if (track) {
      ScrollTrigger.matchMedia({
        '(min-width: 761px)': () => {
          const dist = () => track.scrollWidth - window.innerWidth + 40;
          gsap.to(track, {
            x: () => -dist(),
            ease: 'none',
            scrollTrigger: { trigger: '.parade', start: 'top top', end: () => '+=' + dist(), pin: '.parade-pin', scrub: 0.6, invalidateOnRefresh: true, anticipatePin: 1 },
          });
          gsap.from('.soul', { opacity: 0, y: 60, duration: 1, stagger: 0.07, scrollTrigger: { trigger: '.parade', start: 'top 70%' } });
        },
      });
    }

    // dossiers: sprite rises in, float idle, HP bar fills, numbers count
    $$('.dossier').forEach((d) => {
      const img = $('.stage img', d);
      gsap.from(img, { y: 70, opacity: 0, scale: 0.9, duration: 1.2, ease: 'back.out(1.4)', scrollTrigger: { trigger: d, start: 'top 80%' } });
      gsap.to(img, { y: -8, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: Math.random() });
      gsap.from($('.hpbar i', d), { scaleX: 0, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: d, start: 'top 75%' } });
    });

    // count-up numbers
    $$('[data-count]').forEach((n) => {
      const end = +n.dataset.count;
      const o = { v: 0 };
      gsap.to(o, {
        v: end,
        duration: 1.6,
        ease: 'power2.out',
        scrollTrigger: { trigger: n, start: 'top 92%' },
        onUpdate: () => (n.textContent = fmt(Math.round(o.v)) + (n.dataset.suffix || '')),
      });
    });

    // descent path line fills as you scroll
    $$('.path').forEach((p) => {
      gsap.fromTo(p, { '--fill': '0%' }, { '--fill': '100%', ease: 'none', scrollTrigger: { trigger: p, start: 'top 70%', end: 'bottom 60%', scrub: true } });
    });

    // the Unblinking Eye follows the pointer
    const irises = $$('.iris');
    if (irises.length) {
      window.addEventListener('pointermove', (e) => {
        const dx = (e.clientX / window.innerWidth - 0.5) * 16;
        const dy = (e.clientY / window.innerHeight - 0.5) * 12;
        gsap.to(irises, { x: dx, y: dy, duration: 0.6, overwrite: true });
      });
    }

    // gentle 3D tilt on cards with a fine pointer
    if (window.matchMedia('(pointer: fine)').matches) {
      // not the cards behind filter tabs: GSAP Flip moves those and owns their transform
      $$('.card, .soul, .dossier .stage').filter((c) => !c.closest('[data-render^="items"], [data-render="spells"]')).forEach((c) => {
        const rx = gsap.quickTo(c, 'rotationX', { duration: 0.5 });
        const ry = gsap.quickTo(c, 'rotationY', { duration: 0.5 });
        gsap.set(c, { transformPerspective: 900 });
        c.addEventListener('pointermove', (e) => {
          const r = c.getBoundingClientRect();
          ry(((e.clientX - r.left) / r.width - 0.5) * 6);
          rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
        });
        c.addEventListener('pointerleave', () => {
          rx(0);
          ry(0);
        });
      });
    }

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }

  /* ------------------------------------------------------------ talking NPCs */
  function voices() {
    const btns = $$('[data-voice]');
    if (!btns.length || !A.VOICES) return;
    let current = null; // { audio, btn }
    const last = {};
    const stop = () => {
      if (!current) return;
      current.audio.pause();
      current.btn.classList.remove('speaking');
      current = null;
    };
    btns.forEach((btn) => {
      const lines = A.VOICES[btn.dataset.voice];
      const bubble = $('.bubble', btn.closest('.npc'));
      btn.addEventListener('click', () => {
        const wasMe = current && current.btn === btn;
        stop();
        if (wasMe) return; // a second click silences them
        // a random line, never the same one twice in a row
        let i;
        do i = Math.floor(Math.random() * lines.length);
        while (lines.length > 1 && i === last[btn.dataset.voice]);
        last[btn.dataset.voice] = i;
        const [file, text] = lines[i];
        const audio = new Audio(`assets/vo/${file}.mp3`);
        current = { audio, btn };
        btn.classList.add('speaking');
        $$('.bubble.on').forEach((b) => b !== bubble && b.classList.remove('on'));
        bubble.textContent = `“${text}”`;
        bubble.classList.add('on');
        audio.addEventListener('ended', () => {
          if (current && current.audio === audio) stop();
        });
        audio.play().catch(() => stop());

        if (hasGsap && !reduce) {
          const img = $('img', btn);
          gsap.fromTo(img, { y: 0, scaleY: 1 }, { y: -8, scaleY: 1.06, duration: 0.16, yoyo: true, repeat: 3, ease: 'sine.inOut', transformOrigin: '50% 100%' });
          gsap.fromTo(bubble, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.4 });
          for (let k = 0; k < 3; k++) {
            const ring = document.createElement('span');
            ring.className = 'ring';
            btn.append(ring);
            gsap.fromTo(ring, { scale: 0.6, opacity: 0.9 }, { scale: 2.6, opacity: 0, duration: 1.1, delay: k * 0.25, ease: 'power1.out', onComplete: () => ring.remove() });
          }
        }
      });
    });
  }

  /* ------------------------------------------------------------ boot */
  chrome();
  $$('[data-render]').forEach((el) => {
    const [fn, arg] = el.dataset.render.split(':');
    // prerendered by tools/build.mjs: keep it; otherwise render it here
    if (!el.querySelector('*') && R[fn]) el.innerHTML = R[fn](arg);
    if (FILTERS[fn]) filterable(el, FILTERS[fn]);
  });
  // animated sprites: whole-number scale of their own size, so pixels stay square and wide foes stay small
  $$('img[data-px]').forEach((img) => {
    const fit = () => {
      img.style.height = Math.min(+img.dataset.max || 9999, img.naturalHeight * +img.dataset.px) + 'px';
      img.style.width = 'auto';
    };
    if (img.complete && img.naturalHeight) fit();
    else img.addEventListener('load', fit, { once: true });
  });
  embers();
  motion();
  voices();
})();
