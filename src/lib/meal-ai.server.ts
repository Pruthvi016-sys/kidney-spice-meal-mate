import { generateResponse } from "@lovable.dev/ai-gateway";
import type { Classified, Labs, Recipe } from "./kidney-engine";

const num = { type: ["number", "null"] };
const schema = {
  type: "object",
  additionalProperties: false,
  required: ["labs", "results", "recipe"],
  properties: {
    labs: {
      type: "object",
      additionalProperties: false,
      required: ["stage", "sodium", "potassium", "phosphorus", "protein"],
      properties: { stage: num, sodium: num, potassium: num, phosphorus: num, protein: num },
    },
    results: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "name", "hindi", "serving", "status", "reasons", "tip"],
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          hindi: { type: "string" },
          serving: { type: "string" },
          status: { type: "string", enum: ["green", "yellow", "red"] },
          reasons: { type: "array", items: { type: "string" } },
          tip: { type: ["string", "null"] },
        },
      },
    },
    recipe: {
      type: ["object", "null"],
      additionalProperties: false,
      required: ["title", "servings", "ingredients", "steps", "perServing"],
      properties: {
        title: { type: "string" },
        servings: { type: "number" },
        ingredients: { type: "array", items: { type: "string" } },
        steps: { type: "array", items: { type: "string" } },
        perServing: {
          type: "object",
          additionalProperties: false,
          required: ["sodium", "potassium", "phosphorus", "protein"],
          properties: { sodium: { type: "number" }, potassium: { type: "number" }, phosphorus: { type: "number" }, protein: { type: "number" } },
        },
      },
    },
  },
};

const INSTRUCTIONS = `You are a renal dietitian assistant for Chronic Kidney Disease patients in India.
The user speaks or types (in any language or mix, e.g. Hindi, Telugu, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Urdu, English, or transliterated) their CKD stage, serum lab values and the raw kitchen ingredients they have.
1. Extract labs: stage (1-5), sodium (mmol/L), potassium (mmol/L), phosphorus (mg/dL), protein (serum albumin g/dL). Use null when not given.
2. Identify EVERY food ingredient mentioned (any vegetable, leafy green, dal, grain, fruit, dairy, meat, spice, packaged food). Classify each for this patient:
 - green: safe in a normal portion.
 - yellow: use with caution; tip MUST give specific Indian kitchen leaching/portion instructions (peel, dice small, soak in warm water 2-4 h, double-boil and discard water, soak dal and discard water, small portion, etc.).
 - red: strictly avoid given their potassium/sodium/phosphorus (e.g. high-potassium items when K>5.0, pickles/papad/salted snacks, coconut water, dark colas, processed foods).
 Potato should be yellow with double-boiling leaching unless potassium >= 6.0. Reasons must mention approximate mg per serving.
 "id" is a short lowercase English slug. "name" is the ingredient name in the output language; "hindi" is its common Indian name (in Latin script).
3. Create one complete home-cooked Indian recipe using ONLY green and yellow ingredients (rice/roti may be added as a staple), no added salt, with leaching steps first; estimate per-serving sodium, potassium, phosphorus (mg) and protein (g) after leaching. recipe is null only when no ingredient was found.
Write all human-readable text (name, serving, reasons, tip, recipe) in the OUTPUT LANGUAGE given by the user message. Keep numbers as digits.`;

export interface AiAnalysis {
  labs: Labs;
  results: Classified[];
  recipe: Recipe | null;
}

export async function analyzeWithAi(text: string, language: string): Promise<AiAnalysis> {
  const res = await generateResponse({
    model: "openai/gpt-6.1-sol",
    instructions: INSTRUCTIONS,
    input: [{ role: "user", content: `OUTPUT LANGUAGE: ${language}\n\nPatient said:\n${text}` }],
    text: { format: { type: "json_schema", name: "meal_analysis", schema, strict: true } },
  });
  let raw = "";
  for (const item of res.output ?? []) {
    if (item.type === "message") for (const c of item.content) if (c.type === "output_text") raw += c.text;
  }
  const parsed = JSON.parse(raw) as {
    labs: Record<keyof Labs, number | null>;
    results: (Omit<Classified, "tip"> & { tip: string | null })[];
    recipe: Recipe | null;
  };
  const labs: Labs = {};
  for (const k of ["stage", "sodium", "potassium", "phosphorus", "protein"] as const) {
    const v = parsed.labs[k];
    if (typeof v === "number") labs[k] = v;
  }
  const results: Classified[] = parsed.results.map(({ tip, ...r }) => (tip ? { ...r, tip } : r));
  return { labs, results, recipe: parsed.recipe };
}
