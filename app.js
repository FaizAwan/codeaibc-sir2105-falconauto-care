'use strict';
/* FalconAuto Care — detailing package builder + services booking */
const WA = '923012481127';

const CARS = [
  {id:'sedan',  name:'Sedan',       desc:'Saloon / coupe — standard panel area', mult:1.0,  extraHours:0},
  {id:'suv',    name:'SUV',         desc:'Larger body, roof and glass area',     mult:1.3,  extraHours:1},
  {id:'sports', name:'Sports / Supercar', desc:'Low, wide and delicate — extra care', mult:1.6, extraHours:0.5},
];
const PACKAGES = [
  {id:'essential', name:'Essential Detail', base:350,  hours:3,  shine:40,
   desc:'Foam wash, clay treatment, spray sealant, glass, tyres and a full interior vacuum & wipe-down.'},
  {id:'premium',   name:'Premium Detail',   base:750,  hours:6,  shine:65,
   desc:'Everything in Essential plus one-step machine polish, deep interior shampoo and 6-month wax protection.'},
  {id:'ceramic',   name:'Ceramic Armour',   base:1900, hours:14, shine:85,
   desc:'Multi-stage paint correction, 5-year ceramic coating on paint, glass and wheels, cured in our dust-controlled bay.'},
];
const ADDONS = [
  {id:'interior',   name:'Interior Deep Clean', price:250, hours:2,   shine:5, desc:'Steam clean, shampoo extraction, vents and headliner.'},
  {id:'correction', name:'Paint Correction',    price:600, hours:4,   shine:8, desc:'Machine polishing to remove swirls and light scratches.'},
  {id:'engine',     name:'Engine Bay Detail',   price:180, hours:1,   shine:2, desc:'Degreased, dressed and finished to showroom standard.'},
  {id:'leather',    name:'Leather Care',        price:220, hours:1.5, shine:4, desc:'Deep clean and conditioning for seats, wheel and trim.'},
];
const SERVICES = [
  {id:'foam',     name:'Signature Foam Wash',  desc:'pH-neutral snow foam, two-bucket hand wash, spray sealant finish.', price:180,  img:'assets/foam.webp'},
  {id:'polish',   name:'Paint Correction',     desc:'Multi-stage machine polishing under inspection lighting.',           price:600,  img:'assets/polish.webp'},
  {id:'ceramic',  name:'Ceramic Coating',      desc:'5-year ceramic armour for paint, glass and wheels.',                  price:1900, img:'assets/ceramic.webp'},
  {id:'interior', name:'Interior Restoration', desc:'Steam, extraction and trim restoration, front to back.',              price:250,  img:'assets/interior.webp'},
  {id:'engine',   name:'Engine Bay Detail',    desc:'Degreased and dressed — the bay deserves the same standard.',         price:180,  img:'assets/engine.webp'},
  {id:'ppf',      name:'PPF Protection Film',  desc:'Self-healing paint protection film, precision-cut per panel.',        price:4500, img:'assets/ppf.webp'},
];

/* Pure pricing — also used by the flow test */
function computePackage(carId, packageId, addonIds){
  const car = CARS.find(c => c.id === carId) || CARS[0];
  const pkg = PACKAGES.find(p => p.id === packageId) || PACKAGES[0];
  const addons = ADDONS.filter(a => (addonIds || []).includes(a.id));
  const packagePrice = Math.round(pkg.base * car.mult);
  const addonsTotal = addons.reduce((s,a) => s + a.price, 0);
  const hours = pkg.hours + car.extraHours + addons.reduce((s,a) => s + a.hours, 0);
  const shine = Math.min(100, pkg.shine + addons.reduce((s,a) => s + a.shine, 0));
  return {car, pkg, addons, packagePrice, addonsTotal, total: packagePrice + addonsTotal, hours, shine};
}
function formatDuration(hours){
  if(hours >= 12) return '≈ ' + Math.ceil(hours / 8) + ' days (' + hours + ' studio hrs)';
  return hours % 1 === 0 ? hours + ' hours' : hours.toFixed(1) + ' hours';
}
const aed = n => 'AED ' + n.toLocaleString('en-US');

if(typeof module !== 'undefined' && module.exports){
  module.exports = {CARS, PACKAGES, ADDONS, SERVICES, computePackage, formatDuration};
}

if(typeof document !== 'undefined'){
const $ = s => document.querySelector(s);
const state = {car:'sedan', pkg:'essential', addons:new Set()};
const cart = new Map();

/* ---------- Nav ---------- */
const nav = $('#nav');
addEventListener('scroll', () => nav.classList.toggle('scrolled', scrollY > 60), {passive:true});
$('#burger').onclick = () => $('#nav-links').classList.toggle('open');
document.querySelectorAll('#nav-links a').forEach(a => a.onclick = () => $('#nav-links').classList.remove('open'));

/* ---------- Pinned hero scroll-zoom ---------- */
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const heroPin = $('.hero-pin'), heroImg = $('#hero-img'), heroText = $('#hero-text'),
      heroShade = $('#hero-shade'), heroMeta = $('#hero-meta');
let ticking = false;
function heroZoom(){
  if(reduced){ ticking = false; return; }
  const total = heroPin.offsetHeight - innerHeight;
  const p = Math.min(1, Math.max(0, scrollY / total));
  heroImg.style.transform = 'scale(' + (1.02 + p * 0.55) + ')';
  heroImg.style.objectPosition = 'center ' + (55 - p * 14) + '%';
  const fade = Math.max(0, 1 - p * 1.9);
  heroText.style.opacity = fade;
  heroText.style.transform = 'translateY(' + (-p * 90) + 'px)';
  heroMeta.style.opacity = fade;
  heroShade.style.background = 'linear-gradient(180deg,rgba(10,10,11,' + (.6 + p*.3) + '),rgba(10,10,11,' + (.1 + p*.35) + ') 38%,rgba(10,10,11,.94) 90%)';
  ticking = false;
}
addEventListener('scroll', () => { if(!ticking){ ticking = true; requestAnimationFrame(heroZoom); } }, {passive:true});
heroZoom();

/* ---------- Reveal ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
}), {threshold:.14});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg){
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
}

/* ---------- Builder ---------- */
function renderChoices(){
  $('#car-row').innerHTML = CARS.map(c => `
    <button type="button" class="choice ${state.car === c.id ? 'active' : ''}" data-car="${c.id}" role="radio" aria-checked="${state.car === c.id}">
      <h4>${c.name}</h4><p>${c.desc}</p>
      <p class="meta">${c.mult === 1 ? 'Standard rate' : '×' + c.mult.toFixed(1) + ' package rate'}</p>
    </button>`).join('');
  const car = CARS.find(c => c.id === state.car);
  $('#package-col').innerHTML = PACKAGES.map(p => `
    <button type="button" class="choice ${state.pkg === p.id ? 'active' : ''}" data-pkg="${p.id}" role="radio" aria-checked="${state.pkg === p.id}">
      <h4>${p.name} <span class="price">${aed(Math.round(p.base * car.mult))}</span></h4>
      <p>${p.desc}</p>
      <p class="meta">≈ ${formatDuration(p.hours + car.extraHours)} in studio</p>
    </button>`).join('');
  $('#addon-grid').innerHTML = ADDONS.map(a => `
    <button type="button" class="choice addon ${state.addons.has(a.id) ? 'active' : ''}" data-addon="${a.id}" aria-pressed="${state.addons.has(a.id)}">
      <span class="tick">${state.addons.has(a.id) ? '✓' : '+'}</span>
      <h4>${a.name} <span class="price">${aed(a.price)}</span></h4>
      <p>${a.desc}</p>
      <p class="meta">+ ${formatDuration(a.hours)}</p>
    </button>`).join('');
  document.querySelectorAll('[data-car]').forEach(b => b.onclick = () => { state.car = b.dataset.car; renderAll(); });
  document.querySelectorAll('[data-pkg]').forEach(b => b.onclick = () => { state.pkg = b.dataset.pkg; renderAll(); });
  document.querySelectorAll('[data-addon]').forEach(b => b.onclick = () => {
    const id = b.dataset.addon, a = ADDONS.find(x => x.id === id);
    if(state.addons.has(id)){ state.addons.delete(id); toast(a.name + ' removed'); }
    else{ state.addons.add(id); toast(a.name + ' added — ' + aed(a.price)); }
    renderAll();
  });
}

function renderSummary(){
  const r = computePackage(state.car, state.pkg, [...state.addons]);
  const rows = [
    '<li><span>' + r.pkg.name + ' · ' + r.car.name + '</span><span>' + aed(r.packagePrice) + '</span></li>'
  ].concat(r.addons.map(a =>
    '<li><span>+ ' + a.name + '</span><span>' + aed(a.price) + '</span></li>'));
  $('#summary-list').innerHTML = rows.join('');
  $('#summary-duration').textContent = formatDuration(r.hours);
  $('#summary-total').textContent = aed(r.total);
  $('#shine-pct').textContent = r.shine + '%';
  $('#shine-ring').style.setProperty('--shine', r.shine);

  const hint = $('#builder-hint');
  if(r.pkg.id === 'ceramic' && state.addons.has('correction')){
    hint.textContent = 'Good eye — Ceramic Armour already includes multi-stage correction, so the studio may drop that add-on and lower your quote.';
  } else if(r.pkg.id === 'ceramic'){
    hint.textContent = 'Ceramic Armour cures overnight in the dust bay. Plan to leave the car with us — collection is confirmed on WhatsApp.';
  } else if(r.addons.length === 0){
    hint.textContent = 'A clean start. Add Interior Deep Clean or Leather Care if the cabin needs the same attention as the paint.';
  } else if(r.addons.length >= 3){
    hint.textContent = 'The full falcon treatment — inside, outside and under the bonnet. This is our most-booked combination.';
  } else {
    hint.textContent = 'Looking sharp. Your total includes every add-on above — the studio confirms the final quote before work begins.';
  }
  return r;
}
function renderAll(){ renderChoices(); renderSummary(); }
renderAll();

$('#b-date').min = new Date().toISOString().split('T')[0];
$('#book-btn').onclick = () => {
  const r = computePackage(state.car, state.pkg, [...state.addons]);
  const lines = [
    'FalconAuto Care — Detailing Booking',
    'Name: ' + ($('#b-name').value.trim() || '(not given)'),
    'Car type: ' + r.car.name,
    'Package: ' + r.pkg.name + ' — ' + aed(r.packagePrice),
  ];
  if(r.addons.length) lines.push('Add-ons: ' + r.addons.map(a => a.name + ' (' + aed(a.price) + ')').join(', '));
  lines.push('Estimated studio time: ' + formatDuration(r.hours));
  lines.push('Total (demo prices): ' + aed(r.total));
  if($('#b-date').value) lines.push('Preferred drop-off: ' + $('#b-date').value + ' at ' + $('#b-time').value);
  lines.push('Please confirm my slot and final quote.');
  open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your package details');
};

/* ---------- Services rail + cart drawer ---------- */
$('#rail').innerHTML = SERVICES.map(s => `
  <article class="rail-card">
    <div class="img-wrap"><img src="${s.img}" alt="${s.name}" loading="lazy" draggable="false"></div>
    <div class="rc-body"><h3>${s.name}</h3><p>${s.desc}</p>
      <div class="rc-foot">
        <span><span class="from">From · demo</span><span class="price">${aed(s.price)}</span></span>
        <button class="add-btn" data-rail="${s.id}" aria-label="Add ${s.name} to booking">+</button>
      </div>
    </div>
  </article>`).join('');

function renderCart(bump){
  const items = [...cart.values()];
  const total = items.reduce((sum,s) => sum + s.price, 0);
  const badge = $('#cart-badge');
  badge.textContent = items.length;
  if(bump){ badge.classList.add('bump'); setTimeout(() => badge.classList.remove('bump'), 320); }
  $('#drawer-total').textContent = aed(total);
  $('#drawer-empty').style.display = items.length ? 'none' : 'block';
  $('#drawer-book').disabled = items.length === 0;
  $('#drawer-list').innerHTML = items.map(s =>
    '<li><span>' + s.name + '</span><span>' + aed(s.price) +
    '<button class="remove" data-remove="' + s.id + '" aria-label="Remove ' + s.name + '">✕</button></span></li>').join('');
  document.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => toggleService(b.dataset.remove));
  document.querySelectorAll('[data-rail]').forEach(b => {
    const on = cart.has(b.dataset.rail);
    b.classList.toggle('added', on);
    b.textContent = on ? '✓' : '+';
  });
}
function toggleService(id){
  const s = SERVICES.find(x => x.id === id);
  if(cart.has(id)){ cart.delete(id); toast(s.name + ' removed from booking'); }
  else{ cart.set(id, s); toast(s.name + ' added — ' + aed(s.price)); }
  renderCart(true);
}
document.querySelectorAll('[data-rail]').forEach(b => b.onclick = () => toggleService(b.dataset.rail));
renderCart(false);

const rail = $('#rail');
$('#rail-next').onclick = () => rail.scrollBy({left:430, behavior: reduced ? 'auto' : 'smooth'});
$('#rail-prev').onclick = () => rail.scrollBy({left:-430, behavior: reduced ? 'auto' : 'smooth'});
let dragging = false, startX = 0, startScroll = 0, moved = false;
rail.addEventListener('pointerdown', e => { dragging = true; moved = false; startX = e.clientX; startScroll = rail.scrollLeft; rail.classList.add('dragging'); });
addEventListener('pointermove', e => { if(dragging){ const dx = e.clientX - startX; if(Math.abs(dx) > 6) moved = true; rail.scrollLeft = startScroll - dx; } });
addEventListener('pointerup', () => { dragging = false; rail.classList.remove('dragging'); });
rail.addEventListener('click', e => { if(moved){ e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

/* ---------- Drawer ---------- */
const drawer = $('#drawer'), shade = $('#drawer-shade');
function openDrawer(o){ drawer.classList.toggle('on', o); shade.classList.toggle('on', o); }
$('#cart-btn').onclick = () => openDrawer(true);
$('#drawer-close').onclick = () => openDrawer(false);
shade.onclick = () => openDrawer(false);
addEventListener('keydown', e => { if(e.key === 'Escape') openDrawer(false); });

$('#drawer-book').onclick = () => {
  const items = [...cart.values()];
  if(!items.length) return;
  const total = items.reduce((sum,s) => sum + s.price, 0);
  const lines = [
    'FalconAuto Care — Service Booking',
    'Services: ' + items.map(s => s.name + ' (' + aed(s.price) + ')').join(', '),
    'Total (demo prices): ' + aed(total),
    'Please confirm my slot and final quote.',
  ];
  open('https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n')), '_blank');
  toast('Opening WhatsApp with your booking');
};
}
