export interface Surah {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: string;
}

export type RootStackParamList = {
  MainTabs: undefined; // أضفنا هذا السطر
  Home: undefined;
  Quran: undefined;
  Athkar: undefined;
  AthkarDetail: { category: string } | undefined; // أضفنا هذا السطر
  SurahDetail: { surahNumber: number; surahName: string };
  Prayer: undefined; // أضفنا هذا السطر عشان التاب الجديد
};
