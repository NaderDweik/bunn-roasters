const en = {
  kicker: 'Compare coffees',
  title: 'Put up to three coffees side by side',
  lead: 'Roast, origin, process, altitude and the cost of a cup, so you can choose on facts.',
  link: 'Compare coffees',
  footerLink: 'Compare coffees',
  pick: 'Choose up to three coffees',
  limit: 'You can compare up to three coffees. Remove one to add another.',
  empty: 'Choose at least one coffee to see the comparison.',
  caption: 'Side-by-side comparison of the chosen coffees',
  rows: {
    origin: 'Origin',
    roast: 'Roast',
    process: 'Process',
    altitude: 'Altitude (m)',
    per250: 'Price per 250 g',
    cup: 'Price per cup',
  },
  cupNote: '{brew}, {grams} g of coffee',
};

export const strings: { en: typeof en; ar: typeof en } = {
  en,
  ar: {
    kicker: 'مقارنة القهوات',
    title: 'قارن حتى ثلاث قهوات جنباً إلى جنب',
    lead: 'التحميص والمنشأ والمعالجة والارتفاع وتكلفة الفنجان، لتختار بناءً على الحقائق.',
    link: 'قارن بين القهوات',
    footerLink: 'قارن بين القهوات',
    pick: 'اختر حتى ثلاث قهوات',
    limit: 'يمكنك مقارنة ثلاث قهوات كحد أقصى. ألغِ اختيار واحدة لإضافة أخرى.',
    empty: 'اختر قهوة واحدة على الأقل لتظهر المقارنة.',
    caption: 'مقارنة جنباً إلى جنب للقهوات المختارة',
    rows: {
      origin: 'المنشأ',
      roast: 'التحميص',
      process: 'المعالجة',
      altitude: 'الارتفاع (م)',
      per250: 'السعر لكل 250 غ',
      cup: 'سعر الفنجان',
    },
    cupNote: '{brew}، {grams} غ من القهوة',
  },
};
