import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

import { useThemeColors } from '@/hooks/use-theme-color';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    showBackButton?: boolean;
    rightElement?: React.ReactNode;
    className?: string;
}

export function PageHeader({
    title,
    subtitle,
    showBackButton = true,
    rightElement,
    className = ""
}: PageHeaderProps) {
    const colors = useThemeColors();

    return (
        <View className={`px-6 pb-4 flex-row items-center gap-3 ${className}`}>
            {showBackButton && (
                <TouchableOpacity
                    onPress={() => router.back()}
                    className="bg-card dark:bg-card-dark p-2 rounded-full border border-border dark:border-border-dark"
                    activeOpacity={0.7}
                >
                    <MaterialIcons name="arrow-back" size={24} color={colors.text} />
                </TouchableOpacity>
            )}

            <View className="flex-1">
                <Text
                    className="text-2xl font-bold text-foreground dark:text-foreground-dark"
                    numberOfLines={1}
                >
                    {title}
                </Text>
                {subtitle && (
                    <Text
                        className="text-foreground-muted dark:text-foreground-muted-dark text-sm mt-1"
                        numberOfLines={1}
                    >
                        {subtitle}
                    </Text>
                )}
            </View>

            {rightElement && (
                <View>
                    {rightElement}
                </View>
            )}
        </View>
    );
}
