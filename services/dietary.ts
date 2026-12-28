import { db } from "@/firebaseConfig";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { doc, getDoc, setDoc } from "firebase/firestore";

interface Preferences {
    diet: string;
    allergies: string[];
}

const key = (uid?: string) => `@dietary/${uid ?? "guest"}`;

export async function loadDietaryPreferences(uid?: string): Promise<Preferences | undefined> {
    const local = await AsyncStorage.getItem(key(uid));
    if (local) return JSON.parse(local);
    if (!uid) return;
    const snapshot = await getDoc(doc(db, "users", uid, "preferences", "dietary"));
    return snapshot.data() as Preferences | undefined;
}

export async function saveDietaryPreferences(uid: string | undefined, diet: string, allergies: string[]) {
    await AsyncStorage.setItem(key(uid), JSON.stringify({ diet, allergies }));
    if (uid) {
        void setDoc(doc(db, "users", uid, "preferences", "dietary"), {
            diet, allergies, updatedAt: new Date()
        }, { merge: true }).catch(console.warn);
    }
}
