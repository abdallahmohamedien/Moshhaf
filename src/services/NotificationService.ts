import * as Notifications from "expo-notifications";

// 1. تصليح إعداد معالج الإشعارات (إضافة الخصائص الناقصة)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    // الخصائص اللي كانت ناقصة وزعلان عليها TypeScript
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const NotificationService = {
  // طلب إذن الإشعارات
  requestPermissions: async () => {
    const { status: existingStatus } =
      await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    return finalStatus === "granted";
  },

  // 2. تصليح جدولة التنبيهات (تحويل الـ Date لـ Trigger صحيح)
  schedulePrayerNotifications: async (timings: any, prayerLabels: any) => {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const now = new Date();

    for (const [key, label] of Object.entries(prayerLabels)) {
      if (key === "Sunrise") continue;

      const timeString = (timings as any)[key];
      if (!timeString) continue;

      const [hours, minutes] = timeString.split(":");
      const prayerDate = new Date();
      prayerDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

      // طرح 5 دقائق
      const triggerTime = new Date(prayerDate.getTime() - 5 * 60000);

      if (triggerTime > now) {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: `اقتربت صلاة ${label}`,
            body: `باقي 5 دقائق على أذان ${label}، استعد للوضوء ✨`,
            sound: true,
          },
          // التصليح هنا: الـ trigger لازم يكون object مش Date مباشرة
          trigger: {
            date: triggerTime,
          } as Notifications.DateTriggerInput,
        });
      }
    }
  },
};
