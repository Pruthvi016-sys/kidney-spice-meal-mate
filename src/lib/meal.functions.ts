import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { analyzeWithAi } from "./meal-ai.server";

export const analyzeMeal = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ text: z.string().min(1).max(4000), language: z.string().max(40) }).parse(d))
  .handler(async ({ data }) => {
    try {
      return { ok: true as const, ...(await analyzeWithAi(data.text, data.language)) };
    } catch (e) {
      console.error("meal analysis failed", e);
      return { ok: false as const };
    }
  });
