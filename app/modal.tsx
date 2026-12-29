import { saveDietaryPreferences } from "@/services/dietary";
import { useAuth } from "@/context/AuthContext";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Check } from "lucide-react-native";
import { useState } from "react";
import { Text, TouchableOpacity, View } from "react-native";
import { Button } from "../components/ui/Button";

const DIET_OPTIONS = [
  { id: "all", label: "Normal (Her Şey)" },
  { id: "vegan", label: "Vegan" },
  { id: "gluten-free", label: "Glutensiz" },
  { id: "vegetarian", label: "Vejetaryen" },
];

export default function ModalScreen() {
  const [selectedDiet, setSelectedDiet] = useState("all");

  const { user } = useAuth();
  const handleSave = async () => {
    await saveDietaryPreferences(user?.uid, selectedDiet, []);
    router.replace("/(tabs)/home");
  };

  return (
    <View className="flex-1 bg-primary items-center justify-center p-6">
      <StatusBar style="light" />
      <View className="w-full max-w-sm">
        <Text className="text-3xl font-serif font-bold text-white text-center mb-2">
          Beslenme Tercihiniz
        </Text>
        <Text className="text-gray-400 text-center mb-8">
          Size en uygun iftar ve sahur menülerini hazırlayabilmemiz için seçiminizi yapın.
        </Text>

        <View className="space-y-4 gap-4 mb-8">
          {DIET_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.id}
              onPress={() => setSelectedDiet(option.id)}
              className={`flex-row items-center justify-between p-4 rounded-xl border ${selectedDiet === option.id
                  ? "border-accent bg-accent/10"
                  : "border-white/10 bg-secondary"
                }`}
            >
              <Text
                className={`text-lg font-medium ${selectedDiet === option.id ? "text-accent" : "text-white"
                  }`}
              >
                {option.label}
              </Text>
              {selectedDiet === option.id && <Check size={20} color="#D4AF37" />}
            </TouchableOpacity>
          ))}
        </View>

        <Button label="Tamamla" onPress={handleSave} size="lg" />
      </View>
    </View>
  );
}
