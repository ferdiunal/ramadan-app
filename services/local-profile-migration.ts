import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import { dbService } from "./database.service";
import { DIETARY_KEY } from "./dietary";

const MIGRATED = "@local_profile_v1";

// Only the active anonymous session identifies which local records belong together.
function sessionKey(keys: readonly unknown[]) {
    const matches = keys.filter((key): key is string =>
        typeof key === "string" && /^firebase:authUser:[^:]+:\[DEFAULT\]$/.test(key)
    );
    return matches.length === 1 ? matches[0] : undefined;
}

async function localSession() {
    const key = sessionKey(await AsyncStorage.getAllKeys());
    if (!key) return;
    const value = await AsyncStorage.getItem(key);
    if (!value) return;
    try {
        return { user: JSON.parse(value), remove: () => AsyncStorage.removeItem(key) };
    } catch {
        return;
    }
}

// The previous web SDK preferred IndexedDB over localStorage.
async function browserSession(db: IDBDatabase) {
    const store = "firebaseLocalStorage";
    if (!db.objectStoreNames.contains(store)) return;
    const keys = await requestResult(db.transaction(store).objectStore(store).getAllKeys());
    const key = sessionKey(keys);
    if (!key) return;
    const row = await requestResult(db.transaction(store).objectStore(store).get(key));
    return {
        user: row?.value,
        async remove() {
            const tx = db.transaction(store, "readwrite");
            await requestResult(tx.objectStore(store).delete(key));
        },
    };
}

function requestResult<T>(request: IDBRequest<T>) {
    return new Promise<T>((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(new Error("Local profile storage unavailable"));
    });
}

export async function migrateLocalProfile() {
    if (await AsyncStorage.getItem(MIGRATED)) return;
    let db: IDBDatabase | undefined;
    try {
        if (Platform.OS === "web" && typeof indexedDB !== "undefined" && indexedDB.databases) {
            const name = "firebaseLocalStorageDb";
            if ((await indexedDB.databases()).some(item => item.name === name)) {
                db = await requestResult(indexedDB.open(name));
            }
        }
        const browser = db && await browserSession(db);
        const session = browser ?? await localSession();
        const uid = session?.user?.uid;
        if (session?.user?.isAnonymous && typeof uid === "string" && uid) {
            await dbService.init();
            const previous = await dbService.getDhikrState(uid);
            const current = await dbService.getDhikrState();
            if (previous && (!current || previous.lastUpdated > current.lastUpdated)) {
                await dbService.saveDhikrState("guest", previous.count, previous.step);
            }
            const diet = await AsyncStorage.getItem(`@dietary/${uid}`);
            if (diet && !await AsyncStorage.getItem(DIETARY_KEY)) {
                await AsyncStorage.setItem(DIETARY_KEY, diet);
            }
            if (previous || diet) await session.remove();
        }
        await AsyncStorage.setItem(MIGRATED, "1");
    } finally {
        db?.close();
    }
}
