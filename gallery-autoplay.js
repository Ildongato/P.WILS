(() => {
  const english = document.documentElement.lang.toLowerCase().startsWith('en');
  document.querySelectorAll('[data-production-gallery], [data-storage-gallery]').forEach((gallery) => {
    const frame = gallery.querySelector('.company-workfloor-media, .pg-storage-gallery__frame');
    const images = frame ? Array.from(frame.querySelectorAll('img')) : [];
    const controls = gallery.querySelector('[data-gallery-controls]');
    const caption = gallery.querySelector('[data-gallery-caption-output]');
    if (images.length < 2 || !controls || !caption) return;

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let playing = !reduced.matches;
    let visible = !('IntersectionObserver' in window);
    let current = 0;
    let timer;
    let cleanup;
    let request = 0;
    controls.replaceChildren();
    const dots = images.map((image, index) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'gallery-dot';
      dot.setAttribute('aria-label', english
        ? `Show photo ${index + 1} of ${images.length} and stop automatic rotation`
        : `Toon foto ${index + 1} van ${images.length} en stop automatisch wisselen`);
      dot.addEventListener('click', () => { playing = false; ++request; show(index, true); });
      controls.append(dot);
      return dot;
    });
    function updateDots() {
      dots.forEach((dot, index) => {
        if (index === current) dot.setAttribute('aria-current', 'true');
        else dot.removeAttribute('aria-current');
      });
    }
    function stopTimer() { clearTimeout(timer); timer = undefined; delete gallery.dataset.galleryTimer; }
    function schedule() {
      stopTimer();
      if (playing && visible && !document.hidden && !gallery.matches(':hover') && !gallery.contains(document.activeElement)) {
        gallery.dataset.galleryTimer = "running";
        timer = setTimeout(() => show(current + 1, false), 2800);
      }
    }
    async function show(index, manual) {
      stopTimer();
      const target = (index + images.length) % images.length;
      if (target === current) { schedule(); return; }
      const token = ++request;
      const image = images[target];
      try { if (image.decode) await image.decode(); } catch (_) { /* Keep the browser's normal image fallback. */ }
      if (token !== request) return;
      clearTimeout(cleanup);
      images.forEach((item) => item.classList.remove('gallery-leaving'));
      const outgoing = images[current];
      outgoing.classList.remove('gallery-active');
      outgoing.classList.add('gallery-leaving');
      outgoing.setAttribute('aria-hidden', 'true');
      current = target;
      image.classList.add('gallery-active');
      image.removeAttribute('aria-hidden');
      caption.setAttribute('aria-live', manual ? 'polite' : 'off');
      caption.textContent = image.dataset.galleryCaption || '';
      updateDots();
      cleanup = setTimeout(() => outgoing.classList.remove('gallery-leaving'), 450);
      schedule();
    }
    images.forEach((image, index) => {
      image.hidden = false;
      image.classList.toggle('gallery-active', index === 0);
      if (index !== 0) image.setAttribute('aria-hidden', 'true');
    });
    gallery.dataset.galleryReady = 'true';
    caption.setAttribute('aria-live', 'off');
    controls.hidden = false;
    updateDots();
    gallery.addEventListener('mouseenter', stopTimer);
    gallery.addEventListener('mouseleave', schedule);
    gallery.addEventListener('focusin', () => { playing = false; ++request; stopTimer(); });
    document.addEventListener('visibilitychange', schedule);
    reduced.addEventListener('change', (event) => { if (event.matches) { playing = false; ++request; } schedule(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; schedule(); }, { threshold: 0.15 }).observe(gallery);
    }
    schedule();
  });
})();
