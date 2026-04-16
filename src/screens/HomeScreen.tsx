import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity, RefreshControl, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { palette, spacing, typography } from '../constants/theme';
import { AppCard } from '../components/ui/AppCard';
import { Bookmark, Heart, Sparkles, CheckCircle2, Clock, Timer } from 'lucide-react-native';
import { RootStackParamList } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';

const VERSES = [
    { text: "فَاصْبِرْ صَبْرًا جَمِيلًا", ref: "سورة المعارج - آية ٥" },
    { text: "أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ", ref: "سورة الرعد - آية ٢٨" },
    { text: "إِنَّ مَعَ الْعُسْرِ يُسْرًا", ref: "سورة الشرح - آية ٦" },
    { text: "وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ", ref: "سورة البقرة - آية ٤٥" }
];

const HomeScreen: React.FC = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [lastRead, setLastRead] = useState<any>(null);
    const [currentJuz, setCurrentJuz] = useState(1);
    const [isReadToday, setIsReadToday] = useState(false);
    const [dailyVerse, setDailyVerse] = useState(VERSES[0]);
    const [refreshing, setRefreshing] = useState(false);

    const [nextPrayer, setNextPrayer] = useState({ name: '', time: '', remaining: '' });
    const [loadingPrayer, setLoadingPrayer] = useState(true);

    const prayerLabels: any = { Fajr: 'الفجر', Dhuhr: 'الظهر', Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء' };

    // دالة تنسيق الوقت لـ 12 ساعة
    const formatTime12 = (time24: string) => {
        if (!time24) return '';
        let [hours, minutes] = time24.split(':');
        let h = parseInt(hours);
        let ampm = h >= 12 ? 'م' : 'ص';
        h = h % 12 || 12;
        return `${h}:${minutes} ${ampm}`;
    };

    const calculateRemainingTime = (timings: any) => {
        const now = new Date();
        let upcoming: any = null;

        for (const [key, label] of Object.entries(prayerLabels)) {
            const [hours, minutes] = timings[key].split(':');
            const prayerDate = new Date();
            prayerDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);

            if (prayerDate > now) {
                upcoming = { name: label, time: prayerDate, key };
                break;
            }
        }

        if (!upcoming) {
            const [hours, minutes] = timings['Fajr'].split(':');
            const tomorrowFajr = new Date();
            tomorrowFajr.setDate(tomorrowFajr.getDate() + 1);
            tomorrowFajr.setHours(parseInt(hours), parseInt(minutes), 0, 0);
            upcoming = { name: 'الفجر', time: tomorrowFajr, key: 'Fajr' };
        }

        const diffMs = upcoming.time.getTime() - now.getTime();
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

        setNextPrayer({
            name: upcoming.name,
            time: formatTime12(timings[upcoming.key]), // استخدام التنسيق الجديد هنا
            remaining: `${diffHrs > 0 ? diffHrs + ' س و ' : ''}${diffMins} د`
        });
    };

    const loadData = async () => {
        try {
            const today = new Date().toLocaleDateString();

            // تحميل بيانات الورد
            const [savedJuz, lastReadDate, bookmarkData] = await Promise.all([
                AsyncStorage.getItem('currentJuz'),
                AsyncStorage.getItem('lastWardDate'),
                AsyncStorage.getItem('lastRead')
            ]);

            setCurrentJuz(savedJuz ? parseInt(savedJuz) : 1);
            setIsReadToday(lastReadDate === today);
            if (bookmarkData) setLastRead(JSON.parse(bookmarkData));

            // تحميل مواقيت الصلاة
            let { status } = await Location.requestForegroundPermissionsAsync();
            let lat = 30.0444, lng = 31.2357;
            if (status === 'granted') {
                const loc = await Location.getCurrentPositionAsync({});
                lat = loc.coords.latitude;
                lng = loc.coords.longitude;
            }
            const res = await fetch(`https://api.aladhan.com/v1/timings?latitude=${lat}&longitude=${lng}&method=5`);
            const json = await res.json();
            calculateRemainingTime(json.data.timings);
            setLoadingPrayer(false);
        } catch (e) {
            console.error(e);
        }
    };

    useFocusEffect(useCallback(() => { loadData(); }, []));

    useEffect(() => {
        const interval = setInterval(() => { if (!loadingPrayer) loadData(); }, 60000);
        return () => clearInterval(interval);
    }, [loadingPrayer]);

    const handleMarkAsRead = async () => {
        const today = new Date().toLocaleDateString();
        const nextJuz = currentJuz >= 30 ? 1 : currentJuz + 1;
        await AsyncStorage.setItem('currentJuz', nextJuz.toString());
        await AsyncStorage.setItem('lastWardDate', today);
        setIsReadToday(true);
        setCurrentJuz(nextJuz); // تحديث الـ State فوراً
        Alert.alert("تقبل الله", "تم تسجيل ورد اليوم بنجاح ✨");
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView
                contentContainerStyle={styles.content}
                showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={loadData} tintColor={palette.primary} />}
            >
                {/* Header */}
                <View style={styles.header}>
                    <View>
                        <Text style={styles.welcomeText}>أهلاً بك،</Text>
                        <Text style={styles.userName}>عبد الله</Text>
                    </View>
                    <TouchableOpacity style={styles.iconCircle}>
                        <Heart color={palette.primary} size={22} fill={palette.primary} />
                    </TouchableOpacity>
                </View>

                {/* كارت التوقيت المطور */}
                <View style={styles.premiumPrayerCard}>
                    <View style={styles.prayerInfoSide}>
                        <View style={styles.badgeRow}>
                            <Timer color={palette.primary} size={14} />
                            <Text style={styles.nextText}>الصلاة القادمة</Text>
                        </View>
                        <Text style={styles.prayerNameBig}>{nextPrayer.name}</Text>
                        <Text style={styles.countdownText}>متبقي {nextPrayer.remaining}</Text>
                    </View>
                    <View style={styles.timeSide}>
                        <Text style={styles.bigTimeText}>{nextPrayer.time.split(' ')[0]}</Text>
                        <Text style={styles.ampmText}>{nextPrayer.time.split(' ')[1]}</Text>
                    </View>
                </View>

                {/* كارت الورد */}
                <AppCard
                    style={[styles.wardCard, isReadToday && styles.completedCard]}
                    onPress={() => !isReadToday && navigation.navigate('QuranTab' as any)}
                >
                    <View style={styles.wardRow}>
                        <View style={styles.wardInfo}>
                            <Text style={styles.wardTitle}>الجزء {currentJuz}</Text>
                            <Text style={styles.wardSubtitle}>
                                {isReadToday ? 'تم إتمام ورد اليوم بنجاح' : 'اضغط للبدء في قراءة وردك اليومي'}
                            </Text>
                        </View>
                        <TouchableOpacity style={styles.checkBtn} onPress={handleMarkAsRead} disabled={isReadToday}>
                            <CheckCircle2 color="#fff" size={48} fill={isReadToday ? 'rgba(255,255,255,0.3)' : 'transparent'} />
                        </TouchableOpacity>
                    </View>
                </AppCard>

                {lastRead && (
                    <TouchableOpacity style={styles.resumeCard} onPress={() => navigation.navigate('SurahDetail', { surahNumber: lastRead.surahNumber, surahName: lastRead.surahName })}>
                        <Bookmark color={palette.primary} size={18} />
                        <Text style={styles.resumeText}>استكمال سورة {lastRead.surahName}</Text>
                    </TouchableOpacity>
                )}

                <View style={styles.verseCard}>
                    <Sparkles color={palette.primary} size={20} />
                    <Text style={styles.verseText}>{dailyVerse.text}</Text>
                    <Text style={styles.verseRef}>{dailyVerse.ref}</Text>
                </View>

                <View style={{ height: 100 }} />
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFDF9' },
    content: { padding: spacing.lg },
    header: { flexDirection: 'row-reverse', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
    welcomeText: { fontSize: 16, color: '#888', fontFamily: 'QuranFont' },
    userName: { fontSize: 26, color: palette.text, fontFamily: 'QuranFontBold' },
    iconCircle: { width: 45, height: 45, borderRadius: 23, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center', elevation: 3 },

    // ستايل الكارت الجديد (Premium Prayer Card)
    premiumPrayerCard: {
        backgroundColor: '#fff',
        borderRadius: 30,
        padding: 20,
        flexDirection: 'row-reverse',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        elevation: 4,
        shadowColor: palette.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        borderWidth: 1,
        borderColor: '#F0F0F0'
    },
    prayerInfoSide: { alignItems: 'flex-end' },
    badgeRow: { flexDirection: 'row-reverse', alignItems: 'center', gap: 5, marginBottom: 5 },
    nextText: { fontSize: 12, color: '#666', fontWeight: 'bold' },
    prayerNameBig: { fontSize: 24, fontFamily: 'QuranFontBold', color: palette.text },
    countdownText: { fontSize: 14, color: palette.primary, fontWeight: '700', marginTop: 2 },
    timeSide: { backgroundColor: '#F8F9FF', padding: 15, borderRadius: 20, alignItems: 'center', minWidth: 80 },
    bigTimeText: { fontSize: 22, fontWeight: '800', color: palette.primary },
    ampmText: { fontSize: 12, color: palette.primary, fontWeight: 'bold' },

    wardCard: { backgroundColor: palette.primary, padding: 25, borderRadius: 30, elevation: 5 },
    completedCard: { backgroundColor: '#4CAF50' },
    wardRow: { flexDirection: 'row-reverse', alignItems: 'center', justifyContent: 'space-between' },
    wardInfo: { flex: 1, alignItems: 'flex-end' },
    wardTitle: { color: '#fff', fontSize: 24, fontFamily: 'QuranFontBold' },
    wardSubtitle: { color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 5, textAlign: 'right' },
    checkBtn: { marginRight: 15 },

    resumeCard: { flexDirection: 'row-reverse', alignItems: 'center', gap: 10, backgroundColor: '#fff', padding: 15, borderRadius: 20, marginTop: 20, borderWidth: 1, borderColor: '#eee' },
    resumeText: { fontSize: 14, color: '#444', fontFamily: 'QuranFont' },

    verseCard: { marginTop: 25, padding: 25, backgroundColor: '#fff', borderRadius: 30, alignItems: 'center', borderWidth: 1, borderColor: '#F0F0F0' },
    verseText: { fontSize: 20, fontFamily: 'QuranFont', textAlign: 'center', lineHeight: 35, color: palette.text },
    verseRef: { fontSize: 12, color: '#999', marginTop: 15 }
});

export default HomeScreen;