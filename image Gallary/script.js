
/* ═══════════════════════════════════════════════
   FULLY OFFLINE VERSION
   Every "photo" is an inline SVG, generated on the
   fly and embedded as a data: URI string. There is
   no fetch(), no external image host, and no API
   call anywhere in this file — so nothing can ever
   fail to load, even with no internet connection at
   all. The gallery, search, filters, sort and
   pagination all run against this in-memory array.
═══════════════════════════════════════════════ */

const PAGE_SIZE = 12;

const PHOTOGRAPHERS = [
  'Mara Lindqvist','Theo Aksoy','Priya Nair','Daniel Voss','Yuki Hamasaki',
  'Sofia Marchetti','Owen Bristow','Lena Kowalska','Marcus Bell','Aiko Tanaka',
  'Noah Fairweather','Clara Dubois'
];

const PHOTOS = [
  ph(0,  'architecture','Modern glass facade catching afternoon light','Berlin, Germany','#3b4a5a',800,600,412,'2024-01-08'),
  ph(1,  'nature','Misty mountain ridge at dawn','Banff, Canada','#5c6f57',800,1000,889,'2024-02-14'),
  ph(2,  'portrait','Quiet gaze caught in window light','Lisbon, Portugal','#8a6f5c',800,960,1207,'2024-03-02'),
  ph(3,  'abstract','Layered colour gradients, studio macro','—','#c8a96e',800,800,356,'2024-01-22'),
  ph(4,  'urban','Neon alley glowing after rain','Tokyo, Japan','#1f1f2e',800,1000,1542,'2024-04-11'),
  ph(5,  'minimal','A study in negative space','—','#e8e4da',800,640,278,'2024-02-28'),
  ph(6,  'travel','Cliffside village at golden hour','Santorini, Greece','#4a7d96',800,900,2034,'2024-05-03'),
  ph(7,  'bw','Empty staircase, geometric shadow play','Paris, France','#555555',800,1000,633,'2024-03-19'),
  ph(8,  'architecture','Brutalist concrete stairwell','Tokyo, Japan','#4a4a4a',800,700,498,'2024-01-30'),
  ph(9,  'nature','Sunlight breaking through dense canopy','Black Forest, Germany','#3f5a3a',800,960,721,'2024-04-25'),
  ph(10, 'portrait','Weathered hands holding a tea cup','Kyoto, Japan','#8c7a5e',800,1000,945,'2024-02-09'),
  ph(11, 'abstract','Rust and texture, close macro','—','#7a4a3a',800,700,289,'2024-03-27'),
  ph(12, 'urban','Crosswalk motion blur at night','New York, USA','#2a2a35',800,800,1678,'2024-05-15'),
  ph(13, 'minimal','A single chair in an empty room','—','#d9d4c8',800,900,367,'2024-01-17'),
  ph(14, 'travel','Desert dunes rolling into golden hour','Sahara, Morocco','#c79a5b',800,640,1342,'2024-04-02'),
  ph(15, 'bw','An old fisherman mending his nets','Lofoten, Norway','#666666',800,960,812,'2024-02-21'),
  ph(16, 'architecture','Spiral staircase seen from above','Vatican City','#5a4f3a',800,800,2511,'2024-05-28'),
  ph(17, 'nature','Frost outlining an autumn leaf','—','#7d8f7a',800,640,455,'2024-01-05'),
  ph(18, 'portrait','Street vendor under warm market light','Marrakech, Morocco','#9c6b3f',800,1000,1098,'2024-03-12'),
  ph(19, 'abstract','Liquid ink swirling, macro shot','—','#3a4a6b',800,900,398,'2024-04-19'),
  ph(20, 'urban','Rooftop skyline at the blue hour','Hong Kong','#2f3b4a',800,700,1789,'2024-05-09'),
  ph(21, 'minimal','A plain white wall, one shadow line','—','#e2ded4',800,800,243,'2024-02-04'),
  ph(22, 'travel','Canal houses reflected on still water','Amsterdam, Netherlands','#5a7a8c',800,960,1456,'2024-03-31'),
  ph(23, 'bw','Subway platform, long exposure','London, UK','#5b5b5b',800,700,667,'2024-01-26'),
  ph(24, 'architecture','Cantilevered museum wing','Bilbao, Spain','#6b6b6b',800,900,1023,'2024-04-30'),
  ph(25, 'nature','Tide pools exposed at low tide','Big Sur, USA','#4a6a6a',800,640,589,'2024-02-17'),
  ph(26, 'portrait','A child laughing in golden light','Jaipur, India','#a8763f',800,1000,1311,'2024-05-21'),
  ph(27, 'abstract','Sand ripples, aerial view','Namib Desert, Namibia','#b89461',800,800,332,'2024-03-08'),
  ph(28, 'urban','Market stalls strung with warm lights','Bangkok, Thailand','#7a4f3a',800,960,1567,'2024-04-14'),
  ph(29, 'minimal','A lone tree across a snowfield','—','#cfd6da',800,700,401,'2024-01-12'),
  ph(30, 'travel','Terraced rice fields at first light','Bali, Indonesia','#5c7a4a',800,900,1899,'2024-05-06'),
  ph(31, 'bw','Hands resting on piano keys','Vienna, Austria','#4f4f4f',800,800,756,'2024-02-25'),
];

/* ── tiny deterministic PRNG so each photo's generated
   artwork is stable across re-renders, seeded by id ── */
function seededRandom(seed){
  let s = seed % 2147483647; if (s<=0) s += 2147483646;
  return function(){ s = (s*16807) % 2147483647; return (s-1)/2147483646; };
}

/* lighten/darken a hex color by a flat amount */
function shade(hex, amt){
  const num = parseInt(hex.replace('#',''),16);
  let r=(num>>16)+amt, g=((num>>8)&0x00FF)+amt, b=(num&0x0000FF)+amt;
  r=Math.min(255,Math.max(0,r)); g=Math.min(255,Math.max(0,g)); b=Math.min(255,Math.max(0,b));
  return '#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1);
}

/* build a small abstract "scene" of SVG shapes per category,
   so each card has a distinct, deterministic look */
function buildScene(category, seed, baseColor, w, h){
  const rnd = seededRandom(seed);
  const c1 = baseColor, c2 = shade(baseColor, 45), c3 = shade(baseColor, -45);
  let shapes = '';

  switch(category){
    case 'architecture': {
      const n = 6;
      for(let i=0;i<n;i++){
        const bh = h*(0.3+rnd()*0.5);
        shapes += `<rect x="${(i*w/n).toFixed(1)}" y="${(h-bh).toFixed(1)}" width="${(w/n-4).toFixed(1)}" height="${bh.toFixed(1)}" fill="${i%2?c2:c3}" opacity="0.88"/>`;
      }
      break;
    }
    case 'nature': {
      shapes += `<circle cx="${w*0.78}" cy="${h*0.2}" r="${w*0.07}" fill="${shade(c1,80)}" opacity="0.9"/>`;
      shapes += `<polygon points="0,${h} ${w*0.28},${h*0.45} ${w*0.55},${h}" fill="${c3}" opacity="0.92"/>`;
      shapes += `<polygon points="${w*0.18},${h} ${w*0.55},${h*0.28} ${w*0.88},${h}" fill="${c2}" opacity="0.85"/>`;
      shapes += `<polygon points="${w*0.48},${h} ${w*0.8},${h*0.55} ${w},${h}" fill="${c3}" opacity="0.95"/>`;
      break;
    }
    case 'portrait': {
      shapes += `<circle cx="${w/2}" cy="${h*0.36}" r="${w*0.16}" fill="${c2}"/>`;
      shapes += `<path d="M ${w*0.2} ${h} Q ${w*0.2} ${h*0.6} ${w/2} ${h*0.56} Q ${w*0.8} ${h*0.6} ${w*0.8} ${h} Z" fill="${c2}"/>`;
      break;
    }
    case 'abstract': {
      for(let i=0;i<5;i++){
        const r = w*(0.12+rnd()*0.22);
        shapes += `<circle cx="${(rnd()*w).toFixed(1)}" cy="${(rnd()*h).toFixed(1)}" r="${r.toFixed(1)}" fill="${i%2?c2:c3}" opacity="${(0.35+rnd()*0.35).toFixed(2)}"/>`;
      }
      break;
    }
    case 'urban': {
      const cols = 8, rows = Math.max(3, Math.floor(h/46));
      for(let r=0;r<rows;r++){
        for(let cIdx=0;cIdx<cols;cIdx++){
          if(rnd()>0.55){
            shapes += `<rect x="${(cIdx*(w/cols)+4).toFixed(1)}" y="${(r*46+8).toFixed(1)}" width="${(w/cols-8).toFixed(1)}" height="22" fill="${shade(c1,90)}" opacity="${(0.25+rnd()*0.4).toFixed(2)}"/>`;
          }
        }
      }
      break;
    }
    case 'minimal': {
      shapes += `<rect x="${w*0.6}" y="0" width="${w*0.045}" height="${h}" fill="${c2}" opacity="0.7"/>`;
      break;
    }
    case 'travel': {
      shapes += `<line x1="0" y1="${h*0.62}" x2="${w}" y2="${h*0.62}" stroke="${c3}" stroke-width="2" opacity="0.6"/>`;
      shapes += `<circle cx="${w*0.5}" cy="${h*0.62}" r="${h*0.22}" fill="${shade(c1,80)}" opacity="0.9"/>`;
      break;
    }
    case 'bw': {
      shapes += `<circle cx="${w*0.7}" cy="${h*0.3}" r="${w*0.18}" fill="#cfcfcf" opacity="0.5"/>`;
      shapes += `<rect x="0" y="${h*0.6}" width="${w}" height="${h*0.4}" fill="#2a2a2a" opacity="0.75"/>`;
      shapes += `<line x1="${w*0.1}" y1="${h*0.6}" x2="${w*0.9}" y2="${h*0.18}" stroke="#888" stroke-width="3" opacity="0.6"/>`;
      break;
    }
  }

  const bgTop = category==='bw' ? '#1a1a1a' : c3;
  const bgBot = category==='bw' ? '#4a4a4a' : c1;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">
    <defs><linearGradient id="g${seed}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${bgTop}"/><stop offset="1" stop-color="${bgBot}"/>
    </linearGradient></defs>
    <rect width="${w}" height="${h}" fill="url(#g${seed})"/>
    ${shapes}
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function initials(name){ return name.split(' ').map(w=>w[0]).join('').toUpperCase(); }
function avatarDataUri(name, seed){
  const hue = (seed*53) % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" rx="50" fill="hsl(${hue},42%,38%)"/><text x="50" y="60" font-family="DM Sans, Arial, sans-serif" font-size="36" fill="#f0ede8" text-anchor="middle">${initials(name)}</text></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

/* helper to build a photo record that matches the
   shape the rendering code below expects */
function ph(id, category, description, place, color, w, h, likes, date){
  const [city, country] = place === '—' ? [null, null] : place.split(', ');
  const artwork = buildScene(category, id+1, color, w, h);
  const name = PHOTOGRAPHERS[id % PHOTOGRAPHERS.length];
  const avatar = avatarDataUri(name, id);
  return {
    id: 'p' + id,
    category,
    tags: [category],
    description,
    alt_description: description,
    color,
    width: w,
    height: h,
    likes,
    created_at: date + 'T12:00:00Z',
    location: { city, country },
    urls: { thumb: artwork, small: artwork, regular: artwork, full: artwork },
    links: { html: artwork },
    user: {
      name,
      profile_image: { small: avatar, medium: avatar },
      links: { html: artwork },
    },
  };
}

/* ── STATE ── */
let filteredPhotos = [...PHOTOS];
let visibleCount = 0;
let currentCategory = 'all';
let currentSearch = '';
let currentOrder = 'relevant';
let currentView = 'grid';
let lightboxIdx = 0;
const liked = new Set();

/* ── DOM ── */
const gallery   = document.getElementById('gallery');
const loadWrap  = document.getElementById('loadMoreWrap');
const loadBtn   = document.getElementById('loadMoreBtn');
const statPill  = document.getElementById('statPill');
const resultsLbl= document.getElementById('resultsLabel');
const lbEl      = document.getElementById('lightbox');
const lbImg     = document.getElementById('lbImg');
const lbLoader  = document.getElementById('lbLoader');
const lbCounter = document.getElementById('lbCounter');
const lbTitle   = document.getElementById('lbTitle');
const lbTag     = document.getElementById('lbTag');
const lbDesc    = document.getElementById('lbDesc');
const lbMeta    = document.getElementById('lbMeta');
const lbPhoto   = document.getElementById('lbPhotographer');
const lbLike    = document.getElementById('lbLike');
const lbLink    = document.getElementById('lbUnsplashLink');
const lbDl      = document.getElementById('lbDownload');
const lbStrip   = document.getElementById('lbFilmstrip');
const toastEl   = document.getElementById('toast');

/* ── TOAST ── */
let toastTimer;
function showToast(msg){
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
}

/* ── SKELETONS ── */
function showSkeletons(n=12){
  gallery.innerHTML = '';
  for(let i=0;i<n;i++){
    const s=document.createElement('div');s.className='skeleton';gallery.appendChild(s);
  }
}

/* ── FILTER + SORT (all local, zero network calls) ── */
function applyFilters(){
  let list = PHOTOS.filter(p => {
    const matchesCategory = currentCategory === 'all' || p.tags.includes(currentCategory);
    if(!matchesCategory) return false;
    if(currentSearch){
      const hay = `${p.description} ${p.location.city||''} ${p.location.country||''} ${p.tags.join(' ')} ${p.user.name}`.toLowerCase();
      if(!hay.includes(currentSearch.toLowerCase())) return false;
    }
    return true;
  });
  if(currentOrder === 'latest'){
    list = [...list].sort((a,b) => new Date(b.created_at) - new Date(a.created_at));
  }
  filteredPhotos = list;
}

/* ── RENDER (paginates the static array instead of calling an API) ── */
function renderGallery(reset){
  applyFilters();

  if(reset){
    visibleCount = 0;
    showSkeletons(Math.min(PAGE_SIZE, filteredPhotos.length || 6));
  }

  // tiny delay purely so the skeleton shimmer is visible — not a network wait
  setTimeout(() => {
    if(reset) gallery.innerHTML = '';

    if(!filteredPhotos.length){
      gallery.innerHTML = `
        <div class="gallery-message">
          <svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          <h3>No results found</h3>
          <p>Try a different search term or category.</p>
        </div>`;
      statPill.innerHTML = `<span>0</span> photos`;
      resultsLbl.textContent = '0 shown';
      loadWrap.style.display = 'none';
      return;
    }

    const next = filteredPhotos.slice(visibleCount, visibleCount + PAGE_SIZE);
    next.forEach((p,i) => gallery.appendChild(buildCard(p, visibleCount + i)));
    visibleCount += next.length;

    statPill.innerHTML = `<span>${filteredPhotos.length}</span> photos`;
    resultsLbl.textContent = `${visibleCount} of ${filteredPhotos.length} shown`;
    loadWrap.style.display = visibleCount < filteredPhotos.length ? 'flex' : 'none';

    loadBtn.classList.remove('loading');
    loadBtn.disabled = false;
  }, reset ? 220 : 0);
}

/* ── BUILD CARD ── */
function buildCard(photo, idx){
  const isLiked = liked.has(photo.id);
  const desc = photo.description;
  const loc = [photo.location.city, photo.location.country].filter(Boolean).join(', ');

  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.id = photo.id;

  card.innerHTML = `
    <div class="card-img-wrap">
      <img class="loading"
        src="${photo.urls.small}"
        data-full="${photo.urls.regular}"
        alt="${desc}"
        loading="lazy"
        width="${photo.width}" height="${photo.height}"
      />
      <div class="card-color-strip">
        <div style="flex:1;background:${photo.color}"></div>
      </div>
      <div class="card-overlay">
        <span class="card-tag">${loc || photo.category}</span>
        <div class="card-title">${desc}</div>
        <div class="card-photographer">
          <img src="${photo.user.profile_image.small}" alt="${photo.user.name}" />
          <span>${photo.user.name}</span>
        </div>
      </div>
      <div class="card-actions">
        <button class="card-icon-btn like-btn ${isLiked?'liked':''}" aria-label="Like" data-id="${photo.id}">
          <svg viewBox="0 0 24 24" stroke-width="1.8" fill="${isLiked?'currentColor':'none'}"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        </button>
        <button class="card-icon-btn" aria-label="Expand" data-expand="${idx}">
          <svg viewBox="0 0 24 24"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg>
        </button>
      </div>
    </div>
    <div class="card-meta-row">
      <div>
        <div class="card-tag">${loc || photo.category}</div>
        <div class="card-title">${desc.substring(0,48)}${desc.length>48?'…':''}</div>
        <div class="card-photographer">
          <img src="${photo.user.profile_image.small}" alt="${photo.user.name}" />
          <span>${photo.user.name}</span>
        </div>
      </div>
      <div class="card-meta-row-right">
        <button class="card-icon-btn like-btn ${isLiked?'liked':''}" aria-label="Like" data-id="${photo.id}" style="width:28px;height:28px">
          <svg viewBox="0 0 24 24" stroke-width="1.8" fill="${isLiked?'currentColor':'none'}"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>
        </button>
      </div>
    </div>
  `;

  const img = card.querySelector('img');
  img.addEventListener('load', () => img.classList.replace('loading','loaded'));
  img.addEventListener('error', () => {
    img.src = `data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'><rect width='400' height='300' fill='%23161616'/><text x='200' y='150' text-anchor='middle' fill='%23444' font-size='14' font-family='sans-serif'>Image unavailable</text></svg>`;
    img.classList.replace('loading','loaded');
  });

  card.addEventListener('click', e => {
    if(e.target.closest('.like-btn')){
      const id = e.target.closest('.like-btn').dataset.id;
      toggleLike(id); return;
    }
    const expandBtn = e.target.closest('[data-expand]');
    const expandIdx = expandBtn ? parseInt(expandBtn.dataset.expand) : null;
    openLightbox(expandIdx !== null ? expandIdx : idx);
  });

  return card;
}

/* ── LIKE ── */
function toggleLike(id){
  if(liked.has(id)){ liked.delete(id); showToast('Removed from likes'); }
  else { liked.add(id); showToast('❤ Added to likes'); }
  document.querySelectorAll(`.like-btn[data-id="${id}"]`).forEach(btn => {
    const isNowLiked = liked.has(id);
    btn.classList.toggle('liked', isNowLiked);
    const path = btn.querySelector('path');
    if(path) path.setAttribute('fill', isNowLiked ? 'currentColor' : 'none');
  });
  if(lbEl.classList.contains('open') && filteredPhotos[lightboxIdx]?.id === id){
    lbLike.classList.toggle('liked', liked.has(id));
  }
}

/* ── LIGHTBOX ── */
function openLightbox(idx){
  lightboxIdx = idx;
  updateLightbox();
  lbEl.classList.add('open');
  document.body.style.overflow = 'hidden';
  buildFilmstrip();
}
function closeLightbox(){
  lbEl.classList.remove('open');
  document.body.style.overflow = '';
}

function updateLightbox(){
  const p = filteredPhotos[lightboxIdx];
  if(!p) return;

  lbImg.style.opacity = '0';
  lbImg.style.transform = 'scale(0.97) translateY(6px)';
  lbLoader.style.display = 'flex';

  lbImg.onload = () => { lbLoader.style.display='none'; };
  lbImg.onerror = () => { lbLoader.style.display='none'; };
  setTimeout(()=>{
    lbImg.src = p.urls.regular;
    lbImg.alt = p.description;
    lbImg.style.opacity='';
    lbImg.style.transform='';
  }, 60);

  const loc = [p.location.city, p.location.country].filter(Boolean).join(', ');

  lbTag.textContent = loc || p.category;
  lbTitle.textContent = p.description;
  lbDesc.textContent = '';

  lbMeta.innerHTML = `
    <span class="lb-meta-item"><svg viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>${p.width}×${p.height}</span>
    <span class="lb-meta-item"><svg viewBox="0 0 24 24"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>${p.likes.toLocaleString()} likes</span>
    <span class="lb-meta-item"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>${new Date(p.created_at).toLocaleDateString('en',{year:'numeric',month:'short',day:'numeric'})}</span>
  `;

  lbPhoto.innerHTML = `
    <img src="${p.user.profile_image.medium}" alt="${p.user.name}"/>
    <span style="font-size:0.78rem;color:var(--text-muted)">by</span>
    <a href="${p.user.links.html}" target="_blank" rel="noopener">${p.user.name}</a>
  `;

  lbLike.classList.toggle('liked', liked.has(p.id));
  lbLink.href = p.links.html;
  lbDl.onclick = () => downloadPhoto(p);
  lbLike.onclick = () => toggleLike(p.id);
  lbCounter.textContent = `${lightboxIdx+1} / ${filteredPhotos.length}`;

  document.querySelectorAll('.lb-thumb').forEach((t,i) => t.classList.toggle('active', i===lightboxIdx));
  const active = document.querySelector('.lb-thumb.active');
  if(active) active.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
}

function buildFilmstrip(){
  lbStrip.innerHTML = '';
  filteredPhotos.forEach((p,i) => {
    const t = document.createElement('div');
    t.className = `lb-thumb ${i===lightboxIdx?'active':''}`;
    t.innerHTML = `<img src="${p.urls.thumb}" alt="" loading="lazy"/>`;
    t.addEventListener('click', () => { lightboxIdx=i; updateLightbox(); });
    lbStrip.appendChild(t);
  });
}

/* download — straight from the static URL, no API call needed */
function downloadPhoto(photo){
  const a = document.createElement('a');
  a.href = photo.urls.full;
  a.download = `lens-${photo.id}.jpg`;
  a.target = '_blank';
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('⬇ Download started');
}

/* ── LIGHTBOX NAV ── */
document.getElementById('lbClose').addEventListener('click', closeLightbox);
document.getElementById('lbPrev').addEventListener('click', () => {
  lightboxIdx = (lightboxIdx - 1 + filteredPhotos.length) % filteredPhotos.length;
  updateLightbox();
});
document.getElementById('lbNext').addEventListener('click', () => {
  lightboxIdx = (lightboxIdx + 1) % filteredPhotos.length;
  updateLightbox();
});
lbEl.addEventListener('click', e => {
  if(e.target === lbEl) closeLightbox();
});
document.addEventListener('keydown', e => {
  if(!lbEl.classList.contains('open')) return;
  if(e.key==='Escape') closeLightbox();
  if(e.key==='ArrowLeft'){ lightboxIdx=(lightboxIdx-1+filteredPhotos.length)%filteredPhotos.length; updateLightbox(); }
  if(e.key==='ArrowRight'){ lightboxIdx=(lightboxIdx+1)%filteredPhotos.length; updateLightbox(); }
});
let touchX=0;
lbEl.addEventListener('touchstart', e=>touchX=e.touches[0].clientX,{passive:true});
lbEl.addEventListener('touchend', e=>{
  const dx=e.changedTouches[0].clientX-touchX;
  if(Math.abs(dx)<40) return;
  if(dx<0){ lightboxIdx=(lightboxIdx+1)%filteredPhotos.length; }
  else { lightboxIdx=(lightboxIdx-1+filteredPhotos.length)%filteredPhotos.length; }
  updateLightbox();
});

/* ── TOPIC FILTER ── */
document.getElementById('topicBar').addEventListener('click', e=>{
  const btn=e.target.closest('.topic-btn');
  if(!btn) return;
  document.querySelectorAll('.topic-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  currentCategory = btn.dataset.cat;
  renderGallery(true);
});

/* ── SEARCH (filters the in-memory array, no requests) ── */
let searchTimer;
document.getElementById('searchInput').addEventListener('input', e=>{
  clearTimeout(searchTimer);
  searchTimer = setTimeout(()=>{
    currentSearch = e.target.value.trim();
    renderGallery(true);
  }, 280);
});
document.getElementById('searchClear').addEventListener('click', ()=>{
  const inp = document.getElementById('searchInput');
  inp.value=''; currentSearch='';
  renderGallery(true);
});

/* ── SORT ── */
document.getElementById('sortSelect').addEventListener('change', e=>{
  currentOrder = e.target.value;
  renderGallery(true);
});

/* ── LOAD MORE (paginates the local array) ── */
loadBtn.addEventListener('click', ()=>{
  loadBtn.classList.add('loading');
  loadBtn.disabled = true;
  renderGallery(false);
});

/* ── VIEW TOGGLE ── */
document.querySelectorAll('.view-btn').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    document.querySelectorAll('.view-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    currentView = btn.dataset.view;
    gallery.className = `gallery view-${currentView}`;
  });
});

/* ── INIT ── */
renderGallery(true);
