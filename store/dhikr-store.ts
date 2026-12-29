import { create } from 'zustand';
import { dbService } from '../services/database.service';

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

interface DhikrState {
    count: number;
    step: number;
    loading: boolean;
    initialized: boolean;

    // Actions
    loadState: () => Promise<void>;
    increment: () => void;
    reset: () => void;
}

let pendingSave = Promise.resolve();

export function flushDhikr() {
    return pendingSave;
}

export const useDhikrStore = create<DhikrState>((set, get) => ({
    count: 0,
    step: 0,
    loading: true,
    initialized: false,

    loadState: async () => {
        if (get().initialized) return;
        set({ loading: true, initialized: true });
        try {
            await dbService.init();
            await pendingSave;
            const state = await dbService.getDhikrState();
            if (state && get().initialized) {
                set({ count: state.count, step: state.step });
            }
        } catch (error) {
            console.error('Failed to load dhikr state:', error);
        } finally {
            set({ loading: false });
        }
    },

    increment: () => {
        const { count, step } = get();
        let newCount = count;
        let newStep = step;

        if (count >= ZIKIR_GOAL) {
            newStep = (step + 1) % ZIKIR_STEPS.length;
            newCount = 1;
        } else {
            newCount = count + 1;
        }

        set({ count: newCount, step: newStep });

        pendingSave = pendingSave.then(() =>
            dbService.saveDhikrState('guest', newCount, newStep)
        ).catch(console.error);
    },

    reset: () => {
        set({ count: 0, step: 0 });
        pendingSave = pendingSave.then(() => dbService.saveDhikrState('guest', 0, 0)).catch(console.error);
    }
}));
