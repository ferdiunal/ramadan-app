import { useThemeColors } from '@/hooks/use-theme-color';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import React, { useEffect } from 'react';
import { Platform, StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, { interpolateColor, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity);

export default function FloatingTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
    const insets = useSafeAreaInsets();
    const colors = useThemeColors();

    // Hide tab bar on specific routes
    const currentRoute = state.routes[state.index];
    if (currentRoute?.name === 'qibla') {
        return null;
    }

    return (
        <View style={[styles.container, { bottom: Platform.OS === 'ios' ? insets.bottom : 20 }]}>
            <View style={[styles.content, { backgroundColor: colors.tabbar }]}>
                {state.routes.map((route, index) => {
                    const { options } = descriptors[route.key];
                    const label =
                        options.tabBarLabel !== undefined
                            ? options.tabBarLabel
                            : options.title !== undefined
                                ? options.title
                                : route.name;

                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name, route.params);
                        }
                    };

                    const onLongPress = () => {
                        navigation.emit({
                            type: 'tabLongPress',
                            target: route.key,
                        });
                    };

                    return (
                        <TabItem
                            key={route.key}
                            label={label as string}
                            isFocused={isFocused}
                            options={options}
                            onPress={onPress}
                            onLongPress={onLongPress}
                            colors={colors}
                        />
                    );
                })}
            </View>
        </View>
    );
}

const TabItem = ({
    label,
    isFocused,
    options,
    onPress,
    onLongPress,
    colors,
}: {
    label: string;
    isFocused: boolean;
    options: any;
    onPress: () => void;
    onLongPress: () => void;
    colors: any;
}) => {
    // 0 = inactive, 1 = active
    const animation = useSharedValue(isFocused ? 1 : 0);

    useEffect(() => {
        animation.value = withSpring(isFocused ? 1 : 0, {
            damping: 15,
            stiffness: 150,
            mass: 0.8
        });
    }, [isFocused]);

    const rContainerStyle = useAnimatedStyle(() => {
        const backgroundColor = interpolateColor(
            animation.value,
            [0, 1],
            ['transparent', colors.tabbarActive]
        );

        return {
            flex: 1 + animation.value * 1.5, // 1 -> 2.5
            backgroundColor,
        };
    });

    const rTextStyle = useAnimatedStyle(() => {
        return {
            opacity: withTiming(animation.value > 0.6 ? 1 : 0, { duration: 150 }),
            transform: [
                { scale: withTiming(animation.value > 0.6 ? 1 : 0.5, { duration: 150 }) }
            ],
            display: animation.value > 0.2 ? 'flex' : 'none',
        };
    });

    const rIconStyle = useAnimatedStyle(() => {
        return {
            transform: [{ scale: withSpring(isFocused ? 1 : 0.9, { duration: 200 }) }]
        }
    })

    // Dynamic colors based on theme
    const iconColor = isFocused ? colors.background : colors.tabbarInactive;
    const labelColor = colors.background;

    return (
        <AnimatedTouchableOpacity
            accessibilityRole="button"
            accessibilityState={isFocused ? { selected: true } : {}}
            accessibilityLabel={options.tabBarAccessibilityLabel}
            testID={options.tabBarTestID}
            onPress={onPress}
            onLongPress={onLongPress}
            style={[styles.tabItem, rContainerStyle]}
        >
            <Animated.View style={[styles.iconContainer, isFocused && styles.iconContainerFocused, rIconStyle]}>
                {options.tabBarIcon && options.tabBarIcon({
                    color: iconColor,
                    focused: isFocused,
                    size: 24
                })}
            </Animated.View>

            <Animated.Text style={[styles.label, { color: labelColor }, rTextStyle]} numberOfLines={1}>
                {label}
            </Animated.Text>
        </AnimatedTouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        left: 20,
        right: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    content: {
        flexDirection: 'row',
        borderRadius: 32,
        padding: 6,
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.30,
        shadowRadius: 4.65,
        elevation: 8,
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
    },
    tabItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 24,
        overflow: 'hidden',
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    iconContainerFocused: {
        marginRight: 6,
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        marginLeft: 2,
    },
});
