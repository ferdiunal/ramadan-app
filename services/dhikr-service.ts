/**
 * Zikir Servisi
 * 
 * Kullanıcının zikir durumunu (state) kaydeder ve
 * tamamlanan zikirleri loglar.
 */

import { db } from "@/firebaseConfig";
import { addDoc, collection, doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";

export interface DhikrState {
    step: number;       // 0: Subhanallah, 1: Elhamdulillah, 2: Allahu Ekber
    count: number;      // 0-33 arası
    updatedAt?: any;    // Firestore timestamp
}

export interface DhikrLog {
    userId: string;
    completedAt: any;   // Firestore timestamp
    type: 'daily_tesbihat';
    totalCounts: number; // Genelde 99
}

/**
 * Zikir durumunu kaydeder (veya günceller).
 * 
 * @param userId - Kullanıcı ID
 * @param step - Zikir aşaması (0-2)
 * @param count - Sayaç (0-33)
 */
export async function saveDhikrState(userId: string, step: number, count: number): Promise<void> {
    if (!userId) {
        console.warn("saveDhikrState: userId yok, kayıt yapılamadı.");
        return;
    }

    console.log(`[DhikrService] Kaydediliyor -> User: ${userId}, Step: ${step}, Count: ${count}`);

    try {
        const docRef = doc(db, "users", userId, "dhikr", "state");
        await setDoc(docRef, {
            step,
            count,
            updatedAt: serverTimestamp()
        }, { merge: true });
        console.log("[DhikrService] Başarıyla kaydedildi ✅");
    } catch (error) {
        console.error("[DhikrService] Kayıt hatası ❌:", error);
    }
}

/**
 * Kayıtlı zikir durumunu getirir.
 * 
 * @param userId - Kullanıcı ID
 * @returns DhikrState veya null
 */
export async function getDhikrState(userId: string): Promise<DhikrState | null> {
    if (!userId) return null;

    try {
        const docRef = doc(db, "users", userId, "dhikr", "state");
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return docSnap.data() as DhikrState;
        }
        return null;
    } catch (error) {
        console.error("Zikir durumu alınamadı:", error);
        return null;
    }
}

/**
 * Tamamlanan zikri (99'luk set) loglar.
 * 
 * @param userId - Kullanıcı ID
 */
export async function logCompletedDhikr(userId: string): Promise<void> {
    if (!userId) return;

    try {
        const logsRef = collection(db, "users", userId, "dhikr_logs");
        await addDoc(logsRef, {
            type: 'daily_tesbihat',
            totalCounts: 99,
            completedAt: serverTimestamp()
        });
    } catch (error) {
        console.error("Zikir loglanamadı:", error);
    }
}
