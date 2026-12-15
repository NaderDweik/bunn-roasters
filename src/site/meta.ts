import type { DemoMeta } from '../types';

export const meta: DemoMeta = {
  slug: 'bunn-roasters',
  domain: 'bunnroasters.jo',
  name: { en: 'Bunn Roasters', ar: 'بُنّ للتحميص' },
  type: { en: 'Specialty coffee roastery', ar: 'محمصة قهوة مختصة' },
  tagline: {
    en: 'Small-batch coffee from Jabal Al-Weibdeh, roasted this week and delivered across Amman.',
    ar: 'قهوة بدفعات صغيرة من جبل اللويبدة، محمّصة هذا الأسبوع وتصل إلى كل عمّان.',
  },
  brief: {
    en: 'Bunn sold its beans through Instagram DMs. Customers asked for prices and roast dates every day, orders and addresses got lost between messages, and cash on delivery was tracked in a paper notebook.',
    ar: 'كانت بُنّ تبيع حبوبها عبر رسائل إنستغرام الخاصة. الزبائن يسألون يومياً عن الأسعار وتواريخ التحميص، والطلبات والعناوين تضيع بين الرسائل، والدفع عند الاستلام يُسجَّل في دفتر ورقي.',
  },
  solution: {
    en: 'A warm, bilingual online store: filter coffees by origin, roast and brew method, pick weight and grind with live prices, see exactly when each bag was roasted, and check out with Amman delivery zones, pickup, card, CliQ or cash on delivery — or subscribe and save 10%.',
    ar: 'متجر إلكتروني دافئ بلغتين: صفِّ القهوة حسب المنشأ والتحميص وطريقة التحضير، اختر الوزن والطحنة مع سعر فوري، واعرف متى حُمّص كل كيس بالضبط، ثم أتمم الطلب مع مناطق توصيل عمّان أو الاستلام، والدفع بالبطاقة أو كليك أو نقداً — أو اشترك ووفّر 10%.',
  },
  features: {
    en: [
      'Shop with origin, roast & brew filters and sorting',
      'Weight and grind options with live pricing',
      'Roast dates and freshness window on every coffee',
      'Saved cart drawer that survives a refresh',
      'Checkout with Amman delivery zones, pickup, card, CliQ or cash',
      'Subscriptions every 2 or 4 weeks at 10% off',
      'Promo codes in the cart and at checkout (try BUNN10)',
      'Brew ratio calculator with a timer for each method',
      'Five-question taste quiz that matches three coffees',
      'Flavour wheel: tap a note to see which coffees have it',
      'Tasting journal with a radar chart for every cup, kept on this device',
      'Dark roast mode that follows the device and is remembered',
      'Compare up to three coffees: roast, origin, process, altitude and cup price',
    ],
    ar: [
      'متجر مع تصفية حسب المنشأ والتحميص وطريقة التحضير',
      'خيارات الوزن والطحنة مع تسعير فوري',
      'تاريخ التحميص ونافذة الطزاجة لكل قهوة',
      'سلة محفوظة لا تضيع عند تحديث الصفحة',
      'إتمام طلب مع مناطق توصيل عمّان والاستلام والبطاقة وكليك والنقد',
      'اشتراكات كل أسبوعين أو أربعة بخصم 10%',
      'أكواد خصم في السلة وعند الدفع (جرّب BUNN10)',
      'حاسبة نسبة التحضير مع مؤقت لكل طريقة',
      'اختبار ذوق من خمسة أسئلة يطابقك مع ثلاث قهوات',
      'عجلة نكهات: اضغط على ملاحظة لترى القهوات التي تحملها',
      'دفتر تذوّق مع مخطط رادار لكل فنجان، محفوظ على هذا الجهاز',
      'وضع تحميص غامق يتبع جهازك ويتذكر اختيارك',
      'مقارنة حتى ثلاث قهوات: التحميص والمنشأ والمعالجة والارتفاع وسعر الفنجان',
    ],
  },
  views: ['', 'shop', 'subscribe', 'story', 'checkout', 'brew', 'quiz', 'wheel', 'journal', 'compare'],
  pages: {
    en: ['Home', 'Shop', 'Subscriptions', 'Story & visit', 'Checkout', 'Taste quiz', 'Flavour wheel', 'Tasting journal', 'Compare coffees'],
    ar: ['الرئيسية', 'المتجر', 'الاشتراكات', 'قصتنا وزيارتنا', 'إتمام الطلب', 'اختبار الذوق', 'عجلة النكهات', 'دفتر التذوّق', 'مقارنة القهوات'],
  },
  palette: [
    { name: { en: 'Espresso', ar: 'إسبريسو' }, hex: '#2a1810' },
    { name: { en: 'Kraft paper', ar: 'ورق كرافت' }, hex: '#e7d6b8' },
    { name: { en: 'Burnt orange', ar: 'برتقالي محروق' }, hex: '#d9531e' },
    { name: { en: 'Crema', ar: 'كريما' }, hex: '#f6eddc' },
    { name: { en: 'Cardamom', ar: 'هيل' }, hex: '#5f7134' },
  ],
  fonts: [
    { role: { en: 'Headings', ar: 'العناوين' }, family: 'Young Serif' },
    { role: { en: 'Body', ar: 'النصوص' }, family: 'Work Sans' },
    { role: { en: 'Labels & roast dates', ar: 'الملصقات وتواريخ التحميص' }, family: 'Courier Prime' },
    { role: { en: 'Arabic headings', ar: 'العناوين العربية' }, family: 'El Messiri' },
    { role: { en: 'Arabic body', ar: 'النصوص العربية' }, family: 'Almarai' },
  ],
  fontsUrl:
    'https://fonts.googleapis.com/css2?family=Almarai:wght@400;700;800&family=Courier+Prime:wght@400;700&family=El+Messiri:wght@500;600;700&family=Work+Sans:wght@400;500;600;700&family=Young+Serif&display=swap',
  themeColor: '#e7d6b8',
};
