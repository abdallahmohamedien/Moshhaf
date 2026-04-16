import { useEffect } from "react";
import * as Notifications from "expo-notifications";
import * as Location from "expo-location";
import { Coordinates, CalculationMethod, PrayerTimes } from "adhan";

export const useAzan = () => {
  useEffect(() => {
    const setupAzan = async () => {
      const { status: locStatus } =
        await Location.requestForegroundPermissionsAsync();
      const { status: notifStatus } =
        await Notifications.requestPermissionsAsync();

      if (locStatus !== "granted" || notifStatus !== "granted") return;

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      const coords = new Coordinates(latitude, longitude);
      const params = CalculationMethod.Egyptian();
      const prayerTimes = new PrayerTimes(coords, new Date(), params);

      const prayers = [
        { name: "الفجر", time: prayerTimes.fajr },
        { name: "الظهر", time: prayerTimes.dhuhr },
        { name: "العصر", time: prayerTimes.asr },
        { name: "المغرب", time: prayerTimes.maghrib },
        { name: "العشاء", time: prayerTimes.isha },
      ];

      await Notifications.cancelAllScheduledNotificationsAsync();

      for (const prayer of prayers) {
        const now = Date.now();

        // 1. تنبيه الاستعداد (قبل الأذان بـ 10 دقائق)
        const reminderTime = new Date(prayer.time.getTime() - 10 * 60000); // 60000ms = 1 min

        if (reminderTime.getTime() > now) {
          const secondsUntilReminder = Math.floor(
            (reminderTime.getTime() - now) / 1000,
          );
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `استعد لصلاة ${prayer.name}`,
              body: "قم إلى صلاتك.. يرحمك الله (باقي 10 دقائق)",
              sound: "default",
            },
            trigger: { seconds: secondsUntilReminder } as any,
          });
        }

        // 2. تنبيه الأذان الأصلي
        if (prayer.time.getTime() > now) {
          const secondsUntilAzan = Math.floor(
            (prayer.time.getTime() - now) / 1000,
          );
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `حان الآن موعد صلاة ${prayer.name}`,
              body: "حي على الصلاة.. حي على الفلاح",
              sound: "default",
            },
            trigger: { seconds: secondsUntilAzan } as any,
          });
        }
      }
      await Notifications.scheduleNotificationAsync({
        content: {
          title: "اختبار: استعد للصلاة",
          body: "قم إلى صلاتك.. يرحمك الله",
        },
        trigger: { seconds: 10 } as any,
      });
    };

    setupAzan();
  }, []);
};
