// Work page filters
const filterBtns = document.querySelectorAll('.filters button');
const items = document.querySelectorAll('.gallery .item');
filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const f = btn.dataset.filter;
    filterBtns.forEach((b) => b.setAttribute('aria-pressed', b === btn));
    document.querySelectorAll('[data-project]').forEach((c) => { c.hidden = c.dataset.project !== f; });
    items.forEach((it) => { it.hidden = f !== 'all' && it.dataset.cat !== f; });
  });
});

// Footer year
document.querySelectorAll('[data-year]').forEach((el) => { el.textContent = new Date().getFullYear(); });

// Enquiry form: send in the background (Web3Forms) and show a thank-you on the same page.
// Never hangs: gives up after 12 seconds and offers email instead.
const form = document.getElementById('enquiry');
if (form) {
  const status = form.querySelector('.form__status');
  const btn = form.querySelector('button[type="submit"]');
  const sent = document.getElementById('sent');
  const showSent = () => { form.hidden = true; sent.hidden = false; sent.focus(); };
  const fail = () => {
    status.innerHTML = 'Sorry, that didn\u2019t go through. Please try again, or email <a href="mailto:aisling@acesocialz.com">aisling@acesocialz.com</a>.';
    status.classList.add('is-error');
    btn.disabled = false; btn.textContent = 'Send enquiry';
  };
  // Links like work-with-me/?for=shoot arrive with that choice already picked
  const wanted = new URLSearchParams(window.location.search).get('for');
  form.querySelectorAll('[data-for]').forEach((r) => { if (r.dataset.for === wanted) r.checked = true; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (form.botcheck.checked) { showSent(); return; } // spam bot ticked the hidden box
    btn.disabled = true; btn.textContent = 'Sending\u2026';
    status.classList.remove('is-error'); status.textContent = '';
    const data = Object.fromEntries(new FormData(form));
    delete data.redirect; delete data.botcheck;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 12000);
    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
        signal: ctl.signal,
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.success !== true) throw new Error(out.message || 'send failed');
      showSent();
      // Count the enquiry in Google Analytics (no personal details are sent)
      if (typeof window.gtag === 'function') window.gtag('event', 'generate_lead', { form_name: 'enquiry' });
    } catch {
      fail();
    } finally {
      clearTimeout(timer);
    }
  });
}

// Project page motion. Everything stays readable and scrollable without it.
const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Pause button for the header film and the moving photo strip
const motionBtn = document.querySelector('[data-motion]');
if (motionBtn) {
  const film = document.querySelector('.film__video');
  const setMotion = (on) => {
    if (on) film.play().catch(() => {}); else film.pause();
    document.body.classList.toggle('motion-off', !on);
    motionBtn.textContent = on ? 'Pause motion' : 'Play motion';
  };
  let on = !calm;
  setMotion(on);
  motionBtn.addEventListener('click', () => { on = !on; setMotion(on); });
}

// Photo reel: pins to the screen and moves sideways as the page scrolls
const reel = document.querySelector('[data-reel]');
if (reel && !calm) {
  const track = reel.querySelector('.reel__track');
  const bar = reel.querySelector('.reel__bar i');
  const shots = [...reel.querySelectorAll('.reel__item')];
  let travel = 0, spots = [], queued = false;
  const draw = () => {
    queued = false;
    const p = Math.min(1, Math.max(0, -reel.getBoundingClientRect().top / (travel || 1)));
    const x = p * travel;
    track.style.transform = `translate3d(${-x}px, 0, 0)`;
    bar.style.transform = `scaleX(${p})`;
    shots.forEach((s, i) => {
      const c = (spots[i] - x) / window.innerWidth - 0.5;
      s.style.setProperty('--shift', Math.max(-1, Math.min(1, c)).toFixed(3));
    });
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
  const measure = () => {
    travel = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
    reel.style.height = `${reel.querySelector('.reel__stage').offsetHeight + travel}px`;
    spots = shots.map((s) => s.offsetLeft + s.offsetWidth / 2);
    draw();
  };
  reel.classList.add('is-pinned');
  measure();
  window.addEventListener('scroll', ask, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
}

// Running sequence: a burst of photos played forwards and back by scrolling
const run = document.querySelector('[data-run]');
if (run && !calm) {
  const total = Number(run.dataset.frames);
  const ctx = run.querySelector('canvas').getContext('2d');
  const frames = [];
  let shown = -1;
  const paint = () => {
    const box = run.getBoundingClientRect();
    const p = Math.min(1, Math.max(0, -box.top / (box.height - window.innerHeight || 1)));
    let n = Math.round(p * (total - 1));
    while (n >= 0 && !(frames[n] && frames[n].complete && frames[n].naturalWidth)) n -= 1;
    if (n >= 0 && n !== shown) { shown = n; ctx.drawImage(frames[n], 0, 0, 720, 1280); }
  };
  const load = () => {
    for (let i = 0; i < total; i += 1) {
      const im = new Image();
      im.onload = () => { paint(); };
      im.src = `${run.dataset.run}${String(i).padStart(2, '0')}.webp`;
      frames.push(im);
    }
  };
  run.classList.add('is-playing');
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '1500px' }).observe(run);
  window.addEventListener('scroll', () => requestAnimationFrame(paint), { passive: true });
}

// Video clips: one big play button, native controls once playing, one clip at a time
const clips = [...document.querySelectorAll('.clip')];
clips.forEach((clip) => {
  const video = clip.querySelector('video');
  const play = clip.querySelector('.clip__play');
  video.controls = false;
  play.hidden = false;
  play.addEventListener('click', () => { video.play().catch(() => {}); });
  video.addEventListener('play', () => {
    play.hidden = true;
    video.controls = true;
    clips.forEach((c) => { const v = c.querySelector('video'); if (v !== video) v.pause(); });
  });
  video.addEventListener('ended', () => { video.controls = false; play.hidden = false; video.load(); });
});

// Carousel slides: arrows move the native scroller
document.querySelectorAll('[data-slides]').forEach((box) => {
  const track = box.querySelector('.slides__track');
  const [prev, next] = box.querySelectorAll('[data-step]');
  const sync = () => {
    prev.disabled = track.scrollLeft < 4;
    next.disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 4;
  };
  [prev, next].forEach((b) => b.addEventListener('click', () => {
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    track.scrollBy({ left: Number(b.dataset.step) * step, behavior: calm ? 'auto' : 'smooth' });
  }));
  track.addEventListener('scroll', sync, { passive: true });
  window.addEventListener('resize', sync);
  sync();
});

// Photos rise into place the first time they are seen
if (!calm && 'IntersectionObserver' in window) {
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.remove('is-below'); seen.unobserve(e.target); }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.set figure:not(.clip), .post__pair figure, .post__img').forEach((f) => {
    f.classList.add('rise');
    if (f.getBoundingClientRect().top > window.innerHeight) f.classList.add('is-below');
    seen.observe(f);
  });
}
