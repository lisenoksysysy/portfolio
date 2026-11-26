const byId = id => document.getElementById(id);
const historyPage = new URLSearchParams(location.search).get('page') === 'history';
byId('home').hidden = historyPage;
byId('history').hidden = !historyPage;
document.body.classList.toggle('history-page', historyPage);

const topBar = document.querySelector('.top');
function updateTopHeight() {
  document.documentElement.style.setProperty('--top-height', topBar.getBoundingClientRect().height + 'px');
}
updateTopHeight();
new ResizeObserver(updateTopHeight).observe(topBar);

function updateTopState() {
  topBar.classList.toggle('is-scrolled', window.scrollY > 8);
}
updateTopState();
window.addEventListener('scroll', updateTopState, { passive: true });

if (historyPage) {
  document.title = 'История кофейни — MR.KLЁN';
  byId('history-link').setAttribute('aria-current', 'page');
}

function workingDuration(now = new Date()) {
  const dateParts = new Intl.DateTimeFormat('en', {
    timeZone: 'Europe/Moscow', year: 'numeric', month: 'numeric',
  }).formatToParts(now);
  const year = Number(dateParts.find(part => part.type === 'year').value);
  const month = Number(dateParts.find(part => part.type === 'month').value);
  const months = Math.max(0, (year - cafe.opened.year) * 12 + month - cafe.opened.month);
  const yearsLabel = new Intl.NumberFormat('ru-RU', {
    style: 'unit', unit: 'year', unitDisplay: 'long',
  }).format(Math.floor(months / 12));
  const monthsLabel = new Intl.NumberFormat('ru-RU', {
    style: 'unit', unit: 'month', unitDisplay: 'long',
  }).format(months % 12);
  return { yearsLabel, monthsLabel };
}

function updateWorkingDuration() {
  const { yearsLabel, monthsLabel } = workingDuration();
  document.querySelectorAll('[data-years]').forEach(node => { node.textContent = yearsLabel; });
  document.querySelectorAll('[data-months]').forEach(node => { node.textContent = monthsLabel; });
}
updateWorkingDuration();
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateWorkingDuration();
});

const money = amount => new Intl.NumberFormat('ru-RU').format(amount) + ' ₽';
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const reveals = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    if (!motion.matches) entry.target.classList.add('enter');
    reveals.unobserve(entry.target);
  }
}, {threshold: .12});
document.querySelectorAll('.reveal').forEach(element => reveals.observe(element));

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

const detail = byId('detail');
const variants = byId('variants');
const photo = byId('detail-photo');
let opener;
function showDish(dish, card) {
  opener = card;
  photo.src = 'assets/' + dish.photo;
  photo.alt = dish.name;
  byId('detail-title').textContent = dish.name;
  byId('detail-ingredients').textContent = dish.ingredients;
  variants.querySelectorAll('label').forEach(label => label.remove());
  dish.variants.forEach(([size, price], index) => {
    const label = element('label', 'option');
    const input = element('input');
    input.type = 'radio';
    input.name = 'portion';
    input.checked = index === 0;
    input.addEventListener('change', () => {
      byId('detail-price').textContent = money(price);
    });
    label.append(input, document.createTextNode(size + ' · ' + money(price)));
    variants.append(label);
  });
  byId('detail-price').textContent = money(dish.variants[0][1]);
  detail.showModal();
}
detail.querySelector('.close').addEventListener('click', () => detail.close());
detail.addEventListener('click', event => {
  if (event.target === detail) detail.close();
});
detail.addEventListener('close', () => opener?.focus({preventScroll:true}));

const categoryButtons = [];
function render(category) {
  categoryButtons.forEach(button => button.setAttribute('aria-pressed', button.textContent === category));
  const cards = byId('cards');
  cards.querySelectorAll('.card').forEach(card => reveals.unobserve(card));
  cards.replaceChildren();
  const selection = category === categories[0] ? dishes : dishes.filter(dish => dish.category === category);
  selection.forEach(dish => {
    const card = element('button', 'card');
    card.type = 'button';
    card.setAttribute('aria-haspopup', 'dialog');
    const image = element('img');
    image.src = 'assets/' + dish.photo;
    image.alt = '';
    image.loading = 'lazy';
    image.width = 620;
    image.height = 400;
    const body = element('span', 'card-body');
    const text = element('span');
    text.append(element('span', 'card-name', dish.name), element('span', 'size', dish.variants.map(([size]) => size).join(' / ')));
    const lowest = Math.min(...dish.variants.map(([, price]) => price));
    body.append(text, element('span', 'price', (dish.variants.length > 1 ? 'от ' : '') + money(lowest)));
    card.append(image, body);
    card.addEventListener('click', () => showDish(dish, card));
    cards.append(card);
    reveals.observe(card);
  });
}
if (!historyPage) {
  categories.forEach(category => {
    const button = element('button', '', category);
    button.type = 'button';
    button.addEventListener('click', () => render(category));
    categoryButtons.push(button);
    byId('categories').append(button);
  });
  render(categories[0]);
}

const numberFormat = new Intl.NumberFormat('ru-RU');
const counter = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    counter.unobserve(entry.target);
    if (motion.matches) continue;
    const start = performance.now();
    function frame(time) {
      const progress = Math.min(1, Math.max(0, (time - start) / 1050));
      const count = motion.matches ? 20000 : Math.round(20000 * (1 - (1 - progress) ** 3));
      entry.target.textContent = numberFormat.format(count) + '+';
      if (progress < 1 && !motion.matches) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
}, {threshold:.4});
document.querySelectorAll('main:not([hidden]) [data-count]').forEach(node => counter.observe(node));

byId('address').textContent = cafe.address || 'Контакты уточняются.';
const contactLinks = [
  ['Позвонить', cafe.phone && 'tel:' + cafe.phone],
  ['Построить маршрут', cafe.route],
  ...cafe.socials,
];
contactLinks.forEach(([label, href]) => {
  if (!href) return;
  const anchor = element('a', 'outline', label);
  anchor.href = href;
  byId('contact-actions').append(anchor);
});

const heroRoute = document.querySelector('[data-contact="route"]');
heroRoute.href = cafe.route || '#contacts';
heroRoute.textContent = cafe.address || 'Как нас найти';

const heroPhone = document.querySelector('[data-contact="phone"]');
heroPhone.href = cafe.phone ? 'tel:' + cafe.phone : '#contacts';
heroPhone.textContent = cafe.phone
  ? cafe.phone.replace(/^\+7(\d{3})(\d{3})(\d{2})(\d{2})$/, '+7 ($1) $2-$3-$4')
  : 'Контакты';

const heroSocial = document.querySelector('[data-contact="social"]');
heroSocial.href = cafe.socials[0]?.[1] || '#contacts';
heroSocial.textContent = cafe.socials[0]?.[0] || 'Контакты';
