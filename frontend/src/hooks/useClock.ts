import { useEffect, useState } from "react";

export function useClock() {
  const [clockTime, setClockTime] = useState<string>("");

  useEffect(() => {
    const tick = () =>
      setClockTime(new Date().toLocaleTimeString("en-IN", { hour12: false }));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  return clockTime;
}

