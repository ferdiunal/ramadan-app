import { Platform } from "react-native";
import MosqueList from "@/components/MosqueList";
import MosqueMap from "@/components/MosqueMap";

export default function NearbyMosquesScreen() {
    // Google Maps requires a key on Android. Keep directions available without one.
    if (Platform.OS === "android" && !process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY) {
        return <MosqueList />;
    }
    return <MosqueMap />;
}
