import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useRef, useState } from "react";
import { getDhikrState, logCompletedDhikr, saveDhikrState } from "../services/dhikr-service";

export interface DhikrStep {
    label: string;
    id: number;
}

export const ZIKIR_STEPS: DhikrStep[] = [
    { label: "Subhanallah", id: 0 },
    { label: "Elhamdulillah", id: 1 },
    { label: "Allahu Ekber", id: 2 }
];

export const ZIKIR_GOAL = 33;

/**
 * Zikir sayacı ve persistence yönetimi için hook.
 */
export function useDhikr(userId?: string) {
    const [count, setCount] = useState(0);
    const [step, setStep] = useState(0);
    const [isLoaded, setIsLoaded] = useState(false);

    // Firestore'a yazmayı geciktirmek için ref
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Initial load
    useEffect(() => {
        let mounted = true;

        const loadState = async () => {
            try {
                // 1. Önce AsyncStorage (Hızlı)
                const localState = await AsyncStorage.getItem(`dhikr_state_${userId || 'guest'}`);
                if (localState && mounted) {
                    const parsed = JSON.parse(localState);
                    setCount(parsed.count || 0);
                    setStep(parsed.step || 0);
                }

                // 2. userId varsa Firestore (Senkronizasyon)
                if (userId) {
                    console.log(`[useDhikr] Cloud state çekiliyor... User: ${userId}`);
                    const cloudState = await getDhikrState(userId);
                    if (cloudState && mounted) {
                        console.log(`[useDhikr] Cloud state bulundu: Step ${cloudState.step}, Count ${cloudState.count}`);
                        setCount(cloudState.count);
                        setStep(cloudState.step);
                    } else {
                        console.log(`[useDhikr] Cloud state bulunamadı.`);
                    }
                }
            } catch (e) {
                console.error("Load state error", e);
            } finally {
                if (mounted) setIsLoaded(true);
            }
        };

        loadState();

        return () => { mounted = false; };
    }, [userId]);

    // State değiştiğinde persist et
    useEffect(() => {
        if (!isLoaded) return;

        // Local save (Immediate)
        const state = { count, step, timestamp: Date.now() };
        AsyncStorage.setItem(`dhikr_state_${userId || 'guest'}`, JSON.stringify(state));

        // Cloud save (Debounced)
        if (userId) {
            console.log(`[useDhikr] Debounce başlatıldı (User: ${userId}, Step: ${step}, Count: ${count})`);

            if (timeoutRef.current) clearTimeout(timeoutRef.current);

            timeoutRef.current = setTimeout(() => {
                console.log(`[useDhikr] Debounce süresi doldu, kayıt yapılıyor...`);
                saveDhikrState(userId, step, count);
            }, 500); // 500ms debounce
        } else {
            // console.log("[useDhikr] User ID yok, cloud kayıt atlandı.");
        }

        return () => {
            if (timeoutRef.current) clearTimeout(timeoutRef.current);
        };
    }, [count, step, isLoaded, userId]);

    const increment = () => {
        if (count >= ZIKIR_GOAL) {
            // Sonraki aşamaya geç
            const nextStep = (step + 1) % ZIKIR_STEPS.length;

            setCount(1);
            setStep(nextStep);

            // Eğer tur tamamlandıysa (Allahu Ekber [2] bitti ve başa [0] döndük)
            if (step === 2 && nextStep === 0) {
                // Log complete
                if (userId) {
                    console.log("[useDhikr] Tur tamamlandı, loglanıyor...");
                    logCompletedDhikr(userId);
                }
            }
        } else {
            setCount(c => c + 1);
        }
    };

    const reset = () => {
        setCount(0);
        setStep(0);
    };

    return {
        count,
        step,
        currentZikir: ZIKIR_STEPS[step],
        increment,
        reset,
        loading: !isLoaded,
        totalSteps: ZIKIR_STEPS.length,
        goal: ZIKIR_GOAL
    };
}
