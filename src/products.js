// Photos live in public/images/<category>/<id>.webp
// No leading slash: the site also runs from a subfolder on GitHub Pages.
export const image = (p) => `images/${p.cat}/${p.id}.webp`

export const categories = [
  { id: 'perfumes', name: 'عطور' },
  { id: 'makeup', name: 'مكياج' },
  { id: 'skin-care', name: 'عناية بالبشرة' },
]

export const optionNames = { size: 'الحجم' }

// Products with sizes: `prices` is keyed by size, and the first size is the default.
const sized = (prices) => ({ prices, options: { size: Object.keys(prices) } })

// `tint` is the tile colour behind the photo, picked to suit the product.
export const products = [
  { id: 'gucci-bloom', cat: 'perfumes', name: 'جوتشي بلوم', en: 'Gucci Bloom', tint: '#dfe6d8',
    ...sized({ '50 مل': 5600, '100 مل': 7800 }),
    text: 'باقة زهور بيضا، ياسمين ومسك الروم. ناعم بالنهار وحاضر بالليل.' },
  { id: 'chanel-coco-noir', cat: 'perfumes', name: 'شانيل كوكو نوار', en: 'Chanel Coco Noir', tint: '#e9dcc6',
    ...sized({ '50 مل': 7900, '100 مل': 10900 }),
    text: 'عطر شرقي دافي، بيبدأ بالحمضيات ويهدى على الباتشولي والفانيليا. للسهرات.' },
  { id: 'dior-jadore', cat: 'perfumes', name: 'ديور جادور', en: "Dior J'adore", tint: '#f6dfd6',
    ...sized({ '50 مل': 6900, '100 مل': 9600 }),
    text: 'ورد وياسمين بلمسة فواكه خفيفة. عطر أنيق لكل المناسبات.' },
  { id: 'calvin-klein-ck-one', cat: 'perfumes', name: 'كالفن كلاين سي كيه وان', en: 'Calvin Klein CK One', tint: '#cfdde6',
    ...sized({ '100 مل': 2900, '200 مل': 3900 }),
    text: 'حمضيات وشاي أخضر ومسك نضيف. للرجالة والستات، ومناسب للصيف.' },
  { id: 'dolce-shine', cat: 'perfumes', name: 'دولتشي شاين', en: 'Dolce Shine', tint: '#e2dcf0',
    ...sized({ '50 مل': 4200, '75 مل': 5400 }),
    text: 'مانجو وجريب فروت مع زهور بيضا. ريحة مشمسة ومبهجة.' },

  { id: 'red-lipstick', cat: 'makeup', name: 'روج أحمر', en: 'Red Lipstick', price: 390, tint: '#f6cfcb', options: {},
    text: 'أحمر كلاسيك بلون واضح من أول طبقة، في علبة سودا ودهبي.' },
  { id: 'eyeshadow-palette-with-mirror', cat: 'makeup', name: 'باليت ظلال عيون بمراية', en: 'Eyeshadow Palette with Mirror', price: 750, old: 900, tint: '#e6d5e2', options: {},
    text: 'درجات ترابي ومرجاني وعنابي، من لوك الشغل للسهرة، ومعاها مراية كبيرة.' },
  { id: 'essence-lash-princess-mascara', cat: 'makeup', name: 'ماسكارا إيسنس لاش برنسيس', en: 'Essence Lash Princess Mascara', price: 375, tint: '#cfeadb', options: {},
    text: 'فرشة مخروطية بتكثّف الرموش وتطوّلها، لإطلالة قريبة من الرموش الصناعية.' },
  { id: 'pressed-powder', cat: 'makeup', name: 'بودرة مضغوطة', en: 'Pressed Powder', price: 420, tint: '#eadfd6', options: {},
    text: 'بتثبّت المكياج وتقلل اللمعان. علبة صغيرة بمراية تدخل أي شنطة.' },
  { id: 'red-nail-polish', cat: 'makeup', name: 'طلاء أظافر أحمر', en: 'Red Nail Polish', price: 160, tint: '#f8d3da', options: {},
    text: 'أحمر لامع بتغطية كاملة. طبقتين خفاف أحسن من طبقة تقيلة.' },

  { id: 'olay-shea-body-wash', cat: 'skin-care', name: 'غسول جسم أولاي بزبدة الشيا 887 مل', en: 'Olay Shea Body Wash', price: 690, old: 790, tint: '#fbdcb8', options: {},
    text: 'غسول مرطّب بزبدة الشيا بيسيب الجلد ناعم بعد الدش.' },
  { id: 'attitude-hand-soap', cat: 'skin-care', name: 'صابون يدين أتيتيود بورق الليمون 473 مل', en: 'Attitude Hand Soap', price: 480, tint: '#e0ebc4', options: {},
    text: 'صابون سايل بريحة ورق الليمون، لطيف على الإيد مع الغسيل المتكرر.' },
  { id: 'vaseline-men-lotion', cat: 'skin-care', name: 'لوشن فازلين للرجال 600 مل', en: 'Vaseline Men Lotion', price: 360, tint: '#d2daee', options: {},
    text: 'لوشن للجسم والوش بيمتصه الجلد بسرعة ومن غير ملمس دهني.' },
]
