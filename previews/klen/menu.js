// Replace sample dishes, photo paths and contact details here.
const cafe = {
  opened: { year: 2023, month: 4 },
  address: 'Дзержинск, проспект Ленина, 67',
  phone: '+79092879099',
  route: 'https://yandex.ru/maps/?mode=routes&rtext=~Дзержинск%2C%20проспект%20Ленина%2C%2067&rtt=auto',
  socials: [['ВКонтакте', 'https://vk.ru/mr.klen_kofe']],
};

const categories = ['Всё меню', 'Кофе', 'Завтраки', 'Боулы', 'Авторские чаи', 'Десерты'];

const dishes = [
  {name:'Капучино', category:'Кофе', photo:'coffee.jpg', ingredients:'Эспрессо из зерна местной обжарки и молоко с бархатистой пенкой.', variants:[['250 мл',230],['350 мл',290]]},
  {name:'Овсяная каша с ягодами', category:'Завтраки', photo:'porridge.jpg', ingredients:'Овсяные хлопья, молоко, банан, сезонные ягоды и семена чиа.', variants:[['280 г',340]]},
  {name:'Овощной боул', category:'Боулы', photo:'bowl.jpg', ingredients:'Киноа, авокадо, свежие овощи, листовой салат и цитрусовая заправка.', variants:[['320 г',540]]},
  {name:'Авторский ягодный чай', category:'Авторские чаи', photo:'tea.jpg', ingredients:'Чайная основа, смесь ягод и мята.', variants:[['350 мл',290],['600 мл',450]]},
  {name:'Веганский шоколадный торт', category:'Десерты', photo:'cake.jpg', ingredients:'Какао, тёмный шоколад, пшеничная мука и растительное молоко.', variants:[['130 г',360]]},
  {name:'Тост с авокадо и яйцом', category:'Завтраки', photo:'toast.jpg', ingredients:'Хлеб на закваске, авокадо, яйцо, зелень и пряное масло.', variants:[['240 г',460]]},
];
