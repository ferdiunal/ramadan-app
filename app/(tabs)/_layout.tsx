import FloatingTabBar from '@/components/ui/FloatingTabBar';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { Tabs } from 'expo-router';
import { Calendar, Compass, House, Utensils } from 'lucide-react-native';
import React from 'react';

export default function TabLayout() {
    const { colorScheme } = useColorScheme();

    return (
        <Tabs
            tabBar={(props) => <FloatingTabBar {...props} />}
            screenOptions={{
                headerShown: false,
            }}>
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Ana Sayfa',
                    tabBarIcon: ({ color }) => <House size={28} color={color} />,
                }}
            />
            <Tabs.Screen
                name="explore"
                options={{
                    title: 'Keşfet',
                    tabBarIcon: ({ color }) => <Compass size={28} color={color} />,
                }}
            />
            <Tabs.Screen
                name="kitchen"
                options={{
                    title: 'Mutfak',
                    tabBarIcon: ({ color }) => <Utensils size={28} color={color} />,
                }}
            />
            <Tabs.Screen
                name="calendar"
                options={{
                    title: 'Takvim',
                    tabBarIcon: ({ color }) => <Calendar size={28} color={color} />,
                }}
            />

        </Tabs>
    );
}
