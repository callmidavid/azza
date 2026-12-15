"use client";

import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { playHover, playPop, playTap } from "@/lib/sound";

function SoundFeedbackListener() {
  useEffect(() => {
    function getInteractive(target: EventTarget | null): Element | null {
      if (!(target instanceof Element)) return null;
      return target.closest('button, a, [role="button"], summary, [data-sound]');
    }

    function handlePointerDown(event: PointerEvent) {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const interactive = getInteractive(event.target);
      if (!interactive) return;

      if (interactive instanceof HTMLButtonElement && interactive.disabled) return;
      if (interactive.getAttribute("aria-disabled") === "true") return;

      const mode = interactive.getAttribute("data-sound");
      if (mode === "none") return;
      if (mode === "pop") {
        playPop();
        return;
      }
      playTap();
    }

    function handlePointerOver(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      const interactive = getInteractive(event.target);
      if (!interactive || interactive.getAttribute("data-sound") !== "hover") return;
      if (event.relatedTarget instanceof Node && interactive.contains(event.relatedTarget)) return;
      playHover();
    }

    document.addEventListener("pointerdown", handlePointerDown, { passive: true });
    document.addEventListener("pointerover", handlePointerOver, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("pointerover", handlePointerOver);
    };
  }, []);

  return null;
}

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <SoundFeedbackListener />
      {children}
    </MotionConfig>
  );
}
