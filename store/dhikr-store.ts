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
    loadState: (userId?: string) => Promise<void>;
    increment: (userId?: string) => void;
    reset: (userId?: string) => void;
}

// Debounce timer for saving
let saveTimeout: NodeJS.Timeout | null = null;

export const useDhikrStore = create<DhikrState>((set, get) => ({
    count: 0,
    step: 0,
    loading: true,
    initialized: false,

    loadState: async (userId: string = 'guest') => {
        if (get().initialized && get().count > 0) return; // Already loaded

        set({ loading: true });
        try {
            await dbService.init();
            const state = await dbService.getDhikrState(userId);
            if (state) {
                set({ count: state.count, step: state.step, initialized: true });
            } else {
                set({ count: 0, step: 0, initialized: true });
            }
        } catch (error) {
            console.error('Failed to load dhikr state:', error);
        } finally {
            set({ loading: false });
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

        // Debounced save
        if (saveTimeout) clearTimeout(saveTimeout);
        saveTimeout = setTimeout(() => {
            dbService.saveDhikrState(userId, newCount, newStep).catch(console.error);
        }, 500);
    },

    reset: (userId: string = 'guest') => {
        set({ count: 0, step: 0 });
        dbService.saveDhikrState(userId, 0, 0).catch(console.error);
    }
}));
