import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

interface PrayerCardProps {
    title: string;
    time: string;
    icon: React.ReactNode;
    isActive?: boolean;
    colors: any;
}

export const PrayerCard = ({ title, time, icon, isActive, colors }: PrayerCardProps) => {
    if (isActive) {
        return (
            <View style={[styles.activeCard, { backgroundColor: colors.accent, borderColor: colors['accent-light'] }]}>
                {/* <LinearGradient colors={['rgba(0,0,0,0.1)', 'transparent']} style={StyleSheet.absoluteFill} /> */}
                <Text style={[styles.activeTitle, { color: colors.background }]}>{title.toUpperCase()}</Text>
                <Text style={[styles.activeTime, { color: colors.background }]}>{time}</Text>
                <View style={styles.iconContainer}>
                    {icon}
                </View>
            </View>
        );
    }
    return (
        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
            <Text style={[styles.title, { color: colors['foreground-muted'] }]}>{title}</Text>
            <Text style={[styles.time, { color: colors.foreground }]}>{time}</Text>
            {icon}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: 76,
        height: 90,
        borderRadius: 16,
        borderWidth: 1,
    },
    activeCard: {
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: 84,
        height: 98,
        borderRadius: 16,
        borderWidth: 1,
        transform: [{ scale: 1.05 }],
        overflow: 'hidden',
        marginTop: -4,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
    },
    title: {
        fontSize: 10,
        marginBottom: 4,
        fontWeight: '500',
    },
    activeTitle: {
        fontSize: 10,
        marginBottom: 4,
        fontWeight: 'bold',
        zIndex: 10,
    },
    time: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    activeTime: {
        fontSize: 18,
        fontWeight: 'bold',
        zIndex: 10,
    },
    iconContainer: {
        marginTop: 4,
        zIndex: 10,
    }
});
