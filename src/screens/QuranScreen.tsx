import React, { useEffect, useState, useCallback, memo } from 'react';
import { FlatList, StyleSheet, Text, ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context'; // التعديل الجديد للـ Warning
import { palette, spacing, typography } from '../constants/theme';
import { AppCard } from '../components/ui/AppCard';
import { getSurahs } from '../services/quranApi';
import { Surah, RootStackParamList } from '../types';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

// 1. استخدام memo لمنع إعادة الرندرة غير الضرورية لكل عنصر
const SurahItem = memo(({ item, onPress }: { item: Surah; onPress: (item: Surah) => void }) => (
    <AppCard
        style={styles.surahCard}
        onPress={() => onPress(item)}
    >
        <View style={styles.row}>
            <View style={styles.numberBadge}>
                <Text style={styles.numberText}>{item.number}</Text>
            </View>
            <View style={styles.info}>
                <Text style={styles.surahName}>{item.name}</Text>
                <Text style={styles.surahDetails}>
                    {item.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} - {item.numberOfAyahs} آية
                </Text>
            </View>
        </View>
    </AppCard>
));

const QuranScreen: React.FC = () => {
    const [surahs, setSurahs] = useState<Surah[]>([]);
    const [loading, setLoading] = useState(true);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    useEffect(() => {
        let isMounted = true;
        getSurahs().then(data => {
            if (isMounted) {
                setSurahs(data);
                setLoading(false);
            }
        });
        return () => { isMounted = false }; // Clean up لتجنب الـ Memory Leak
    }, []);

    // 2. استخدام useCallback لحفظ مرجع الدالة ومنع رندرة القائمة بدون داعي
    const handleSurahPress = useCallback((item: Surah) => {
        navigation.navigate('SurahDetail', {
            surahNumber: item.number,
            surahName: item.name
        });
    }, [navigation]);

    // 3. دالة الـ renderItem منفصلة
    const renderItem = ({ item }: { item: Surah }) => (
        <SurahItem item={item} onPress={handleSurahPress} />
    );

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={palette.primary} />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
            <FlatList
                data={surahs}
                keyExtractor={(item) => item.number.toString()}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}

                // 4. تحسينات الأداء للقوائم الكبيرة
                initialNumToRender={10}
                maxToRenderPerBatch={10}
                windowSize={5}
                removeClippedSubviews={true} // ممتاز للأندرويد
                getItemLayout={(_, index) => (
                    { length: 85, offset: 85 * index, index } // الارتفاع التقريبي للكارت
                )}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: palette.background },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    listContent: { padding: spacing.md },
    surahCard: {
        marginBottom: spacing.sm,
        height: 75, // تثبيت الارتفاع يساعد getItemLayout جداً
        justifyContent: 'center'
    },
    row: { flexDirection: 'row-reverse', alignItems: 'center' },
    numberBadge: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: palette.secondary,
        justifyContent: 'center',
        alignItems: 'center',
        marginLeft: spacing.md
    },
    numberText: { color: '#fff', fontWeight: 'bold' },
    info: { flex: 1, alignItems: 'flex-end' },
    surahName: { ...typography.body, fontWeight: 'bold', fontSize: 20 },
    surahDetails: { ...typography.caption, marginTop: 4 }
});

export default QuranScreen;