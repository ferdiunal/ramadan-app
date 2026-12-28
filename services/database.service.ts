import * as SQLite from 'expo-sqlite';

export interface FavoriteItem {
    id: number;
    addedAt: number;
}

export interface DhikrState {
    userId: string;
    count: number;
    step: number;
    lastUpdated: number;
}

export interface SettingItem {
    key: string;
    value: string; // JSON string
}

class DatabaseService {
    private db: SQLite.SQLiteDatabase | null = null;

    private ready?: Promise<void>;

    init() {
        this.ready ??= this.open().catch(error => {
            this.ready = undefined;
            throw error;
        });
        return this.ready;
    }

    private async open() {

        try {
            this.db = await SQLite.openDatabaseAsync('ramazan_app.db');
            await this.createTables();
            console.log('Database initialized successfully');
        } catch (error) {
            console.error('Failed to initialize database:', error);
            throw error;
        }
    }

    private async createTables() {
        if (!this.db) return;

        await this.db.execAsync(`
            CREATE TABLE IF NOT EXISTS favorites (
                id INTEGER PRIMARY KEY,
                addedAt INTEGER
            );
            CREATE TABLE IF NOT EXISTS dhikr_state (
                userId TEXT PRIMARY KEY,
                count INTEGER,
                step INTEGER,
                lastUpdated INTEGER
            );
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT
            );
        `);
    }

    // --- GENERIC HELPERS ---

    getDb() {
        if (!this.db) throw new Error("Database not initialized");
        return this.db;
    }

    // --- FAVORITES ---

    async getFavorites(): Promise<FavoriteItem[]> {
        const db = this.getDb();
        const result = await db.getAllAsync<FavoriteItem>('SELECT * FROM favorites ORDER BY addedAt DESC');
        return result;
    }

    async addFavorite(id: number) {
        const db = this.getDb();
        await db.runAsync('INSERT OR IGNORE INTO favorites (id, addedAt) VALUES (?, ?)', id, Date.now());
    }

    async removeFavorite(id: number) {
        const db = this.getDb();
        await db.runAsync('DELETE FROM favorites WHERE id = ?', id);
    }

    async setFavoritesOrder(newFavorites: number[]) {
        const db = this.getDb();
        // Transaction to rewrite items with new timestamps or just keep them? 
        // For reordering, we might need a separate 'order' column or just rely on addedAt.
        // The current app logic seems to just start with a list.
        // Let's keep it simple: wipe and re-insert if order matters greatly, 
        // OR better: Update addedAt based on index to preserve order.

        // Since sqlite bulk insert is tricky, let's use a transaction
        await db.withTransactionAsync(async () => {
            await db.runAsync('DELETE FROM favorites');
            // Insert in reverse order so latest added is at top? Or just use index as addedAt
            const now = Date.now();
            for (let i = 0; i < newFavorites.length; i++) {
                // Ensure unique timestamps for order
                await db.runAsync('INSERT INTO favorites (id, addedAt) VALUES (?, ?)', newFavorites[i], now - i);
            }
        });
    }

    // --- DHILR ---

    async getDhikrState(userId: string = 'guest'): Promise<DhikrState | null> {
        const db = this.getDb();
        const result = await db.getFirstAsync<DhikrState>('SELECT * FROM dhikr_state WHERE userId = ?', userId);
        return result;
    }

    async saveDhikrState(userId: string = 'guest', count: number, step: number) {
        const db = this.getDb();
        await db.runAsync(
            `INSERT INTO dhikr_state (userId, count, step, lastUpdated) 
             VALUES (?, ?, ?, ?) 
             ON CONFLICT(userId) DO UPDATE SET 
             count = excluded.count, 
             step = excluded.step, 
             lastUpdated = excluded.lastUpdated`,
            userId, count, step, Date.now()
        );
    }

    // --- SETTINGS ---

    async getSetting<T>(key: string, defaultValue: T): Promise<T> {
        const db = this.getDb();
        const result = await db.getFirstAsync<SettingItem>('SELECT value FROM settings WHERE key = ?', key);
        if (result) {
            try {
                return JSON.parse(result.value) as T;
            } catch {
                return defaultValue;
            }
        }
        return defaultValue;
    }

    async saveSetting(key: string, value: any) {
        const db = this.getDb();
        const jsonValue = JSON.stringify(value);
        await db.runAsync(
            `INSERT INTO settings (key, value) 
             VALUES (?, ?) 
             ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
            key, jsonValue
        );
    }

    // --- ACCOUNT ACTIONS ---

    async clearAll() {
        const db = this.getDb();
        await db.execAsync(`
            DELETE FROM favorites;
            DELETE FROM dhikr_state;
            DELETE FROM settings;
        `);
    }
}

export const dbService = new DatabaseService();
