// Links in the tools row of the footer. Each tool adds one line.
export interface ToolLink { hash: string; en: string; ar: string }

export const toolLinks: ToolLink[] = [
  { hash: '#/comfort', en: 'Comfort settings', ar: 'إعدادات الراحة' },
  { hash: '#/offline', en: 'Use offline', ar: 'الاستخدام دون إنترنت' },
  { hash: '#/privacy', en: 'Your data', ar: 'بياناتك' },
  { hash: '#/passport', en: 'Batch passport', ar: 'جواز الدفعة' },
  { hash: '#/recipe', en: 'Share a recipe', ar: 'شارك وصفة' },
  { hash: '#/year', en: 'Year in coffee', ar: 'سنتي مع القهوة' },
  { hash: '#/sessions', en: 'Tasting sessions', ar: 'جلسات التذوّق' },
  { hash: '#/manage', en: 'My session booking', ar: 'حجز الجلسة' },
  { hash: '#/desk', en: 'Team sign-in', ar: 'دخول الفريق' },
];
