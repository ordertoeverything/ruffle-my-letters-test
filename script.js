const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const shelf = document.querySelector('.shelf-scene');
const books = [...shelf.querySelectorAll('.shelf-book')];
const pullout = shelf.querySelector('.pullout');
const object = pullout.querySelector('.pullout-object');
const shelfDescription = document.querySelector('#shelf-description');
const shelfLink = document.querySelector('#shelf-link');
const bookDetails = [
  ['Individual reading help, with time to practice at your own pace.', 'Explore reading services', '#reading'],
  ['Patient reading support for learners with dyslexia and other reading difficulties.', 'About reading support', '#reading'],
  ['The story behind Ruffle My Letters.', 'Meet Julia', '#about'],
  ['Fabric reading guides, fidget bookmarks, and a little creativity between the pages.', 'See what I make', '#bookshop'],
  ['Books to treasure, handmade reading tools, and clocks made from real books.', 'Visit the bookshop', '#bookshop'],
];
let selectedBook = -1;
let bookAnimation;

function selectBook(index, animateBook = true) {
  bookAnimation?.cancel();
  if (selectedBook === index) index = -1;
  selectedBook = index;
  books.forEach((book, i) => {
    book.classList.toggle('active', i === index);
    book.setAttribute('aria-pressed', String(i === index));
  });
  pullout.hidden = index === -1;
  shelfLink.hidden = index === -1;
  if (index === -1) {
    shelfDescription.textContent = "Choose a book to see what's inside.";
    return;
  }
  const book = books[index];
  const dock = pullout.getBoundingClientRect();
  const spineBox = book.getBoundingClientRect();
  const origin = Math.round(spineBox.left + spineBox.width / 2 - dock.left - dock.width / 2);
  const rise = Math.round(spineBox.top + spineBox.height / 2 - dock.top - dock.height / 2);
  pullout.className = 'pullout ' + book.classList[1];
  object.replaceChildren(book.querySelector('.book-cover').cloneNode(true));
  const [description, label, href] = bookDetails[index];
  shelfDescription.textContent = description;
  shelfLink.textContent = label;
  shelfLink.href = href;

  if (animateBook && !reducedMotion.matches) {
    const settledTransform = getComputedStyle(object).getPropertyValue('--book-settle-transform').trim();
    bookAnimation = object.animate([
      { transform: `translate(${origin}px,${rise}px) translateZ(-10px) rotate(0deg) scale(.89) rotateY(80deg)`, opacity:.45 },
      { transform: `translate(${origin + 6}px,${rise - 8}px) translateZ(54px) rotate(0deg) scale(.92) rotateY(70deg)`, opacity:1, offset:.25 },
      { transform: `translate(${origin * .39}px,-26px) translateZ(58px) rotate(-2deg) scale(1) rotateY(33deg)`, offset:.57 },
      { transform: 'translate(0,-6px) translateZ(72px) rotate(-3deg) scale(.94) rotateY(2deg)', offset:.84 },
      { transform: settledTransform },
    ], { duration:1320, easing:'cubic-bezier(.25,.57,.37,1)' });
  }
}

books.forEach((book, index) => {
  book.addEventListener('click', () => selectBook(index));
  book.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Escape'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Escape') {
      if (selectedBook !== -1) selectBook(selectedBook);
      return;
    }
    const step = event.key === 'ArrowRight' ? 1 : -1;
    books[(index + step + books.length) % books.length].focus();
  });
});

selectBook(2, false);

const gallery = document.querySelector('#gallery');
const cards = [...gallery.querySelectorAll('.orbit-card')];
const ring = gallery.querySelector('.orbit-ring');
const caption = document.querySelector('#photo-caption');
const captions = ['A little focus for the next line', 'Colorful company for a good book', 'A playful print between the pages', 'One sentence at a time', 'Made for time between the pages', 'One line in view', 'A closer look at the fabric', 'A guide right where it belongs.'];
// Product destinations are configured per photo in index.html. Empty URLs stay browse-only.
const productLinks = cards.map(card => {
  const value = card.dataset.productUrl?.trim();
  if (!value) return null;
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
});
const photoLabels = cards.map(card => card.getAttribute('aria-label'));
const count = cards.length;
let position = 0;
let destination = 0;
let activePhoto = -1;
let hoverDirection = 0;
let lastFrame = 0;
let frame = 0;
let drag = null;
let ignoreClickUntil = 0;
let wheelSettle;

function wrap(value, period) {
  return ((value % period) + period) % period;
}

const stripCount = 12;
const faces = cards.map((card, index) => {
  card.style.setProperty('--card-angle', `${index * 360 / count}deg`);
  const image = card.querySelector('img');
  const face = document.createElement('span');
  face.className = 'orbit-face';
  face.setAttribute('aria-hidden', 'true');
  const strips = Array.from({ length:stripCount }, () => {
    const strip = document.createElement('span');
    strip.className = 'orbit-strip';
    strip.style.backgroundImage = `url("${image.getAttribute('src')}")`;
    face.appendChild(strip);
    return strip;
  });
  card.appendChild(face);
  return { face, strips };
});

function shapeRing() {
  const width = gallery.clientWidth;
  const radius = Math.min(320, Math.max(111, width * .33));
  const cardArc = Math.PI * 2 / count * .81;
  const cardWidth = radius * cardArc;
  const stripWidth = cardWidth / stripCount;
  gallery.style.setProperty('--radius', `${radius}px`);
  gallery.style.setProperty('--photo-width', `${cardWidth}px`);
  gallery.style.setProperty('--photo-height', `${cardWidth * 1.04}px`);
  faces.forEach(({strips}) => {
    strips.forEach((strip, index) => {
      const angle = ((index + .5) / stripCount - .5) * cardArc;
      const x = radius * Math.sin(angle);
      const z = radius * (Math.cos(angle) - 1);
      strip.style.setProperty('--strip-width', `${stripWidth}px`);
      strip.style.backgroundPosition = `${-index * stripWidth}px center`;
      strip.style.transform = `translate3d(${x}px,0,${z}px) rotateY(${angle}rad)`;
    });
  });
}
shapeRing();
new ResizeObserver(shapeRing).observe(gallery);

function paint() {
  ring.style.setProperty('--ring-angle', `${-position * 360 / count}deg`);
  const focused = wrap(Math.round(position), count);
  cards.forEach((card, index) => {
    const direction = Math.cos((index - position) * 2 * Math.PI / count);
    faces[index].face.style.setProperty('--shade', String(Math.max(.25, Math.min(1, .72 + direction * .5))));
    if (activePhoto !== focused) {
      card.setAttribute('aria-pressed', String(focused === index));
      card.setAttribute('aria-label', focused === index && productLinks[index]
        ? `View item: ${card.querySelector('img').alt} (opens in a new tab)`
        : photoLabels[index]);
      card.tabIndex = focused === index ? 0 : -1;
    }
  });
  if (activePhoto !== focused) {
    caption.textContent = captions[focused];
    activePhoto = focused;
  }
}

function animate(time) {
  const dt = lastFrame ? Math.min(36, time - lastFrame) : 16;
  lastFrame = time;
  if (hoverDirection && !drag && !reducedMotion.matches) {
    destination += hoverDirection * dt * .00056;
  }
  const difference = destination - position;
  if (reducedMotion.matches || Math.abs(difference) < .002) {
    position = destination;
  } else {
    position += difference * Math.min(1, dt * (drag ? .046 : .012));
  }
  paint();
  frame = 0;
  if (hoverDirection || position !== destination) wake();
  else lastFrame = 0;
}

function wake() {
  if (!frame) frame = requestAnimationFrame(animate);
}

function advance(step) {
  hoverDirection = 0;
  destination = Math.round(destination) + step;
  wake();
}

function snap() {
  destination = Math.round(destination);
  wake();
}

document.querySelector('#gallery-prev').addEventListener('click', () => advance(-1));
document.querySelector('#gallery-next').addEventListener('click', () => advance(1));
gallery.addEventListener('keydown', event => {
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  advance(event.key === 'ArrowRight' ? 1 : -1);
});
gallery.addEventListener('pointermove', event => {
  if (drag) {
    const delta = event.clientX - drag.x;
    if (Math.abs(delta) > 8 && !drag.moved) {
      drag.moved = true;
      gallery.setPointerCapture(event.pointerId);
    }
    if (drag.moved) destination = drag.start - delta / (cards[0].offsetWidth * .66);
  } else if (event.pointerType === 'mouse' && !reducedMotion.matches) {
    const box = gallery.getBoundingClientRect();
    const relative = (event.clientX - box.left) / box.width;
    hoverDirection = relative < .48 ? -.85 : .85;
  }
  wake();
});
gallery.addEventListener('pointerleave', () => {
  hoverDirection = 0;
  if (!drag) snap();
});
gallery.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  hoverDirection = 0;
  drag = { x:event.clientX, start:destination, moved:false };
});
function finishDrag() {
  if (!drag) return;
  if (drag.moved) ignoreClickUntil = performance.now() + 250;
  drag = null;
  snap();
}
window.addEventListener('pointerup', finishDrag);
window.addEventListener('pointercancel', finishDrag);
gallery.addEventListener('wheel', event => {
  const delta = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX;
  if (!delta || (!event.shiftKey && Math.abs(delta) <= Math.abs(event.deltaY))) return;
  event.preventDefault();
  hoverDirection = 0;
  destination += delta * (event.deltaMode === 1 ? 24 : 1) / (cards[0].offsetWidth * .68);
  clearTimeout(wheelSettle);
  wheelSettle = setTimeout(snap, 140);
  wake();
}, { passive:false });
cards.forEach((card, index) => {
  card.addEventListener('click', () => {
    if (performance.now() < ignoreClickUntil) return;
    hoverDirection = 0;
    const nearest = Math.round(position);
    if (wrap(nearest, count) === index && Math.abs(destination - position) < .05 && productLinks[index]) {
      window.open(productLinks[index], '_blank', 'noopener,noreferrer');
      return;
    }
    destination = nearest + wrap(index - nearest + Math.floor(count / 2), count) - Math.floor(count / 2);
    wake();
  });
});
reducedMotion.addEventListener('change', () => {
  hoverDirection = 0;
  snap();
});
window.addEventListener('resize', paint);
paint();
