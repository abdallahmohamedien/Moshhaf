import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, SafeAreaView, View, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { palette, spacing, typography } from '../constants/theme';
import { AthkarCard } from '../components/ui/AthkarCard';
import { ChevronRight } from 'lucide-react-native';
import athkarData from '../data/athkar.json'; // تأكد أن ملف الـ JSON مقسم لمجموعات

const AthkarDetail: React.FC = () => {
    const route = useRoute<any>();
    const navigation = useNavigation();

    // استقبال الـ category اللي بعتناه من الشاشة الرئيسية
    const { category } = route.params;

    // ترجمة الـ ID لاسم مفهوم يعرض في العنوان
    const categoryTitles: any = {
        morning: 'أذكار الصباح',
        evening: 'أذكار المساء',
        afterPrayer: 'بعد الصلاة',
        sleep: 'أذكار النوم',
        masjid: 'أذكار المسجد',
        waking: 'الاستيقاظ',
        quranic: 'أدعية قرآنية',
        prophetic: 'أدعية مأثورة',
        ruqyah: 'الرقية الشرعية',
        travel: 'دعاء السفر'
    };

    // فلترة الأذكار بناءً على النوع المختار
    // بيفترض إن ملف الـ JSON عندك متقسم لمفاتيح بنفس أسماء الـ IDs
    const filteredAthkar = useMemo(() => {
        return athkarData[category as keyof typeof athkarData] || [];
    }, [category]);

    return (
        <SafeAreaView style={styles.container}>
            {/* Header مخصص للشاشة */}
            <View style={styles.header}>
                <TouchableOpacity
                    onPress={() => navigation.goBack()}
                    style={styles.backButton}
                >
                    <ChevronRight color={palette.text} size={28} />
                </TouchableOpacity>
                <Text style={styles.title}>{categoryTitles[category] || 'الأذكار'}</Text>
                <View style={{ width: 40 }} />
            </View>

            <FlatList
                data={filteredAthkar}
                keyExtractor={(item, index) => index.toString()}
                renderItem={({ item }) => (
                    <AthkarCard
                        text={item.text}
                        targetCount={item.count}
                    />
                )}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
                ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>سيتم إضافة الأذكار قريباً إن شاء الله</Text>
                    </View>
                }
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFDF9' },
    header: {
        flexDirection: 'row-reverse',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingTop: spacing.lg,
        paddingBottom: spacing.md,
        backgroundColor: '#fff',
        elevation: 2
    },
    backButton: { padding: 5 },
    title: {
        fontSize: 20,
        fontFamily: 'QuranFontBold',
        color: palette.text
    },
    listContent: { padding: spacing.lg },
    emptyContainer: {
        marginTop: 100,
        alignItems: 'center'
    },
    emptyText: {
        fontFamily: 'QuranFont',
        color: '#999',
        fontSize: 16
    }
});

export default AthkarDetail;