import { Text, TouchableOpacity, TouchableOpacityProps } from "react-native";

interface ButtonProps extends TouchableOpacityProps {
    variant?: "primary" | "secondary" | "outline";
    size?: "sm" | "md" | "lg";
    label: string;
}

export const Button = ({ variant = "primary", size = "md", label, className, ...props }: ButtonProps) => {
    const baseStyle = "flex-row items-center justify-center rounded-xl";

    const variants = {
        primary: "bg-accent", // Gold
        secondary: "bg-secondary", // Dark Blue/Gray
        outline: "border border-accent bg-transparent",
    };

    const textVariants = {
        primary: "text-primary font-bold", // Dark text on Gold
        secondary: "text-white font-semibold",
        outline: "text-accent font-semibold",
    };

    const sizes = {
        sm: "px-4 py-2",
        md: "px-6 py-3",
        lg: "px-8 py-4 w-full",
    };

    return (
        <TouchableOpacity
            className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${className}`}
            activeOpacity={0.8}
            {...props}
        >
            <Text className={`${textVariants[variant]} text-center`}>{label}</Text>
        </TouchableOpacity>
    );
};
