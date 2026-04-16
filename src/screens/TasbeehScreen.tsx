import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Vibration } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { palette } from '../constants/theme';
import * as Haptics from 'expo-haptics'; // تأكد من تثبيت expo-haptics

const { width } = Dimensions.get('window');

const TasbeehScreen = () => {
    const [count, setCount] = useState(0);
    const [totalCount, setTotalCount] = useState(0);

    const handlePress = useCallback(() => {
        setCount(prev => prev + 1);
        setTotalCount(prev => prev + 1);

        // اهتزاز خفيف عند كل تسبيحة
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

        // اهتزاز أقوى عند الوصول لـ 33
        if ((count + 1) % 33 === 0) {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
    }, [count]);

    const resetCounter = () => {
        setCount(0);
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.totalText}>إجمالي التسبيح: {totalCount}</Text>
                <TouchableOpacity onPress={resetCounter}>
                    <Ionicons name="refresh-circle-outline" size={30} color={palette.primary} />
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                activeOpacity={0.8}
                onPress={handlePress}
                style={styles.counterArea}
            >
                <View style={styles.circleOuter}>
                    <View style={styles.circleInner}>
                        <Text style={styles.countText}>{count}</Text>
                        <Text style={styles.label}>سبّح</Text>
                    </View>
                </View>
            </TouchableOpacity>

            <View style={styles.footer}>
                <Text style={styles.hint}>اضغط في أي مكان على الدائرة للتسبيح</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFDF9',
        paddingHorizontal: 20,
        justifyContent: 'space-between',
        paddingVertical: 50,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalText: {
        fontFamily: 'QuranFont',
        fontSize: 16,
        color: '#666',
    },
    counterArea: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    circleOuter: {
        width: width * 0.75,
        height: width * 0.75,
        borderRadius: (width * 0.75) / 2,
        borderWidth: 1,
        borderColor: '#EADBC8',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FFF',
        // Shadow for iOS
        shadowColor: palette.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        // Elevation for Android
        elevation: 10,
    },
    circleInner: {
        width: width * 0.65,
        height: width * 0.65,
        borderRadius: (width * 0.65) / 2,
        backgroundColor: '#FFFDF9',
        borderWidth: 8,
        borderColor: palette.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    countText: {
        fontSize: 70,
        fontFamily: 'QuranFontBold',
        color: palette.primary,
    },
    label: {
        fontSize: 20,
        fontFamily: 'QuranFont',
        color: '#888',
        marginTop: -10,
    },
    footer: {
        alignItems: 'center',
    },
    hint: {
        fontFamily: 'QuranFont',
        fontSize: 14,
        color: '#BBB',
    },
});

export default TasbeehScreen;