import { useProfile } from "@/context/ProfileContext";
import { getCurrentLocation } from "@/services/location-service";
import * as Location from 'expo-location';
import { useState } from "react";
import { Alert, Platform } from "react-native";

export function useLocation() {
    const { profile, updateLocation } = useProfile();
    const [loading, setLoading] = useState(false);

    const requestLocation = async () => {
        setLoading(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('İzin Reddedildi', 'Konum izni olmadan şehrinizi otomatik belirleyemiyoruz.');
                setLoading(false);
                return null;
            }

            const location = await getCurrentLocation();
            const { latitude, longitude } = location.coords;

            const coordinates = { latitude, longitude };
            const [place] = Platform.OS === "web" ? [] :
                await Location.reverseGeocodeAsync(coordinates).catch(() => []);
            const city = place?.city || place?.subregion || place?.region || "Konumum";
            await updateLocation({ location: city, coordinates });
            return city;
        } catch (error) {
            console.error("Location error:", error);
            Alert.alert('Hata', 'Konum alınırken bir sorun oluştu.');
        } finally {
            setLoading(false);
        }
        return null;
    };

    return { requestLocation, locationName: profile.location, loading };
}
