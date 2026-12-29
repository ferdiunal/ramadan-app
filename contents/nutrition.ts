import { Dumbbell, Heart, Leaf, Sprout, Utensils, WheatOff } from "lucide-react-native";

export const DIET_STYLES = [
    { id: "all", label: "Hepçil", icon: Utensils },
    { id: "vegetarian", label: "Vejetaryen", icon: Leaf },
    { id: "vegan", label: "Vegan", icon: Sprout },
    { id: "gluten-free", label: "Glutensiz", icon: WheatOff },
    { id: "diabetic", label: "Diyabetik Dostu", icon: Heart },
    { id: "low-calorie", label: "Düşük Kalorili", icon: Dumbbell },
];

export const ALLERGIES = [
    { id: "nuts", label: "Kuruyemiş" },
    { id: "dairy", label: "Süt Ürünleri" },
    { id: "seafood", label: "Deniz Ürünleri" },
    { id: "soy", label: "Soya" },
    { id: "egg", label: "Yumurta" },
    { id: "mustard", label: "Hardal" },
];
