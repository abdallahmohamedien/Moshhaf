import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics'; // اختياري: لإضافة اهتزاز عند التسبيح
import { palette, spacing, typography } from '../../constants/theme';
import { AppCard } from './AppCard';

interface AthkarCardProps {
    text: string;
    targetCount: number;
}

export const AthkarCard: React.FC<AthkarCardProps> = ({ text, targetCount }) => {
    const [currentCount, setCurrentCount] = useState(0);

    const handlePress = () => {
        if (currentCount < targetCount) {
            setCurrentCount(prev => prev + 1);
            // إضافة اهتزاز خفيف يعطي إحساس السبحة الحقيقية
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        } else {
            // اهتزاز أقوى عند إتمام العدد
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    };

    const isCompleted = currentCount >= targetCount;

    return (
        <AppCard
            onPress={handlePress}
            // التعديل هنا: نمرر الستايل بشكل طبيعي و AppCard سيتعامل معه كـ StyleProp
            style={[styles.card, isCompleted && styles.completedCard]}
        >
            <Text style={styles.athkarText}>{text}</Text>

            <View style={styles.footer}>
                <View style={[styles.counterBadge, isCompleted && styles.completedBadge]}>
                    <Text style={styles.counterText}>
                        {currentCount} / {targetCount}
                    </Text>
                </View>
            </View>
        </AppCard>
    );
};

const styles = StyleSheet.create({
    card: {
        marginBottom: spacing.md
    },
    completedCard: {
        opacity: 0.6,
        backgroundColor: '#f0f0f0'
    },
    athkarText: {
        ...typography.body,
        textAlign: 'right', // لضمان اتجاه النص العربي
        fontSize: 18,
        lineHeight: 30
    },
    footer: {
        marginTop: spacing.md,
        alignItems: 'flex-start' // ليكون العداد على اليسار في الواجهة العربية
    },
    counterBadge: {
        backgroundColor: palette.secondary,
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 20,
    },
    completedBadge: {
        backgroundColor: palette.primary
    },
    counterText: {
        color: '#fff',
        fontWeight: 'bold'
    }
});