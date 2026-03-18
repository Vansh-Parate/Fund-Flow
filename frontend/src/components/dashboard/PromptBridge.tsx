"use client";

import { useEffect } from "react";

export function PromptBridge() {
  useEffect(() => {
    globalThis.sendPrompt = (prompt: string) => {
      // Hackathon stub: in Cursor prototypes this would message an AI agent.
      // Here we just log so the UI spec's onClick strings are still exercised.
      // You can replace this with a real integration later.
      // eslint-disable-next-line no-console
      console.log("[sendPrompt]", prompt);
    };
  }, []);

  return null;
}

