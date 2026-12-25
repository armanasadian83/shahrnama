export type LocationSelection = { provinceId: string; cityId: string };

export type IranCity = {
  id: string;
  name: string;
  lat: number;
  lng: number;
};

export type IranProvince = {
  id: string;
  name: string;
  cities: readonly IranCity[];
};

// Local selection of provincial capitals and other cities, with Persian labels.
// Coordinates and provincial assignments adapted from GeoNames (CC BY 4.0).
// https://download.geonames.org/export/dump/IR.zip
// https://www.geonames.org/IR/administrative-division-iran.html
// https://creativecommons.org/licenses/by/4.0/
export const provinces: readonly IranProvince[] = [
  {
    id: "east-azerbaijan",
    name: "آذربایجان شرقی",
    cities: [
      { id: "tabriz", name: "تبریز", lat: 38.08, lng: 46.2919 },
      { id: "maragheh", name: "مراغه", lat: 37.39206, lng: 46.23909 },
      { id: "marand", name: "مرند", lat: 38.4329, lng: 45.7749 },
      { id: "mianeh", name: "میانه", lat: 37.421, lng: 47.715 },
      { id: "ahar", name: "اهر", lat: 38.4774, lng: 47.0699 },
      { id: "bonab", name: "بناب", lat: 37.3404, lng: 46.0561 },
    ],
  },
  {
    id: "west-azerbaijan",
    name: "آذربایجان غربی",
    cities: [
      { id: "urmia", name: "ارومیه", lat: 37.55274, lng: 45.07605 },
      { id: "khoy", name: "خوی", lat: 38.5503, lng: 44.9521 },
      { id: "bukan", name: "بوکان", lat: 36.521, lng: 46.2089 },
      { id: "piranshahr", name: "پیرانشهر", lat: 36.701, lng: 45.1413 },
      { id: "mahabad", name: "مهاباد", lat: 36.7631, lng: 45.7222 },
      { id: "miandoab", name: "میاندوآب", lat: 36.96667, lng: 46.10961 },
    ],
  },
  {
    id: "ardabil",
    name: "اردبیل",
    cities: [
      { id: "ardabil", name: "اردبیل", lat: 38.2498, lng: 48.2933 },
      { id: "parsabad", name: "پارس‌آباد", lat: 39.6482, lng: 47.9174 },
      { id: "meshginshahr", name: "مشگین‌شهر", lat: 38.399, lng: 47.682 },
      { id: "khalkhal", name: "خلخال", lat: 37.61837, lng: 48.52928 },
      { id: "germi", name: "گرمی", lat: 39.0215, lng: 48.0801 },
    ],
  },
  {
    id: "isfahan",
    name: "اصفهان",
    cities: [
      { id: "isfahan", name: "اصفهان", lat: 32.65246, lng: 51.67462 },
      { id: "kashan", name: "کاشان", lat: 34.00228, lng: 51.43879 },
      { id: "khomeynishahr", name: "خمینی‌شهر", lat: 32.6856, lng: 51.53609 },
      { id: "najafabad", name: "نجف‌آباد", lat: 32.63464, lng: 51.36525 },
      { id: "shahinshahr", name: "شاهین‌شهر", lat: 32.85788, lng: 51.5529 },
    ],
  },
  {
    id: "alborz",
    name: "البرز",
    cities: [
      { id: "karaj", name: "کرج", lat: 35.83266, lng: 50.99155 },
      { id: "nazarabad", name: "نظرآباد", lat: 35.95411, lng: 50.60607 },
      { id: "kamalshahr", name: "کمال‌شهر", lat: 35.86187, lng: 50.87424 },
      { id: "mohammadshahr", name: "محمدشهر", lat: 35.763, lng: 50.9171 },
      { id: "hashtgerd", name: "هشتگرد", lat: 35.962, lng: 50.6799 },
    ],
  },
  {
    id: "ilam",
    name: "ایلام",
    cities: [
      { id: "ilam", name: "ایلام", lat: 33.6374, lng: 46.4227 },
      { id: "dehloran", name: "دهلران", lat: 32.6941, lng: 47.2679 },
      { id: "eyvan", name: "ایوان", lat: 33.8272, lng: 46.3097 },
      { id: "darrehshahr", name: "دره‌شهر", lat: 33.14447, lng: 47.3799 },
      { id: "abdanan", name: "آبدانان", lat: 32.9926, lng: 47.4198 },
    ],
  },
  {
    id: "bushehr",
    name: "بوشهر",
    cities: [
      { id: "bushehr", name: "بوشهر", lat: 28.96887, lng: 50.83657 },
      { id: "borazjan", name: "برازجان", lat: 29.2699, lng: 51.2188 },
      { id: "kangan", name: "کنگان", lat: 27.83434, lng: 52.06306 },
      { id: "genaveh", name: "بندر گناوه", lat: 29.5791, lng: 50.517 },
      { id: "khormoj", name: "خورموج", lat: 28.6543, lng: 51.38 },
    ],
  },
  {
    id: "tehran",
    name: "تهران",
    cities: [
      { id: "tehran", name: "تهران", lat: 35.69439, lng: 51.42151 },
      { id: "eslamshahr", name: "اسلامشهر", lat: 35.55222, lng: 51.23504 },
      { id: "shahriar", name: "شهریار", lat: 35.65884, lng: 51.05775 },
      { id: "qods", name: "قدس", lat: 35.7214, lng: 51.109 },
      { id: "qarchak", name: "قرچک", lat: 35.42873, lng: 51.57757 },
      { id: "varamin", name: "ورامین", lat: 35.3242, lng: 51.6457 },
      { id: "pakdasht", name: "پاکدشت", lat: 35.47854, lng: 51.6834 },
      { id: "rey", name: "ری", lat: 35.59354, lng: 51.43997 },
      { id: "pardis", name: "پردیس", lat: 35.74687, lng: 51.81222 },
      { id: "damavand", name: "دماوند", lat: 35.71842, lng: 52.06958 },
      { id: "robatkarim", name: "رباط کریم", lat: 35.4846, lng: 51.0829 },
    ],
  },
  {
    id: "chaharmahal-bakhtiari",
    name: "چهارمحال و بختیاری",
    cities: [
      { id: "shahrekord", name: "شهرکرد", lat: 32.32612, lng: 50.8572 },
      { id: "borujen", name: "بروجن", lat: 31.96523, lng: 51.2873 },
      { id: "lordegan", name: "لردگان", lat: 31.51338, lng: 50.82672 },
      { id: "farrokhshahr", name: "فرخ‌شهر", lat: 32.27174, lng: 50.98008 },
      { id: "farsan", name: "فارسان", lat: 32.25694, lng: 50.56095 },
    ],
  },
  {
    id: "south-khorasan",
    name: "خراسان جنوبی",
    cities: [
      { id: "birjand", name: "بیرجند", lat: 32.86628, lng: 59.22114 },
      { id: "qaen", name: "قائن", lat: 33.72654, lng: 59.18439 },
      { id: "ferdows", name: "فردوس", lat: 34.0185, lng: 58.17222 },
    ],
  },
  {
    id: "razavi-khorasan",
    name: "خراسان رضوی",
    cities: [
      { id: "mashhad", name: "مشهد", lat: 36.29807, lng: 59.60567 },
      { id: "sabzevar", name: "سبزوار", lat: 36.2126, lng: 57.68191 },
      { id: "neyshabur", name: "نیشابور", lat: 36.21329, lng: 58.79575 },
      { id: "torbat-heydariyeh", name: "تربت حیدریه", lat: 35.27401, lng: 59.21949 },
      { id: "kashmar", name: "کاشمر", lat: 35.23831, lng: 58.46558 },
      { id: "torqabeh", name: "طرقبه", lat: 36.3104, lng: 59.3735 },
    ],
  },
  {
    id: "north-khorasan",
    name: "خراسان شمالی",
    cities: [
      { id: "bojnurd", name: "بجنورد", lat: 37.47473, lng: 57.32903 },
      { id: "shirvan", name: "شیروان", lat: 37.39669, lng: 57.92952 },
      { id: "esfarayen", name: "اسفراین", lat: 37.07645, lng: 57.51009 },
      { id: "ashkhaneh", name: "آشخانه", lat: 37.5615, lng: 56.92125 },
    ],
  },
  {
    id: "khuzestan",
    name: "خوزستان",
    cities: [
      { id: "ahvaz", name: "اهواز", lat: 31.31901, lng: 48.6842 },
      { id: "khorramshahr", name: "خرمشهر", lat: 30.44079, lng: 48.18428 },
      { id: "dezful", name: "دزفول", lat: 32.38114, lng: 48.40581 },
      { id: "abadan", name: "آبادان", lat: 30.3392, lng: 48.3043 },
      { id: "mahshahr", name: "بندر ماهشهر", lat: 30.55655, lng: 49.18852 },
      { id: "andimeshk", name: "اندیمشک", lat: 32.4615, lng: 48.35368 },
    ],
  },
  {
    id: "zanjan",
    name: "زنجان",
    cities: [
      { id: "zanjan", name: "زنجان", lat: 36.67642, lng: 48.49628 },
      { id: "abhar", name: "ابهر", lat: 36.1468, lng: 49.218 },
      { id: "khorramdarreh", name: "خرمدره", lat: 36.20777, lng: 49.19527 },
      { id: "qeydar", name: "قیدار", lat: 36.11472, lng: 48.59111 },
    ],
  },
  {
    id: "semnan",
    name: "سمنان",
    cities: [
      { id: "semnan", name: "سمنان", lat: 35.57691, lng: 53.39205 },
      { id: "shahrud", name: "شاهرود", lat: 36.41819, lng: 54.97628 },
      { id: "damghan", name: "دامغان", lat: 36.1679, lng: 54.34292 },
      { id: "garmsar", name: "گرمسار", lat: 35.21824, lng: 52.34085 },
      { id: "mahdishahr", name: "مهدی‌شهر", lat: 35.71071, lng: 53.35394 },
    ],
  },
  {
    id: "sistan-baluchestan",
    name: "سیستان و بلوچستان",
    cities: [
      { id: "zahedan", name: "زاهدان", lat: 29.4963, lng: 60.8629 },
      { id: "iranshahr", name: "ایرانشهر", lat: 27.20245, lng: 60.68476 },
      { id: "zabol", name: "زابل", lat: 31.0306, lng: 61.4949 },
      { id: "khash", name: "خاش", lat: 28.22107, lng: 61.21582 },
      { id: "saravan", name: "سراوان", lat: 27.37089, lng: 62.33096 },
      { id: "chabahar", name: "چابهار", lat: 25.2919, lng: 60.643 },
    ],
  },
  {
    id: "fars",
    name: "فارس",
    cities: [
      { id: "shiraz", name: "شیراز", lat: 29.61031, lng: 52.53113 },
      { id: "marvdasht", name: "مرودشت", lat: 29.87407, lng: 52.80258 },
      { id: "jahrom", name: "جهرم", lat: 28.5, lng: 53.5605 },
      { id: "sadra", name: "صدرا", lat: 29.79972, lng: 52.50215 },
      { id: "kazerun", name: "کازرون", lat: 29.61919, lng: 51.6535 },
      { id: "fasa", name: "فسا", lat: 28.9383, lng: 53.6482 },
    ],
  },
  {
    id: "qazvin",
    name: "قزوین",
    cities: [
      { id: "qazvin", name: "قزوین", lat: 36.26877, lng: 50.0041 },
      { id: "mohammadiyeh", name: "محمدیه", lat: 36.22374, lng: 50.18247 },
      { id: "alvand", name: "الوند", lat: 36.1893, lng: 50.0643 },
      { id: "takestan", name: "تاکستان", lat: 36.07057, lng: 49.69571 },
      { id: "abyek", name: "آبیک", lat: 36.03993, lng: 50.53101 },
    ],
  },
  {
    id: "qom",
    name: "قم",
    cities: [
      { id: "qom", name: "قم", lat: 34.6401, lng: 50.8764 },
      { id: "qanavat", name: "قنوات", lat: 34.61331, lng: 51.02563 },
      { id: "kahak", name: "کهک", lat: 34.3938, lng: 50.8643 },
    ],
  },
  {
    id: "kurdistan",
    name: "کردستان",
    cities: [
      { id: "sanandaj", name: "سنندج", lat: 35.31495, lng: 46.99883 },
      { id: "saqqez", name: "سقز", lat: 36.24992, lng: 46.2735 },
      { id: "marivan", name: "مریوان", lat: 35.51829, lng: 46.18298 },
      { id: "baneh", name: "بانه", lat: 35.9975, lng: 45.8853 },
      { id: "qorveh", name: "قروه", lat: 35.1664, lng: 47.80564 },
      { id: "kamyaran", name: "کامیاران", lat: 34.79535, lng: 46.93682 },
    ],
  },
  {
    id: "kerman",
    name: "کرمان",
    cities: [
      { id: "kerman", name: "کرمان", lat: 30.28321, lng: 57.07879 },
      { id: "sirjan", name: "سیرجان", lat: 29.45137, lng: 55.6809 },
      { id: "rafsanjan", name: "رفسنجان", lat: 30.4067, lng: 55.9939 },
      { id: "jiroft", name: "جیرفت", lat: 28.67806, lng: 57.74056 },
      { id: "bam", name: "بم", lat: 29.106, lng: 58.357 },
      { id: "zarand", name: "زرند", lat: 30.81271, lng: 56.56399 },
    ],
  },
  {
    id: "kermanshah",
    name: "کرمانشاه",
    cities: [
      { id: "kermanshah", name: "کرمانشاه", lat: 34.31417, lng: 47.065 },
      { id: "eslamabad-gharbi", name: "اسلام‌آباد غرب", lat: 34.1089, lng: 46.52988 },
      { id: "harsin", name: "هرسین", lat: 34.2721, lng: 47.5861 },
      { id: "javanrud", name: "جوانرود", lat: 34.8067, lng: 46.4913 },
      { id: "kangavar", name: "کنگاور", lat: 34.5043, lng: 47.9653 },
      { id: "sarpol-zahab", name: "سرپل ذهاب", lat: 34.46109, lng: 45.86264 },
    ],
  },
  {
    id: "kohgiluyeh-boyer-ahmad",
    name: "کهگیلویه و بویراحمد",
    cities: [
      { id: "yasuj", name: "یاسوج", lat: 30.66824, lng: 51.58796 },
      { id: "dogonbadan", name: "دوگنبدان", lat: 30.3586, lng: 50.7981 },
      { id: "dehdasht", name: "دهدشت", lat: 30.79337, lng: 50.56508 },
    ],
  },
  {
    id: "golestan",
    name: "گلستان",
    cities: [
      { id: "gorgan", name: "گرگان", lat: 36.8427, lng: 54.44391 },
      { id: "gonbad-kavus", name: "گنبد کاووس", lat: 37.25004, lng: 55.16721 },
      { id: "bandar-torkaman", name: "بندر ترکمن", lat: 36.90124, lng: 54.07195 },
      { id: "aliabad-katul", name: "علی‌آباد کتول", lat: 36.91011, lng: 54.86737 },
      { id: "azadshahr", name: "آزادشهر", lat: 37.08641, lng: 55.17222 },
    ],
  },
  {
    id: "gilan",
    name: "گیلان",
    cities: [
      { id: "rasht", name: "رشت", lat: 37.27611, lng: 49.58862 },
      { id: "bandar-anzali", name: "بندر انزلی", lat: 37.47318, lng: 49.45785 },
      { id: "lahijan", name: "لاهیجان", lat: 37.20416, lng: 50.00919 },
      { id: "langarud", name: "لنگرود", lat: 37.19548, lng: 50.15263 },
      { id: "rudsar", name: "رودسر", lat: 37.13696, lng: 50.29174 },
      { id: "sowmehsara", name: "صومعه‌سرا", lat: 37.30134, lng: 49.31504 },
    ],
  },
  {
    id: "lorestan",
    name: "لرستان",
    cities: [
      { id: "khorramabad", name: "خرم‌آباد", lat: 33.48778, lng: 48.35583 },
      { id: "borujerd", name: "بروجرد", lat: 33.8973, lng: 48.7516 },
      { id: "dorud", name: "دورود", lat: 33.49218, lng: 49.0616 },
      { id: "aligudarz", name: "الیگودرز", lat: 33.404, lng: 49.69179 },
      { id: "kuhdasht", name: "کوهدشت", lat: 33.53335, lng: 47.60999 },
    ],
  },
  {
    id: "mazandaran",
    name: "مازندران",
    cities: [
      { id: "sari", name: "ساری", lat: 36.56332, lng: 53.06009 },
      { id: "amol", name: "آمل", lat: 36.46961, lng: 52.35072 },
      { id: "qaemshahr", name: "قائم‌شهر", lat: 36.46671, lng: 52.86762 },
      { id: "babol", name: "بابل", lat: 36.55102, lng: 52.6786 },
      { id: "chalus", name: "چالوس", lat: 36.655, lng: 51.4204 },
      { id: "behshahr", name: "بهشهر", lat: 36.69235, lng: 53.55262 },
      { id: "nowshahr", name: "نوشهر", lat: 36.64852, lng: 51.49621 },
      { id: "ramsar", name: "رامسر", lat: 36.91796, lng: 50.64802 },
    ],
  },
  {
    id: "markazi",
    name: "مرکزی",
    cities: [
      { id: "arak", name: "اراک", lat: 34.09493, lng: 49.69809 },
      { id: "saveh", name: "ساوه", lat: 35.0213, lng: 50.3566 },
      { id: "khomeyn", name: "خمین", lat: 33.63889, lng: 50.08003 },
      { id: "mahallat", name: "محلات", lat: 33.91108, lng: 50.45317 },
      { id: "delijan", name: "دلیجان", lat: 33.9905, lng: 50.6838 },
    ],
  },
  {
    id: "hormozgan",
    name: "هرمزگان",
    cities: [
      { id: "bandar-abbas", name: "بندرعباس", lat: 27.1865, lng: 56.2808 },
      { id: "minab", name: "میناب", lat: 27.13104, lng: 57.08716 },
      { id: "kish", name: "کیش", lat: 26.55778, lng: 54.01944 },
      { id: "rudan", name: "رودان", lat: 27.44194, lng: 57.19198 },
      { id: "bandar-lengeh", name: "بندر لنگه", lat: 26.56207, lng: 54.88382 },
      { id: "qeshm", name: "قشم", lat: 26.9492, lng: 56.2691 },
    ],
  },
  {
    id: "hamadan",
    name: "همدان",
    cities: [
      { id: "hamadan", name: "همدان", lat: 34.79922, lng: 48.51456 },
      { id: "malayer", name: "ملایر", lat: 34.30158, lng: 48.82166 },
      { id: "nahavand", name: "نهاوند", lat: 34.19088, lng: 48.37446 },
      { id: "asadabad", name: "اسدآباد", lat: 34.78241, lng: 48.12012 },
      { id: "tuyserkan", name: "تویسرکان", lat: 34.551, lng: 48.44353 },
    ],
  },
  {
    id: "yazd",
    name: "یزد",
    cities: [
      { id: "yazd", name: "یزد", lat: 31.89722, lng: 54.3675 },
      { id: "ardakan", name: "اردکان", lat: 32.31001, lng: 54.01747 },
      { id: "meybod", name: "میبد", lat: 32.25014, lng: 54.01658 },
      { id: "bafq", name: "بافق", lat: 31.6035, lng: 55.40249 },
      { id: "mahriz", name: "مهریز", lat: 31.58428, lng: 54.4428 },
    ],
  },
];

export function findProvince(id: string) {
  return provinces.find((province) => province.id === id);
}

export function findCity(provinceId: string, cityId: string) {
  return findProvince(provinceId)?.cities.find((city) => city.id === cityId);
}
