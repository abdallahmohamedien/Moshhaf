import React from 'react';
import { FlatList, StyleSheet, Text, SafeAreaView, View, TouchableOpacity } from 'react-native';
import { palette, spacing, typography } from '../constants/theme';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { ChevronLeft, Moon, Sun, ShieldCheck, Heart, Plane, Home } from 'lucide-react-native';

const CATEGORIES = [
    { id: 'morning', title: 'أذكار الصباح', icon: <Sun color={palette.primary} /> },
    { id: 'evening', title: 'أذكار المساء', icon: <Moon color={palette.primary} /> },
    { id: 'afterPrayer', title: 'بعد الصلاة', icon: <Heart color={palette.primary} /> },
    { id: 'sleep', title: 'أذكار النوم', icon: <Moon color="#666" /> },
    { id: 'masjid', title: 'أذكار المسجد', icon: <Home color={palette.primary} /> },
    { id: 'waking', title: 'الاستيقاظ', icon: <Sun color="#FFA500" /> },
    { id: 'quranic', title: 'أدعية قرآنية', icon: <ShieldCheck color={palette.primary} /> },
    { id: 'prophetic', title: 'أدعية مأثورة', icon: <ShieldCheck color={palette.primary} /> },
    { id: 'ruqyah', title: 'الرقية الشرعية', icon: <ShieldCheck color="#E91E63" /> },
    { id: 'travel', title: 'دعاء السفر', icon: <Plane color={palette.primary} /> },
];

const AthkarScreen: React.FC = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    const renderCategory = ({ item }: { item: typeof CATEGORIES[0] }) => (
        <TouchableOpacity
            style={styles.categoryCard}
            // التعديل هنا: غيرت categoryId إلى category عشان يطابق الـ Type اللي عندك
            onPress={() => navigation.navigate('AthkarDetail', { category: item.id })}
        >
            <ChevronLeft color="#CCC" size={20} />
            <View style={styles.categoryInfo}>
                <Text style={styles.categoryTitle}>{item.title}</Text>
                <View style={styles.iconContainer}>
                    {item.icon}
                </View>
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>الأذكار والأدعية</Text>
            </View>

            <FlatList
                data={CATEGORIES}
                keyExtractor={(item) => item.id}
                renderItem={renderCategory}
                contentContainerStyle={styles.listContent}
                showsVerticalScrollIndicator={false}
            />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#FFFDF9' },
    header: {
        paddingTop: spacing.xl,
        paddingBottom: spacing.md,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0'
    },
    title: { ...typography.h1, color: palette.text, fontSize: 24, fontFamily: 'QuranFontBold' },
    listContent: { padding: spacing.lg },
    categoryCard: {
        backgroundColor: '#fff',
        padding: 18,
        borderRadius: 25,
        marginBottom: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        borderWidth: 1,
        borderColor: '#F9F9F9'
    },
    categoryInfo: { flexDirection: 'row', alignItems: 'center', gap: 15 },
    categoryTitle: { fontSize: 18, fontFamily: 'QuranFontBold', color: palette.text },
    iconContainer: {
        width: 45,
        height: 45,
        backgroundColor: '#F8F9FF',
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center'
    }
});

export default AthkarScreen;