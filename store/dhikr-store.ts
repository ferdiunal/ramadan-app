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
    owner?: string;

    // Actions
    loadState: (userId?: string) => Promise<void>;
    increment: (userId?: string) => void;
    reset: (userId?: string) => void;
}

let pendingSave = Promise.resolve();

export const useDhikrStore = create<DhikrState>((set, get) => ({
    count: 0,
    step: 0,
    loading: true,


    loadState: async (userId: string = 'guest') => {
        if (get().owner === userId) return;
        set({ loading: true, owner: userId, count: 0, step: 0 });
        try {
            await dbService.init();
            await pendingSave;
            const state = await dbService.getDhikrState(userId);
            if (state && get().owner === userId) {
                set({ count: state.count, step: state.step });
            }
        } catch (error) {
            console.error('Failed to load dhikr state:', error);
        } finally {
            if (get().owner === userId) set({ loading: false });
        }
    },

    increment: (userId: string = 'guest') => {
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
            dbService.saveDhikrState(userId, newCount, newStep)
        ).catch(console.error);
    },

    reset: (userId: string = 'guest') => {
        set({ count: 0, step: 0 });
        pendingSave = pendingSave.then(() => dbService.saveDhikrState(userId, 0, 0)).catch(console.error);
    }
}));
