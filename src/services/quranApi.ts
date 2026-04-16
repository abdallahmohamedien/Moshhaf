import { Surah } from "../types";

const BASE_URL = "https://api.alquran.cloud/v1";

export const getSurahs = async (): Promise<Surah[]> => {
  try {
    const response = await fetch(`${BASE_URL}/surah`);
    const json = await response.json();
    return json.data;
  } catch (error) {
    console.error("Error fetching surahs:", error);
    return [];
  }
};

export const getSurahDetails = async (surahNumber: number) => {
  try {
    // طلب السورة بالتنسيق العثماني
    const response = await fetch(
      `${BASE_URL}/surah/${surahNumber}/quran-uthmani`,
    );
    const json = await response.json();

    const ayahs = json.data.ayahs;
    const surahName = json.data.name; // حفظ اسم السورة بالعربي

    // تقسيم الآيات لمجموعات بناءً على رقم الصفحة (page)
    const pages = ayahs.reduce((acc: any, ayah: any) => {
      const pageNum = ayah.page;
      if (!acc[pageNum]) acc[pageNum] = [];

      // بنضيف اسم السورة لكل آية عشان لما ندمج السور نعرف إحنا في سورة إيه حالياً
      acc[pageNum].push({
        ...ayah,
        surahName: surahName,
      });
      return acc;
    }, {});

    // تحويل الكائن لمصفوفة مرتبة من الصفحات
    return Object.values(pages);
  } catch (error) {
    console.error("Error fetching surah details:", error);
    return [];
  }
};
