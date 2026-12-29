import { useEffect } from "react";
import { useDhikrStore, ZIKIR_GOAL, ZIKIR_STEPS } from "../store/dhikr-store";

/**
 * Zikir sayacı ve persistence yönetimi için hook.
 * Artık Zustand ve SQLite kullanıyor.
 */
export function useDhikr() {
    const {
        count,
        step,
        loading,
        loadState,
        increment,
        reset
    } = useDhikrStore();

    useEffect(() => {
        loadState();
    }, [loadState]);

    return {
        count,
        step,
        currentZikir: ZIKIR_STEPS[step],
        increment,
        reset,
        loading,
        totalSteps: ZIKIR_STEPS.length,
        goal: ZIKIR_GOAL
    };
}
