import { db } from "@/firebaseConfig";
import { doc, getDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import { getIconComponent } from "../utils/icon-mapper";

// Default Data (Fallback)
const DEFAULT_DIET_STYLES = [
    { id: 'all', label: 'Hepçil', iconName: 'Utensils' },
    { id: 'vegetarian', label: 'Vejetaryen', iconName: 'Leaf' },
    { id: 'vegan', label: 'Vegan', iconName: 'Sprout' },
    { id: 'gluten-free', label: 'Glutensiz', iconName: 'WheatOff' },
    { id: 'diabetic', label: 'Diyabetik Dostu', iconName: 'Heart' },
    { id: 'low-calorie', label: 'Düşük Kalorili', iconName: 'Dumbbell' },
];

const DEFAULT_ALLERGIES = [
    { id: 'nuts', label: 'Kuruyemiş' },
    { id: 'dairy', label: 'Süt Ürünleri' },
    { id: 'seafood', label: 'Deniz Ürünleri' },
    { id: 'soy', label: 'Soya' },
    { id: 'egg', label: 'Yumurta' },
    { id: 'mustard', label: 'Hardal' },
];

export function useNutritionConfig() {
    const [dietStyles, setDietStyles] = useState(DEFAULT_DIET_STYLES.map(d => ({ ...d, icon: getIconComponent(d.iconName) })));
    const [allergies, setAllergies] = useState(DEFAULT_ALLERGIES);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const docRef = doc(db, "app_config", "nutrition");
                const docSnap = await getDoc(docRef);

                if (docSnap.exists()) {
                    const data = docSnap.data();
                    if (data.dietStyles && Array.isArray(data.dietStyles)) {
                        setDietStyles(data.dietStyles.map((d: any) => ({
                            ...d,
                            icon: getIconComponent(d.iconName)
                        })).sort((a: any, b: any) => (a.order || 0) - (b.order || 0)));
                    }
                    if (data.allergies && Array.isArray(data.allergies)) {
                        setAllergies(data.allergies.sort((a: any, b: any) => (a.order || 0) - (b.order || 0)));
                    }
                }
            } catch (error) {
                console.warn("Could not fetch nutrition config, using defaults:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchConfig();
    }, []);

    return { dietStyles, allergies, loading };
}
