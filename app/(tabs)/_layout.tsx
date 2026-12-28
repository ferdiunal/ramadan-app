import FloatingTabBar from '@/components/ui/FloatingTabBar';
import { Tabs } from 'expo-router/js-tabs';
import { Calendar, Compass, House, Utensils } from 'lucide-react-native';
import React from 'react';

export default function TabLayout() {
    return (
        <Tabs
            tabBar={(props) => <FloatingTabBar {...props} />}
            screenOptions={{
                headerShown: false,
            }}>
            <Tabs.Screen
                name="home"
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
                name="qibla"
                options={{
                    title: 'Kıble',
                    tabBarIcon: ({ color }) => <Compass size={28} color={color} />,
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
