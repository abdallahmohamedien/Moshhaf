import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { palette, spacing, typography } from '../constants/theme';
import { MapPin } from 'lucide-react-native';
import * as Notifications from 'expo-notifications';
import * as Location from 'expo-location';

// 1. تصليح معالج الإشعارات بإضافة الخصائص الناقصة
Notifications.setNotificationHandler({
    handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
        shouldShowBanner: true,
        shouldShowList: true,
    }),
});

const PrayerTimesScreen = () => {
    const [times, setTimes] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [date, setDate] = useState('');
    const [locationName, setLocationName] = useState('القاهرة، مصر');

    const prayerLabels: any = {
        Fajr: 'الفجر',
        Sunrise: 'الشروق',
        Dhuhr: 'الظهر',
        Asr: 'العصر',
        Maghrib: 'المغرب',
        Isha: 'العشاء'
    };

    useEffect(() => {
        setupApp();
    }, []);

    const setupApp = async () => {
        try {
            const { status: locStatus } = await Location.requestForegroundPermissionsAsync();
            const { status: notifStatus } = await Notifications.requestPermissionsAsync();

            if (locStatus !== 'granted') {
                Alert.alert('تنبيه', 'صلاحية الموقع مطلوبة لتحديد المواقيت بدقة.');
                fetchPrayerTimes(30.0444, 31.2357);
                return;
            }

            const location = await Location.getCurrentPositionAsync({});
            fetchPrayerTimes(location.coords.latitude, location.coords.longitude);

            const reverseGeocode = await Location.reverseGeocodeAsync(location.coords);
            if (reverseGeocode.length > 0) {
                const loc = reverseGeocode[0];
                setLocationName(`${loc.city || loc.region}، ${loc.country}`);
            }

        } catch (error) {
            console.error(error);
            fetchPrayerTimes(30.0444, 31.2357);
        }
    };

    const fetchPrayerTimes = (lat: number, lng: number) => {
        fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=5`)
            .then(response => response.json())
            .then(json => {
                const timings = json.data.timings;
                setTimes(timings);
                setDate(json.data.date.readable);
                setLoading(false);
                scheduleNotifications(timings);
            })
            .catch(error => console.error(error));
    };

    const scheduleNotifications = async (timings: any) => {
        await Notifications.cancelAllScheduledNotificationsAsync();

        const now = new Date();
        for (const [key, label] of Object.entries(prayerLabels)) {
            if (key === 'Sunrise') continue;

            const [hours, minutes] = timings[key].split(':');
            const prayerDate = new Date();
            prayerDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

            const triggerTime = new Date(prayerDate.getTime() - 5 * 60000);

            if (triggerTime > now) {
                await Notifications.scheduleNotificationAsync({
                    content: {
                        title: `اقتربت صلاة ${label}`,
                        body: `باقي 5 دقائق على أذان ${label}، استعد للوضوء ✨`,
                        sound: true,
                    },
                    // 2. تصليح نوع الـ trigger هنا
                    trigger: {
                        date: triggerTime,
                    } as Notifications.DateTriggerInput,
                });
            }
        }
    };

    const formatTime12 = (time24: string) => {
        if (!time24) return '';
        let [hours, minutes] = time24.split(':');
        let h = parseInt(hours);
        let ampm = h >= 12 ? 'م' : 'ص';
        h = h % 12 || 12;
        return `${h}:${minutes} ${ampm}`;
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={palette.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.header}>
                    <Text style={styles.dateText}>{date}</Text>
                    <Text style={styles.title}>مواقيت الصلاة</Text>
                    <View style={styles.locationBadge}>
                        <MapPin color="#fff" size={16} />
                        <Text style={styles.locationText}>{locationName}</Text>
                    </View>
                </View>

                <View style={styles.timesContainer}>
                    {Object.keys(prayerLabels).map((key) => (
                        <View key={key} style={styles.prayerRow}>
                            <Text style={styles.prayerTime}>{formatTime12(times[key])}</Text>
                            <Text style={styles.prayerName}>{prayerLabels[key]}</Text>
                        </View>
                    ))}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F8F9FA' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        padding: spacing.xl,
        alignItems: 'center',
        backgroundColor: palette.primary,
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        paddingBottom: 60
    },
    title: { ...typography.h1, color: '#fff', fontSize: 28, fontFamily: 'QuranFontBold' },
    dateText: { color: 'rgba(255,255,255,0.8)', fontSize: 14, marginBottom: 5 },
    locationBadge: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.2)',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        marginTop: 10,
        gap: 5
    },
    locationText: { color: '#fff', fontSize: 14, fontWeight: '500' },
    timesContainer: { paddingHorizontal: spacing.lg, marginTop: -40, paddingBottom: 20 },
    prayerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#fff',
        padding: spacing.lg,
        borderRadius: 20,
        marginBottom: spacing.md,
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    prayerName: { fontSize: 18, fontFamily: 'QuranFontBold', color: palette.text },
    prayerTime: { fontSize: 18, fontWeight: '700', color: palette.primary, letterSpacing: 0.5 }
});

export default PrayerTimesScreen;