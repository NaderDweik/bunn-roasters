// What can be booked here, when, for how many people and for how much.
export interface Item {
  id: string;
  name: { en: string; ar: string };
  about: { en: string; ar: string };
  minutes: number;
  /** people per session */
  places: number;
  /** price for one person, in fils (1000 fils = 1 JOD) */
  fils: number;
  /** 0 is Sunday */
  weekdays: number[];
  /** start times in Amman, HH:MM */
  times: string[];
}
export interface Site {
  /** first letters of every booking code */
  code: string;
  /** where the demo keeps its data in the browser */
  store: string;
  name: { en: string; ar: string };
  desk: { en: string; ar: string };
  items: Item[];
}
export const site: Site = {
  code: 'BN',
  store: 'bunn:api:',
  name: { en: 'Bunn Roasters', ar: 'بُنّ للتحميص' },
  desk: { en: 'Roastery desk', ar: 'مكتب المحمصة' },
  items: [
    {
      id: 'cupping',
      name: { en: 'Cupping table', ar: 'طاولة التذوّق' },
      about: { en: 'Six coffees side by side, with the words to describe them.', ar: 'ستة أنواع من القهوة جنباً إلى جنب، مع كلمات لوصف نكهاتها.' },
      minutes: 60,
      places: 8,
      fils: 6000,
      weekdays: [1, 3, 6],
      times: ['11:00', '17:00'],
    },
    {
      id: 'pour-over',
      name: { en: 'Pour-over class', ar: 'درس القهوة المقطّرة' },
      about: { en: 'Brew three cups by hand and find out what the grind changes.', ar: 'تحضير ثلاثة أكواب يدوياً ومعرفة أثر درجة الطحن.' },
      minutes: 90,
      places: 6,
      fils: 12000,
      weekdays: [0, 2, 6],
      times: ['12:00', '18:00'],
    },
    {
      id: 'roast-morning',
      name: { en: 'Roast morning', ar: 'صباح التحميص' },
      about: { en: 'Follow one batch from green beans to the cooling tray.', ar: 'متابعة دفعة واحدة من الحبوب الخضراء حتى صينية التبريد.' },
      minutes: 45,
      places: 5,
      fils: 4000,
      weekdays: [2, 4],
      times: ['09:00', '10:00'],
    },
  ],
};
