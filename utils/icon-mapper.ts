import { Dumbbell, Heart, Leaf, Sprout, Utensils, WheatOff } from "lucide-react-native";

export const IconMap: Record<string, any> = {
    Utensils,
    Leaf,
    Sprout,
    WheatOff,
    Heart,
    Dumbbell,
};

export const getIconComponent = (iconName: string) => {
    return IconMap[iconName] || Utensils;
};
