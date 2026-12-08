// Tiny Harbor Goods: scroll effects, reveals and the shop filter. No dependencies.
(() => {
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const top = document.querySelector('.top');
  const banner = document.querySelector('.banner');
  const about = document.querySelector('.about');

  // --p: 0 at the top, 1 once the banner has scrolled away; the header shows its mark after that
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const h = banner.offsetHeight;
    const p = Math.min(1, Math.max(0, scrollY / h));
    if (!still) root.style.setProperty('--p', p.toFixed(3));
    top.classList.toggle('is-scrolled', scrollY > h * 0.6);
    if (!still) {
      const r = about.getBoundingClientRect();
      const ap = Math.min(1, Math.max(0, 1 - (r.top + r.height) / (innerHeight + r.height)));
      about.style.setProperty('--about-p', ap.toFixed(3));
    }
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // reveals: each card or block rises in when it enters; cards in one row are staggered
  const reveal = (els) => {
    let i = 0;
    els.forEach((el) => { el.style.setProperty('--d', (i++ % 4) * 90 + 'ms'); });
  };
  const io = new IntersectionObserver((entries) => {
    const fresh = entries.filter((e) => e.isIntersecting).map((e) => e.target);
    reveal(fresh);
    fresh.forEach((el) => { el.classList.add('in'); io.unobserve(el); });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  const cards = [...document.querySelectorAll('.card')];
  if (still || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.card, [data-reveal]').forEach((el) => el.classList.add('in'));
  } else {
    document.querySelectorAll('.card, [data-reveal]').forEach((el) => io.observe(el));
  }

  // filter by section and search: cards shrink out, the rest rise back in one after another
  const buttons = [...document.querySelectorAll('.cats button')];
  const q = document.getElementById('q');
  const count = document.getElementById('count');
  const catName = document.getElementById('cat-name');
  const empty = document.getElementById('empty');
  let cat = 'all';
  const apply = () => {
    const term = q.value.trim().toLowerCase();
    const show = cards.filter((c) => (cat === 'all' || c.dataset.cat === cat) && c.textContent.toLowerCase().includes(term));
    const hideAll = () => {
      cards.forEach((c) => { c.hidden = !show.includes(c); c.classList.remove('in', 'out'); });
      reveal(show);
      requestAnimationFrame(() => requestAnimationFrame(() => show.forEach((c) => c.classList.add('in'))));
      count.textContent = show.length;
      empty.hidden = show.length > 0;
      // a shorter list can leave the page scrolled past the grid: bring its heading back under the header
      const head = document.querySelector('.items__head');
      if (head.getBoundingClientRect().top < 0) head.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
    };
    if (still) { hideAll(); show.forEach((c) => c.classList.add('in')); return; }
    cards.forEach((c) => { if (!c.hidden) c.classList.add('out'); });
    setTimeout(hideAll, 220);
  };
  buttons.forEach((b) => b.addEventListener('click', () => {
    cat = b.dataset.cat;
    buttons.forEach((x) => { x.classList.toggle('is-on', x === b); x.setAttribute('aria-pressed', x === b); });
    catName.textContent = cat === 'all' ? 'All items' : b.firstChild.textContent.trim();
    apply();
  }));
  let t;
  q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(apply, 180); });
})();
