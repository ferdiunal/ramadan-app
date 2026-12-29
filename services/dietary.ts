import AsyncStorage from "@react-native-async-storage/async-storage";

interface Preferences {
    diet: string;
    allergies: string[];
}

export const DIETARY_KEY = "@dietary/guest";

export async function loadDietaryPreferences(): Promise<Preferences | undefined> {
    const local = await AsyncStorage.getItem(DIETARY_KEY);
    if (local) return JSON.parse(local);
}

export async function saveDietaryPreferences(diet: string, allergies: string[]) {
    await AsyncStorage.setItem(DIETARY_KEY, JSON.stringify({ diet, allergies }));
}
