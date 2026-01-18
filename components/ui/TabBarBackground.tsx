import { View } from 'react-native';

// This is a placeholder for the blur background.
// If you want to use the blur effect, make sure to install expo-blur and use BlurView.
export default function TabBarBackground() {
    return (
        <View style={{ flex: 1, backgroundColor: 'rgba(255, 255, 255, 0.8)' }} />
    );
}

export function useBottomTabOverflow() {
    return 0;
}
