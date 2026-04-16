import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types';

import TabNavigator from './TabNavigator';

import SurahDetailScreen from '../screens/SurahDetailScreen';
import AthkarDetail from '../screens/AthkarDetail';

const Stack = createStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
    return (
        <Stack.Navigator
            screenOptions={{
                headerShown: false,
            }}
        >
            <Stack.Screen name="MainTabs" component={TabNavigator} />

            <Stack.Screen
                name="AthkarDetail"
                component={AthkarDetail}
                options={{
                    headerShown: false,
                    gestureEnabled: true,
                }}
            />


            <Stack.Screen
                name="SurahDetail"
                component={SurahDetailScreen}
                options={{
                    headerShown: false,
                    gestureEnabled: true,
                }}
            />


        </Stack.Navigator>
    );
};