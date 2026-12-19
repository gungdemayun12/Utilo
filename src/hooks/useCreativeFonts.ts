import { useEffect, useState } from "react";
import { ensureAllCreativeFonts } from "../lib/image/creative";

export function useCreativeFonts(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    void ensureAllCreativeFonts().then(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  return ready;
}
