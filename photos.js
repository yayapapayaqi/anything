// The food photos in food/ (large) and food/s/ (small).
// OWN: photos a restaurant shows on its own website, looked at one by one, trimmed and resized. They belong to the restaurants.
//      Get each restaurant's permission before the app is shared or launched.
// MADE_UP: photos for the example shops, from Flickr under CC BY 2.0, which asks for the photographer's name.
// A place with no entry shows no photo at all, because a photo of somebody else's food would mislead.
(function (root) {
  const LICENCE = ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'];
  // place: [what the photo shows, the restaurant's page it is on, where the food sits when the photo is cropped]
  const OWN = {
    "cheongdamchae": ["Pork belly with spring onion", "https://cheongdamchaesg.com/"],
    "yumcha": ["Fish roe siew mai", "https://www.yumcha.com.sg/restaurant-menu", "40% 55%"],
    "enyeohs": ["Dry bak kut teh", "https://enyeohsbkt.com.sg/", "50% 75%"],
    "risebakehouse": ["Whipped caramel chocolate cake", "https://risebakehouse.sg/", "60% 30%"],
    "meiheongyuen": ["Mango snow ice", "https://www.meiheongyuendessert.com.sg/index.php/our-menu"],
    "jianbo": ["Shui kueh", "https://www.jianboshuikueh.com/products", "60% 40%"],
    "helloarigato": ["CP egg sando", "https://helloarigato.com", "40% 50%"],
    "aisyah": ["Mutton platter", "https://restaurantaisyah.sg/menu/", "45% 60%"],
    "hjhmaimunah": ["Nasi ambeng platter", "https://hjmaimunah.com/pages/malay-food-delivery-in-singapore"],
    "herbivore": ["Vegetarian soba", "https://www.herbivore.sg/", "60% 50%"],
    "muthus": ["Grilled prawns", "https://www.muthuscurry.com/"],
    "mtr": ["Masala dosa", "https://www.mtrsingapore.com/", "40% 60%"],
    "komalavilas": ["Ghee dosai", "https://komalavilas.com.sg/menu/"],
    "sautesan": ["Vegetarian sharing plates", "https://www.saute.com.sg/", "40% 40%"],
    "dimsumplace": ["Spicy and sour shrimp dumplings", "https://www.thedimsumplace.sg/"],
    "royalhost": ["Pork cutlet set", "https://royalhost.com.sg/jewel-menu/", "45% 50%"],
    "originalsin": ["A dish with asparagus", "https://www.originalsin.sg/menu.html", "70% 50%"],
    "fireplace": ["Dirty duck", "https://www.fireplace.sg/"],
    "surreyhills": ["Big breakfast", "https://www.surreyhillsgrocer.sg/menu", "50% 45%"],
    "beautypot": ["Hotpot", "https://www.paradisegp.com/beauty-in-the-pot/"],
    "kokokawane": ["Matcha", "https://www.kokokawane.sg/", "45% 60%"],
    "katonglaksa": ["Laksa", "https://www.328katonglaksa.sg/gallery", "55% 50%"],
    "guanhoesoon": ["Assam fish", "https://guanhoesoon.com/"],
    "smokeys": ["Baby back ribs", "https://smokeysbbq.com.sg/", "55% 55%"],
    "alforno": ["Scampi linguine", "https://alfornoeastcoast.com.sg/"],
    "joochiatcaphe": ["Lemongrass beef patty banh mi", "https://joochiatcaphe.com/Menu/"],
    "goang": ["Half chicken", "https://www.minorfoodsingapore.com/brands/go-ang-chicken-rice/", "60% 50%"],
    "orientalkopi": ["Nasi lemak", "https://www.paradisegp.com/oriental-kopi/"],
    "craze": ["Quesadilla", "https://crazekitchen.com/"],
    "baribari": ["Steak", "https://baribaristeak.com.sg/bari-bari-steak/", "45% 60%"],
    "casavostra": ["Pizza", "https://www.casavostra.sg/", "35% 45%"],
  };
  // example shop: [what the photo shows, photographer, their title, page on Flickr]
  const MADE_UP = {
    "x-bakery": ["Croissants", "Divya Kudua", "Classic Croissants", "https://www.flickr.com/photos/63585301@N08/8501699891"],
    "x-thali": ["Rice and curries on banana leaf", "John Walker", "banana leaf curry", "https://www.flickr.com/photos/whatcouldgowrong/5677485607"],
    "x-sushi": ["Salmon rice bowl", "BlueJules", "Salmon Chirashi", "https://www.flickr.com/photos/bluejules/6883870981"],
    "x-kueh": ["Kueh", "Ruth Ellison", "Kueh", "https://www.flickr.com/photos/laruth/326048878"],
  };
  const of = {};
  for (const [id, [dish, page, at]] of Object.entries(OWN)) of[id] = { own: true, dish, page, at: at || '' };
  for (const [id, [dish, by, title, page, at]] of Object.entries(MADE_UP)) of[id] = { dish, by, title, page, at: at || '' };
  root.Photos = { LICENCE, of };
  if (typeof module !== 'undefined') module.exports = root.Photos;
})(typeof window !== 'undefined' ? window : globalThis);
