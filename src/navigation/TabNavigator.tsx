import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, StyleSheet } from 'react-native';
import { palette } from '../constants/theme';
import { Book, Clock, Star, Home as HomeIcon } from 'lucide-react-native';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from '../screens/HomeScreen';
import QuranScreen from '../screens/QuranScreen';
import AthkarCategoriesScreen from '../screens/AthkarScreen';
import PrayerTimesScreen from '../screens/PrayerTimesScreen';
import TasbeehScreen from '../screens/TasbeehScreen';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
    return (
        <Tab.Navigator
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: palette.primary,
                tabBarInactiveTintColor: '#999',
                tabBarLabelStyle: {
                    fontFamily: 'QuranFont',
                    fontSize: 11,
                    marginBottom: Platform.OS === 'ios' ? 0 : 10,
                },
                tabBarStyle: {
                    position: 'absolute',
                    bottom: 25,
                    left: 20,
                    right: 20,

                    height: 65,
                    backgroundColor: '#FFFDF9',
                    borderRadius: 25,

                    borderTopWidth: 0,
                    elevation: 8,
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,

                    paddingBottom: Platform.OS === 'ios' ? 20 : 0,
                    paddingTop: 10,
                },
            }}
        >
            <Tab.Screen
                name="HomeTab"
                component={HomeScreen}
                options={{
                    tabBarLabel: 'الرئيسية',
                    tabBarIcon: ({ color }) => <HomeIcon color={color} size={22} />,
                }}
            />
            <Tab.Screen
                name="QuranTab"
                component={QuranScreen}
                options={{
                    tabBarLabel: 'الفهرس',
                    tabBarIcon: ({ color }) => <Book color={color} size={22} />,
                }}
            />
            <Tab.Screen
                name="Tasbeeh"
                component={TasbeehScreen}
                options={{
                    tabBarLabel: 'السبحة',
                    tabBarIcon: ({ color, size }) => <Ionicons name="finger-print-outline" size={size} color={color} />,
                }}
            />
            <Tab.Screen
                name="AthkarTab"
                component={AthkarCategoriesScreen}
                options={{
                    tabBarLabel: 'الأذكار',
                    tabBarIcon: ({ color }) => <Star color={color} size={22} />,
                }}
            />
            <Tab.Screen
                name="PrayerTab"
                component={PrayerTimesScreen}
                options={{
                    tabBarLabel: 'الصلاة',
                    tabBarIcon: ({ color }) => <Clock color={color} size={22} />,
                }}
            />
        </Tab.Navigator>
    );
};

export default TabNavigator;