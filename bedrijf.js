/* Company v29: one native chronology; only its documentary archive is enhanced. */
(() => {
 'use strict';
 const root = document.documentElement;
 const events = [...document.querySelectorAll('[data-company-year]')];
 if (!events.length) return;
 const archive = document.querySelector('[data-archive-image]');
 const caption = document.querySelector('[data-archive-caption]');
 const header = document.querySelector('.site-header');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const roomy = matchMedia('(min-width:1101px) and (min-height:800px)');
 const images = {
  founder: { src: 'assets/history/pierre-portret-recht-v2.jpg', alt: 'Archiefportret van oprichter Pierre Wils', caption: 'Pierre Wils, oprichter. Opnamejaar onbekend.', width: 1044, height: 1600 },
  production: { src: 'assets/history/archief-productie-v2.jpg', alt: 'Historische opname van de productie bij Wils', caption: 'Archiefbeeld van de productie. Opnamejaar onbekend.', width: 1600, height: 1045 },
  transport: { src: 'assets/history/archief-vrachtwagen-v2.jpg', alt: 'Historische vrachtwagen van Wils', caption: 'Historisch bedrijfsvoertuig. Opnamejaar en locatie onbekend.', width: 1600, height: 964 },
  location: { src: 'assets/history/wils-grobbendonk-scherp-v1.jpg', alt: 'Archiefbeeld van de Wils-vestiging in Grobbendonk', caption: 'Archiefbeeld van de vestiging in Grobbendonk. Opnamejaar onbekend.', width: 1499, height: 1049 },
  jubilee: { src: 'assets/photography-2026/wils-luchtfoto-jubileum.jpg', alt: 'Luchtbeeld van de vestiging van P. Wils in Grobbendonk', caption: 'De vestiging van P. Wils in Grobbendonk.', width: 1920, height: 1080 },
  solar: { src: 'assets/photography-2026/zonnepanelen-drone-2026.jpg', alt: 'Dronebeeld van zonnepanelen op het dak van P. Wils', caption: 'Zonnepanelen op het dak van P. Wils.', width: 1920, height: 1080 }
 };
 let currentYear = '', currentKey = 'founder', requestedKey = '', request = 0, motion = null, scheduled = false;
 function stopMotion() {
  motion?.cancel(); motion = null;
  archive.style.removeProperty('opacity');
 }
 async function setArchive(key) {
  if (!root.classList.contains('company-archive-enhanced') || key === currentKey || key === requestedKey) return;
  const token = ++request;
  requestedKey = key;
  const data = images[key];
  const next = new Image();
  next.src = data.src;
  try {
   if (typeof next.decode === 'function') await next.decode();
   else if (!next.complete) await new Promise((resolve,reject) => { next.onload=resolve; next.onerror=reject; });
  } catch { if (token === request) requestedKey=''; return; }
  if (token !== request || !root.classList.contains('company-archive-enhanced')) return;
  stopMotion();
  archive.src = data.src; archive.alt = data.alt;
  archive.width = data.width; archive.height = data.height;
  caption.textContent = data.caption;
  currentKey = key; requestedKey='';
  if (!reduced.matches && archive.animate) {
   motion = archive.animate([{opacity:.35},{opacity:1}], {duration:240,easing:'cubic-bezier(.22,1,.36,1)'});
   motion.finished.catch(() => {});
  }
 }
 function setYear(event) {
  const year=event.dataset.companyYear;
  if (year !== currentYear) {
   currentYear=year;
   events.forEach(item => {
    const active=item===event;
    item.classList.toggle('is-current',active);
    const link=item.querySelector('.company-event-year');
    if(active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
   });
  }
  const desired=event.dataset.archiveKey;
  // Returning past 1998 while its image is still loading must invalidate that request.
  if (desired === currentKey && requestedKey && requestedKey !== desired) { ++request; requestedKey=''; }
  setArchive(desired);
 }
 function update() {
  scheduled=false;
  const line=(header?.getBoundingClientRect().height || 0)+60;
  let active=events[0];
  events.forEach(item => { if(item.getBoundingClientRect().top<=line) active=item; });
  // Show the solar photograph when its entry reaches the reading area.
  const solarEvent = events.find(item => item.dataset.archiveKey === 'solar');
  const solarBounds = solarEvent?.getBoundingClientRect();
  if (solarBounds && solarBounds.top <= line + 100 && solarBounds.bottom > line) active = solarEvent;
  // The final event needs its image as soon as it enters the reading area.
  const last=events[events.length-1], bounds=last.getBoundingClientRect();
  if (bounds.top <= line + 100 && bounds.bottom > line) active=last;
  setYear(active);
 }
 function schedule() { if(!scheduled) { scheduled=true; requestAnimationFrame(update); } }
 function applyMode() {
  ++request; requestedKey=''; stopMotion();
  root.classList.toggle('company-archive-enhanced',roomy.matches&&!reduced.matches);
  update();
 }
 addEventListener('scroll',schedule,{passive:true});
 addEventListener('resize',schedule,{passive:true});
 addEventListener('hashchange',schedule);
 addEventListener('pageshow',applyMode);
 document.addEventListener('visibilitychange',() => { stopMotion(); if(!document.hidden) schedule(); });
 roomy.addEventListener('change',applyMode);
 reduced.addEventListener('change',applyMode);
 applyMode();
})();
