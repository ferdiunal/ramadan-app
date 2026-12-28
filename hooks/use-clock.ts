import { useEffect, useState } from "react";
import { AppState } from "react-native";

export function useClock(intervalMs = 1000) {
    const [now, setNow] = useState(() => new Date());
    useEffect(() => {
        const refresh = () => setNow(new Date());
        const timer = setInterval(refresh, intervalMs);
        const listener = AppState.addEventListener("change", state => {
            if (state === "active") refresh();
        });
        return () => {
            clearInterval(timer);
            listener.remove();
        };
    }, [intervalMs]);
    return now;
}

export function useToday() {
    const now = useClock(30000);
    return new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
}
