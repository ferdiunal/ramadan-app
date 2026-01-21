import { MapMarker } from '@/components/MapMarker';
import { Mosque, MosqueCard } from '@/components/MosqueCard';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useThemeColors } from '@/hooks/use-theme-color';
import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { router } from 'expo-router';
import { Compass, Minus, Plus, Search } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Linking,
    Platform,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { SafeAreaView } from 'react-native-safe-area-context';

// Dark map style - uses background-dark (#0F172A) as base
const darkMapStyle = [
    { elementType: 'geometry', stylers: [{ color: '#0F172A' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#94A3B8' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#0F172A' }] },
    {
        featureType: 'administrative',
        elementType: 'geometry',
        stylers: [{ color: '#334155' }],
    },
    {
        featureType: 'poi',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#64748B' }],
    },
    {
        featureType: 'poi.park',
        elementType: 'geometry',
        stylers: [{ color: '#1E293B' }],
    },
    {
        featureType: 'road',
        elementType: 'geometry.fill',
        stylers: [{ color: '#1E293B' }],
    },
    {
        featureType: 'road',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#64748B' }],
    },
    {
        featureType: 'road.arterial',
        elementType: 'geometry',
        stylers: [{ color: '#334155' }],
    },
    {
        featureType: 'road.highway',
        elementType: 'geometry',
        stylers: [{ color: '#334155' }],
    },
    {
        featureType: 'water',
        elementType: 'geometry',
        stylers: [{ color: '#1E293B' }],
    },
];

// Light map style - uses background (#FFFFFF) as base
const lightMapStyle = [
    { elementType: 'geometry', stylers: [{ color: '#FFFFFF' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#64748B' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#FFFFFF' }] },
    {
        featureType: 'administrative',
        elementType: 'geometry',
        stylers: [{ color: '#E2E8F0' }],
    },
    {
        featureType: 'poi',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#94A3B8' }],
    },
    {
        featureType: 'poi.park',
        elementType: 'geometry',
        stylers: [{ color: '#F1F5F9' }],
    },
    {
        featureType: 'road',
        elementType: 'geometry.fill',
        stylers: [{ color: '#F8FAFC' }],
    },
    {
        featureType: 'road',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#94A3B8' }],
    },
    {
        featureType: 'road.arterial',
        elementType: 'geometry',
        stylers: [{ color: '#F1F5F9' }],
    },
    {
        featureType: 'road.highway',
        elementType: 'geometry',
        stylers: [{ color: '#E2E8F0' }],
    },
    {
        featureType: 'water',
        elementType: 'geometry',
        stylers: [{ color: '#E2E8F0' }],
    },
];

// Sample mosque data
const SAMPLE_MOSQUES: Mosque[] = [
    {
        id: '1',
        name: 'Sultanahmet Camii',
        description: 'Osmanlı mimarisinin şaheseri, 6 minareli tarihi cami.',
        distance: 400,
        isOpen: true,
        latitude: 41.0054,
        longitude: 28.9768,
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b8/Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg/1200px-Sultan_Ahmed_Mosque_Istanbul_Turkey_retouched.jpg',
    },
    {
        id: '2',
        name: 'Ayasofya-i Kebir',
        description: 'Dünya mimarlık tarihinin en önemli anıtlarından biri.',
        distance: 1200,
        isOpen: true,
        latitude: 41.0086,
        longitude: 28.9802,
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/Hagia_Sophia_Mars_2013.jpg/1200px-Hagia_Sophia_Mars_2013.jpg',
    },
    {
        id: '3',
        name: 'Süleymaniye Camii',
        description: 'Mimar Sinan\'ın ustalık eseri, İstanbul\'un simgesi.',
        distance: 2500,
        isOpen: true,
        latitude: 41.0162,
        longitude: 28.9639,
        imageUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/6a/S%C3%BCleymaniye_Mosque_March_2008.JPG/1200px-S%C3%BCleymaniye_Mosque_March_2008.JPG',
    },
    {
        id: '4',
        name: 'Fatih Camii',
        description: 'İstanbul\'un fethinden sonra yapılan ilk büyük cami.',
        distance: 3800,
        isOpen: true,
        latitude: 41.0194,
        longitude: 28.9497,
    },
];

export default function NearbyMosquesScreen() {
    const colors = useThemeColors();
    const { colorScheme } = useColorScheme();
    const isDarkMode = colorScheme === 'dark';
    const mapRef = useRef<MapView>(null);

    const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
    const [selectedMosque, setSelectedMosque] = useState<string | null>(SAMPLE_MOSQUES[0].id);
    const [searchQuery, setSearchQuery] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [mosques] = useState<Mosque[]>(SAMPLE_MOSQUES);

    // Get user location
    useEffect(() => {
        (async () => {
            try {
                const { status } = await Location.requestForegroundPermissionsAsync();
                if (status !== 'granted') {
                    setIsLoading(false);
                    return;
                }

                const location = await Location.getCurrentPositionAsync({
                    accuracy: Location.Accuracy.High,
                });
                setUserLocation(location);
            } catch (error) {
                console.error('Location error:', error);
            } finally {
                setIsLoading(false);
            }
        })();
    }, []);

    const handleMosqueSelect = useCallback((mosqueId: string) => {
        setSelectedMosque(mosqueId);
        const mosque = mosques.find(m => m.id === mosqueId);
        if (mosque && mapRef.current) {
            mapRef.current.animateToRegion({
                latitude: mosque.latitude,
                longitude: mosque.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            }, 500);
        }
    }, [mosques]);

    const handleDirections = useCallback((mosque: Mosque) => {
        const scheme = Platform.select({
            ios: 'maps:0,0?q=',
            android: 'geo:0,0?q=',
        });
        const latLng = `${mosque.latitude},${mosque.longitude}`;
        const label = mosque.name;
        const url = Platform.select({
            ios: `${scheme}${label}@${latLng}`,
            android: `${scheme}${latLng}(${label})`,
        });

        if (url) {
            Linking.openURL(url);
        }
    }, []);

    const handleZoomIn = useCallback(() => {
        if (mapRef.current) {
            mapRef.current.getCamera().then(camera => {
                if (camera.zoom) {
                    mapRef.current?.animateCamera({
                        ...camera,
                        zoom: camera.zoom + 1,
                    });
                }
            });
        }
    }, []);

    const handleZoomOut = useCallback(() => {
        if (mapRef.current) {
            mapRef.current.getCamera().then(camera => {
                if (camera.zoom) {
                    mapRef.current?.animateCamera({
                        ...camera,
                        zoom: camera.zoom - 1,
                    });
                }
            });
        }
    }, []);

    const handleCenterOnUser = useCallback(() => {
        if (userLocation && mapRef.current) {
            mapRef.current.animateToRegion({
                latitude: userLocation.coords.latitude,
                longitude: userLocation.coords.longitude,
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
            }, 500);
        }
    }, [userLocation]);

    const handleQiblaPress = useCallback(() => {
        router.push('/(tabs)/qibla');
    }, []);

    const filteredMosques = mosques.filter(m =>
        m.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (isLoading) {
        return (
            <View className="flex-1 bg-background dark:bg-background-dark items-center justify-center">
                <ActivityIndicator size="large" color={colors.accent} />
                <Text className="text-foreground dark:text-foreground-dark mt-4">Konum alınıyor...</Text>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-background dark:bg-background-dark">
            {/* Map */}
            <MapView
                ref={mapRef}
                style={{ flex: 1 }}
                provider={PROVIDER_GOOGLE}
                customMapStyle={isDarkMode ? darkMapStyle : lightMapStyle}
                initialRegion={{
                    latitude: userLocation?.coords.latitude || 41.0082,
                    longitude: userLocation?.coords.longitude || 28.9784,
                    latitudeDelta: 0.02,
                    longitudeDelta: 0.02,
                }}
                showsUserLocation
                showsMyLocationButton={false}
            >
                {/* Mosque Markers */}
                {mosques.map((mosque) => (
                    <Marker
                        key={mosque.id}
                        coordinate={{
                            latitude: mosque.latitude,
                            longitude: mosque.longitude,
                        }}
                        onPress={() => handleMosqueSelect(mosque.id)}
                    >
                        <MapMarker
                            isActive={selectedMosque === mosque.id}
                            label={selectedMosque === mosque.id ? mosque.name : undefined}
                        />
                    </Marker>
                ))}
            </MapView>

            {/* Top Overlay */}
            <SafeAreaView className="absolute top-0 left-0 right-0 z-30" edges={['top']}>
                <View className="px-4 pt-2">
                    {/* Header Row with Back Button and Search */}
                    <View className="flex-row items-center gap-3">
                        <TouchableOpacity
                            onPress={() => router.back()}
                            className="w-10 h-10 rounded-full bg-card dark:bg-card-dark border border-border dark:border-border-dark items-center justify-center"
                        >
                            <MaterialIcons name="arrow-back" size={20} color={colors.text} />
                        </TouchableOpacity>

                        {/* Search Bar */}
                        <View className="flex-1 bg-card dark:bg-card-dark rounded-xl border border-border dark:border-border-dark overflow-hidden">
                            <View className="flex-row items-center px-4 h-10">
                                <Search size={18} color={colors.textMuted} />
                                <TextInput
                                    value={searchQuery}
                                    onChangeText={setSearchQuery}
                                    placeholder="Cami ara..."
                                    placeholderTextColor={colors.textMuted}
                                    className="flex-1 text-foreground dark:text-foreground-dark text-base font-medium ml-3"
                                />
                            </View>
                        </View>
                    </View>
                </View>
            </SafeAreaView>

            {/* Right Side Controls */}
            <View className="absolute right-4 top-1/2 -translate-y-1/2 z-30 gap-3">
                <TouchableOpacity
                    onPress={handleZoomIn}
                    className="w-10 h-10 rounded-full bg-card dark:bg-card-dark border border-border dark:border-border-dark items-center justify-center"
                >
                    <Plus size={20} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={handleZoomOut}
                    className="w-10 h-10 rounded-full bg-card dark:bg-card-dark border border-border dark:border-border-dark items-center justify-center"
                >
                    <Minus size={20} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                    onPress={handleCenterOnUser}
                    className="w-10 h-10 rounded-full bg-card dark:bg-card-dark border border-border dark:border-border-dark items-center justify-center mt-2"
                >
                    <MaterialIcons name="my-location" size={20} color={colors.accent} />
                </TouchableOpacity>
            </View>

            {/* Bottom Overlay */}
            <View className="absolute bottom-4 left-0 right-0 z-30">
                {/* Qibla Button */}
                <View className="flex-row justify-end px-4 mb-4">
                    <TouchableOpacity
                        onPress={handleQiblaPress}
                        className="flex-row items-center gap-3 bg-card dark:bg-card-dark border border-accent dark:border-accent-dark rounded-full pl-4 pr-5 h-12"
                    >
                        <View className="w-8 h-8 rounded-full bg-accent dark:bg-accent-dark items-center justify-center">
                            <Compass size={18} color={colors.background} />
                        </View>
                        <Text className="text-foreground dark:text-foreground-dark font-bold text-sm">Kıbleyi Göster</Text>
                    </TouchableOpacity>
                </View>

                {/* Mosque Cards Carousel */}
                <FlatList
                    data={filteredMosques}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 16, gap: 16 }}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) => (
                        <MosqueCard
                            mosque={item}
                            isActive={selectedMosque === item.id}
                            onPress={() => handleMosqueSelect(item.id)}
                            onDirections={() => handleDirections(item)}
                        />
                    )}
                />
            </View>
        </View>
    );
}
