/* app.js
  Single-page frontend: dynamic menu, cart (localStorage), WhatsApp reservation with order + date/time/name,
  lazy loading, lightbox, map setup.
*/

const WH_NUMBER = "+212634447206";
const WH_BASE = `https://wa.me/${WH_NUMBER.replace(/\D/g,'')}`;

const menuData = [
  // STARTERS
  { id:"s1", category:"starters", name:"Foie Gras Poêlé", desc:"Pan-seared foie gras, compote de figues, pain brioché", price:120, img:"Foie Gras Poêlé.jpg" },
  { id:"s1", category:"starters", name:"Foie Gras Poêlé", desc:"Pan-seared foie gras, compote de figues, pain brioché", price:120, img:"Velouté de Champignons.jpg" },
  { id:"s2", category:"starters", name:"Carpaccio de Bœuf", desc:"Thin-sliced beef with parmesan, roquette & truffle oil", price:95, img:"Carpaccio de Bœuf.jpg" },
  { id:"s3", category:"starters", name:"Tartare de Saumon", desc:"Fresh salmon diced with herbs, lemon & avocado", price:85, img:"Tartare de Saumon.jpg" },
  { id:"s4", category:"starters", name:"Velouté de Champignons", desc:"Creamy wild mushroom soup with truffle oil", price:55, img:"Velouté de Champignons.jpg" },
    { id:"s1", category:"starters", name:"Foie Gras Poêlé", desc:"Pan-seared foie gras, compote de figues, pain brioché", price:120, img:"Foie Gras Poêlé.jpg" },
  { id:"s1", category:"starters", name:"Foie Gras Poêlé", desc:"Pan-seared foie gras, compote de figues, pain brioché", price:120, img:"Carpaccio de Bœuf.jpg" },
  { id:"s2", category:"starters", name:"Carpaccio de Bœuf", desc:"Thin-sliced beef with parmesan, roquette & truffle oil", price:95, img:"Carpaccio de Bœuf.jpg" },
  { id:"s3", category:"starters", name:"Tartare de Saumon", desc:"Fresh salmon diced with herbs, lemon & avocado", price:85, img:"Tartare de Saumon.jpg" },
  { id:"s4", category:"starters", name:"Velouté de Champignons", desc:"Creamy wild mushroom soup with truffle oil", price:55, img:"Velouté de Champignons.jpg" },

  // MAINS
  { id:"m1", category:"mains", name:"Filet de Turbot Rôti", desc:"Roasted turbot, beurre citronné, seasonal vegetables", price:160, img:"Filet de Turbot Rôti.jpg" },
  { id:"m2", category:"mains", name:"Entrecôte Black Angus", desc:"250g Angus steak, pepper sauce, house fries", price:220, img:"Entrecôte Black Angus.jpg" },
  { id:"m3", category:"mains", name:"Magret de Canard au Miel", desc:"Honey-glazed duck breast with sweet potato purée", price:145, img:"Magret de Canard au Miel.jpg" },
  { id:"m4", category:"mains", name:"Risotto aux Truffes", desc:"Creamy risotto with black truffle shavings", price:140, img:"Risotto aux Truffes.jpg" },
  { id:"m5", category:"mains", name:"Linguine aux Fruits de Mer", desc:"Linguine with shrimp, calamari & clams in light tomato", price:125, img:"Linguine aux Fruits de Mer.jpg" },

  // DESSERTS
  { id:"d1", category:"desserts", name:"Fondant au Chocolat", desc:"Warm chocolate cake, vanilla ice cream", price:55, img:"Fondant au Chocolat.jpg" },
  { id:"d2", category:"desserts", name:"Crème Brûlée à la Vanille", desc:"Vanilla custard with caramelized sugar", price:45, img:"Crème Brûlée à la Vanille.jpg" },
  { id:"d3", category:"desserts", name:"Tarte Tatin", desc:"Caramelized apple tart with cream", price:50, img:"Tarte Tatin.jpg" }
];

const CART_KEY = "jardin_cart_v1";
let cart = JSON.parse(localStorage.getItem(CART_KEY) || "{}");

/* helpers */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));

document.addEventListener('DOMContentLoaded', () => {
  renderMenu();
  setupFilters();
  setupButtons();
  restoreCart();
  lazyLoad();
  setupGallery();
  setupMap();
  revealOnScroll();
});

/* render menu */
function renderMenu(filter = "all") {
  const grid = $("#menuGrid");
  grid.innerHTML = "";
  const items = menuData.filter(i => filter === "all" ? true : i.category === filter);
  items.forEach(it => {
    const card = document.createElement('article');
    card.className = "card";
    card.innerHTML = `
      <div class="thumb"><img data-src="${it.img}" alt="${it.name}" class="lazy" /></div>
      <h3>${it.name}</h3>
      <p class="muted small">${it.desc}</p>
      <div class="meta">
        <div class="price">${it.price.toFixed(2)} MAD</div>
        <button class="btn text add" data-id="${it.id}">I want this!</button>
      </div>
    `;
    // tilt effect
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width/2);
      const dy = e.clientY - (r.top + r.height/2);
      const rotY = dx / 25;
      const rotX = -dy / 25;
      card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => card.style.transform = '');

    grid.appendChild(card);
  });

  // attach add handlers
  $$('.add').forEach(b => b.addEventListener('click', e => addToCart(e.currentTarget.dataset.id)));
  lazyLoad(); // ensure new images load
}

/* filters */
function setupFilters(){
  $$('.filter').forEach(btn => {
    btn.addEventListener('click', e => {
      $$('.filter').forEach(f => f.classList.remove('active'));
      e.currentTarget.classList.add('active');
      const f = e.currentTarget.dataset.filter;
      renderMenu(f);
    });
  });
}

/* cart functions */
function addToCart(id){
  const item = menuData.find(m => m.id === id);
  if(!item) return;
  if(!cart[id]) cart[id] = {...item, qty:0};
  cart[id].qty += 1;
  saveCart();
  renderCart();
  flash(`${item.name} ajouté`);
}
function saveCart(){ localStorage.setItem(CART_KEY, JSON.stringify(cart)); }
function renderCart(){
  const container = $("#cartList");
  const keys = Object.keys(cart);
  if(keys.length === 0){ container.innerHTML = "<p class='muted'>Aucun plat pour le moment</p>"; return; }
  container.innerHTML = "";
  keys.forEach(k => {
    const it = cart[k];
    const row = document.createElement('div');
    row.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center"><div><strong>${it.name}</strong> x ${it.qty}</div><div>${(it.price*it.qty).toFixed(2)} MAD</div></div>`;
    container.appendChild(row);
  });
}
function clearCart(){ cart = {}; saveCart(); renderCart(); }
function restoreCart(){ const saved = JSON.parse(localStorage.getItem(CART_KEY) || "{}"); cart = saved || {}; renderCart(); }

/* confirm reservation -> whatsapp */
function confirm(){
  const name = $("#resName").value.trim();
  const date = $("#resDate").value;
  const time = $("#resTime").value;
  if(Object.keys(cart).length === 0){ alert("Please add at least one dish."); return; }
  if(!name || !date || !time){ alert("Please enter name, date and time."); return; }
  const items = Object.values(cart).map(i => `${i.name} x${i.qty}`).join(", ");
  const msg = `Hello, I would like to reserve a table on ${date} at ${time}. Name: ${name}. Order: ${items}.`;
  const url = `${WH_BASE}?text=${encodeURIComponent(msg)}`;
  window.open(url, '_blank');
}

/* setup buttons */
function setupButtons(){
  $("#heroReserve").addEventListener('click', () => openSimple());
  $("#reserveNow").addEventListener('click', () => openSimple());
  $("#confirm").addEventListener('click', confirm);
  $("#clear").addEventListener('click', clearCart);
}

/* simple reserve without items */
function openSimple(){
  const msg = "Hello, I would like to reserve a table.";
  window.open(`${WH_BASE}?text=${encodeURIComponent(msg)}`, '_blank');
}

/* lazy load using IntersectionObserver */
function lazyLoad(){
  const lazy = Array.from($$('.lazy'));
  if('IntersectionObserver' in window){
    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach(en => {
        if(en.isIntersecting){
          const img = en.target;
          const src = img.dataset.src;
          if(src){ img.src = src; img.onload = () => { img.style.opacity = 1; img.style.transform = 'translateY(0)'; }; }
          o.unobserve(img);
        }
      });
    }, { rootMargin: '120px' });
    lazy.forEach(i => obs.observe(i));
  } else {
    lazy.forEach(i => { i.src = i.dataset.src; i.style.opacity = 1; });
  }
}

/* gallery lightbox */
function setupGallery(){
  $$('.gallery-item').forEach(img => {
    img.addEventListener('click', e => {
      const src = e.currentTarget.dataset.src || e.currentTarget.src;
      openLightbox(src);
    });
  });
}
function openLightbox(src){
  const box = $("#lightbox");
  const img = $("#lightImg");
  img.src = src;
  box.hidden = false;
}
function closeLightbox(){ const box = $("#lightbox"); box.hidden = true; $("#lightImg").src = ""; }
document.addEventListener('click', e => {
  if(e.target && e.target.id === 'closeLight') closeLightbox();
  if(e.target && e.target.id === 'lightbox') closeLightbox();
});

/* map setup */
function setupMap(){
  const short = "https://maps.app.goo.gl/wRyFn4hNoy6ftd5o6";
  $("#directions").href = short;
  // build simple embed to show location (use address)
  const q = encodeURIComponent("Rue Nichakra Rahal, Casablanca");
  $("#mapIframe").src = `https://www.google.com/maps?q=${q}&output=embed`;
}

/* small flash */
function flash(txt){
  const el = document.createElement('div');
  el.textContent = txt;
  el.style.position = 'fixed';
  el.style.bottom = '20px';
  el.style.left = '50%';
  el.style.transform = 'translateX(-50%)';
  el.style.background = 'rgba(0,0,0,0.6)';
  el.style.color = '#fff';
  el.style.padding = '8px 12px';
  el.style.borderRadius = '8px';
  el.style.zIndex = 9999;
  document.body.appendChild(el);
  setTimeout(()=> el.style.opacity = 0, 1500);
  setTimeout(()=> el.remove(), 2200);
}

/* reveal on scroll for gallery & cards */
function revealOnScroll(){
  const elems = [...$$('.gallery-item'), ...$$('.card')];
  if(!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver((entries, o) => {
    entries.forEach(en => {
      if(en.isIntersecting){
        en.target.classList.add('appear');
        o.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });
  elems.forEach(e => io.observe(e));
}

/* open lightbox close button */
document.addEventListener('keydown', e => {
  if(e.key === 'Escape') closeLightbox();
});

