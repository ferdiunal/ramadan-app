import { db } from "@/firebaseConfig";
import * as Location from 'expo-location';
import { doc, updateDoc } from "firebase/firestore";
import { useState } from "react";
import { Alert } from "react-native";

export function useLocation() {
    const [locationName, setLocationName] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const requestLocation = async (userId: string) => {
        setLoading(true);
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('İzin Reddedildi', 'Konum izni olmadan şehrinizi otomatik belirleyemiyoruz.');
                setLoading(false);
                return null;
            }

            const location = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = location.coords;

            // Reverse Geocode to get city name
            const reverseGeocode = await Location.reverseGeocodeAsync({ latitude, longitude });

            if (reverseGeocode.length > 0) {
                const place = reverseGeocode[0];
                const city = place.city || place.subregion || place.region; // Fallbacks

                if (city) {
                    setLocationName(city);

                    // Save to Firestore
                    await updateDoc(doc(db, "users", userId), {
                        location: city,
                        coordinates: { latitude, longitude },
                        updatedAt: new Date()
                    });

                    return city;
                }
            }

        } catch (error) {
            console.error("Location error:", error);
            Alert.alert('Hata', 'Konum alınırken bir sorun oluştu.');
        } finally {
            setLoading(false);
        }
        return null;
    };

    return { requestLocation, locationName, loading };
}
