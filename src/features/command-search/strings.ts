const en = {
  label: 'Search coffees, recipes and pages',
  open: 'Search',
  footer: 'Search the site',
  placeholder: 'Type a coffee, a note, a method or a page',
  hint: 'Try “ethiopia”, “dark chocolate”, “pour over” or “cost”.',
  none: 'Nothing matches “{q}”. Try a shorter word or an origin.',
  one: '1 result',
  count: '{n} results',
  groups: { coffee: 'Coffees', recipe: 'Brew guides', page: 'Pages' },
  keys: 'Use the up and down arrows, then Enter.',
  close: 'Close search',
  shortcut: 'Ctrl K',
  shortcutMac: '⌘ K',
};

export const strings: { en: typeof en; ar: typeof en } = {
  en,
  ar: {
    label: 'ابحث في القهوات والوصفات والصفحات',
    open: 'بحث',
    footer: 'ابحث في الموقع',
    placeholder: 'اكتب اسم قهوة أو نكهة أو طريقة تحضير أو صفحة',
    hint: 'جرّب «إثيوبيا» أو «شوكولاتة داكنة» أو «تقطير» أو «التكلفة».',
    none: 'لا توجد نتائج لـ «{q}». جرّب كلمة أقصر أو اسم منشأ.',
    one: 'نتيجة واحدة',
    count: 'عدد النتائج: {n}',
    groups: { coffee: 'القهوات', recipe: 'أدلة التحضير', page: 'الصفحات' },
    keys: 'استخدم السهمين لأعلى ولأسفل، ثم Enter.',
    close: 'أغلق البحث',
    shortcut: 'Ctrl K',
    shortcutMac: '⌘ K',
  },
};
