import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
    View, Text, FlatList, StyleSheet, ActivityIndicator,
    Dimensions, TouchableWithoutFeedback, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRoute, useNavigation } from '@react-navigation/native';
import { palette, spacing } from '../constants/theme';
import { getSurahDetails } from '../services/quranApi';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const { width, height } = Dimensions.get('window');

const SurahDetailScreen = () => {
    const route = useRoute<any>();
    const navigation = useNavigation();
    const { surahNumber: initialSurahNumber, surahName: initialSurahName } = route.params;

    const [pages, setPages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [showHeader, setShowHeader] = useState(false);
    const [currentPageIndex, setCurrentPageIndex] = useState(0);

    // حفظ رقم السورة الحالية والاسم في مرجع لتمكين التغيير المستمر
    const [currentSurahInfo, setCurrentSurahInfo] = useState({
        number: initialSurahNumber,
        name: initialSurahName
    });

    // تحميل السورة الأولى
    useEffect(() => {
        loadSurah(initialSurahNumber, true);
    }, [initialSurahNumber]);

    const loadSurah = async (number: number, isInitial: boolean) => {
        if (number > 114) return; // نهاية المصحف

        if (isInitial) setLoading(true);
        else setLoadingMore(true);

        try {
            const data = await getSurahDetails(number);
            if (isInitial) {
                setPages(data);
            } else {
                // دمج صفحات السورة الجديدة مع الحالية
                setPages(prev => [...prev, ...data]);
            }
        } catch (error) {
            console.error("Error loading surah:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    // دالة تحميل السورة التالية تلقائياً
    const fetchNextSurah = () => {
        if (!loadingMore && currentSurahInfo.number < 114) {
            const nextNumber = currentSurahInfo.number + 1;
            // تحديث المعلومات الحالية للسورة لضمان التحميل القادم
            setCurrentSurahInfo(prev => ({ ...prev, number: nextNumber }));
            loadSurah(nextNumber, false);
        }
    };

    const onScroll = useCallback((event: any) => {
        const offset = event.nativeEvent.contentOffset.x;
        const index = Math.round(offset / width);
        setCurrentPageIndex(index);

        // إذا وصل المستخدم لآخر صفحة متوفرة، حمل السورة التالية
        if (index === pages.length - 1 && !loadingMore) {
            fetchNextSurah();
        }

        if (pages[index]) {
            // تحديث اسم السورة في الهيدر بناءً على بيانات الآية الحالية في الصفحة
            const firstAyah = pages[index][0];
            if (firstAyah && firstAyah.surahName && firstAyah.surahName !== currentSurahInfo.name) {
                setCurrentSurahInfo(prev => ({ ...prev, name: firstAyah.surahName }));
            }
        }
    }, [pages, loadingMore, currentSurahInfo]);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color={palette.primary} />
            </View>
        );
    }

    const currentPageData = pages[currentPageIndex]?.[0];

    return (
        <View style={styles.container}>
            {showHeader && (
                <View style={styles.floatingHeader}>
                    <SafeAreaView edges={['top']} style={styles.headerContent}>
                        <View style={styles.headerRow}>
                            <Ionicons name="arrow-forward" size={28} color="#000" onPress={() => navigation.goBack()} />
                            <View style={styles.headerTextGroup}>
                                <Text style={styles.headerTitle}>{currentSurahInfo.name}</Text>
                                <Text style={styles.headerSubtitle}>
                                    الجزء {currentPageData?.juz} | صفحة {currentPageData?.page}
                                </Text>
                            </View>
                            <Ionicons name="bookmark" size={26} color={palette.primary} />
                        </View>
                    </SafeAreaView>
                </View>
            )}

            <FlatList
                data={pages}
                horizontal
                inverted
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={onScroll}
                scrollEventThrottle={16}
                keyExtractor={(_, index) => `page-${index}`}
                renderItem={({ item: pageAyahs }) => (
                    <TouchableWithoutFeedback onPress={() => setShowHeader(!showHeader)}>
                        <View style={styles.pageContainer}>
                            <View style={styles.ayahsWrapper}>
                                <Text style={styles.quranText} adjustsFontSizeToFit minimumFontScale={0.7}>
                                    {pageAyahs.map((ayah: any) => (
                                        <Text key={`${ayah.surah}-${ayah.number}`}>
                                            {ayah.text}
                                            <Text style={styles.ayahNumber}> ﴿{ayah.numberInSurah}﴾ </Text>
                                        </Text>
                                    ))}
                                </Text>
                            </View>
                            <Text style={styles.footerPageNumber}>{pageAyahs[0].page}</Text>
                        </View>
                    </TouchableWithoutFeedback>
                )}
                // إظهار مؤشر تحميل عند جلب سورة جديدة
                ListFooterComponent={loadingMore ? <ActivityIndicator color={palette.primary} style={{ margin: 20 }} /> : null}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFDF9' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    floatingHeader: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: 'rgba(255, 255, 255, 0.97)', zIndex: 10, elevation: 10, borderBottomWidth: 0.5, borderBottomColor: '#eee' },
    headerContent: { paddingHorizontal: spacing.md, paddingBottom: 10 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', height: 60 },
    headerTextGroup: { alignItems: 'center', flex: 1 },
    headerTitle: { fontFamily: 'QuranFontBold', fontSize: 18, color: palette.primary },
    headerSubtitle: { fontFamily: 'QuranFont', fontSize: 12, color: '#666' },
    pageContainer: { width: width, height: height, paddingHorizontal: 25, paddingTop: 60, paddingBottom: 40, justifyContent: 'center' },
    ayahsWrapper: { flex: 1, justifyContent: 'center' },
    quranText: { fontFamily: 'QuranFont', fontSize: 19, lineHeight: 54, textAlign: 'center', color: '#1A1A1A' },
    ayahNumber: { fontFamily: 'QuranFontBold', color: palette.primary, fontSize: 12 },
    footerPageNumber: { textAlign: 'center', fontFamily: 'QuranFont', fontSize: 14, color: '#bbb', marginBottom: 20 }
});

export default SurahDetailScreen;