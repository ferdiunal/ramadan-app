import * as Location from "expo-location";
import { Platform } from "react-native";

export function getCurrentLocation(options: Location.LocationOptions = {}) {
    // Expo Web otherwise permits a cached position of any age, even on manual refresh.
    const request = Platform.OS === "web"
        ? { ...options, maximumAge: 0, timeout: 15000 }
        : options;
    return Location.getCurrentPositionAsync(request);
}
