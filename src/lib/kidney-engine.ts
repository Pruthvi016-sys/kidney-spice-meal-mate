export type Status = "green" | "yellow" | "red";

export interface Labs {
  stage?: number;
  sodium?: number; // serum mmol/L
  potassium?: number; // serum mmol/L
  phosphorus?: number; // serum mg/dL
  protein?: number; // serum albumin g/dL
}

interface Ingredient {
  id: string;
  name: string;
  hindi: string;
  aliases: string[];
  kind: "grain" | "dal" | "protein" | "veg" | "fruit" | "other";
  serving: string;
  k: number; // mg per serving
  na: number;
  p: number;
  protein: number; // g per serving
  leach?: string; // leaching instructions if potassium can be reduced
  note?: string;
}

const DB: Ingredient[] = [
  { id: "rice", name: "White rice", hindi: "Chawal", aliases: ["rice", "chawal", "white rice"], kind: "grain", serving: "½ cup cooked", k: 30, na: 1, p: 35, protein: 2.2 },
  { id: "atta", name: "Wheat flour (roti)", hindi: "Atta", aliases: ["atta", "wheat", "roti", "chapati", "chapathi"], kind: "grain", serving: "1 roti", k: 75, na: 2, p: 70, protein: 3 },
  { id: "sooji", name: "Semolina", hindi: "Sooji / Rava", aliases: ["sooji", "suji", "rava", "semolina"], kind: "grain", serving: "¼ cup", k: 70, na: 1, p: 55, protein: 4 },
  { id: "moong", name: "Moong dal (split, yellow)", hindi: "Moong dal", aliases: ["moong", "mung", "moong dal", "green gram"], kind: "dal", serving: "2 tbsp dry (25 g)", k: 300, na: 4, p: 95, protein: 6, leach: "Soak 2–3 hours, discard the soaking water, then cook in fresh water and drain the first boil to reduce potassium and phosphorus." },
  { id: "masoor", name: "Masoor dal", hindi: "Masoor dal", aliases: ["masoor", "red lentil"], kind: "dal", serving: "2 tbsp dry (25 g)", k: 170, na: 2, p: 110, protein: 6, leach: "Soak and discard water before cooking; keep to 2 tbsp dry per meal." },
  { id: "paneer", name: "Paneer", hindi: "Paneer", aliases: ["paneer", "cottage cheese"], kind: "protein", serving: "30 g", k: 30, na: 15, p: 140, protein: 5.5, note: "Rich in phosphorus — keep to a small 30 g portion and take with your phosphate binder if prescribed." },
  { id: "egg", name: "Egg white", hindi: "Anda (safed)", aliases: ["egg white", "egg", "anda"], kind: "protein", serving: "2 whites", k: 110, na: 110, p: 10, protein: 7 },
  { id: "chicken", name: "Chicken", hindi: "Murgh", aliases: ["chicken", "murgh"], kind: "protein", serving: "40 g", k: 120, na: 30, p: 90, protein: 11, note: "Boil and discard the water; keep the portion small." },
  { id: "lauki", name: "Bottle gourd", hindi: "Lauki / Dudhi", aliases: ["bottle gourd", "lauki", "dudhi", "ghiya", "sorakaya"], kind: "veg", serving: "½ cup", k: 120, na: 2, p: 10, protein: 0.5 },
  { id: "turai", name: "Ridge gourd", hindi: "Turai / Tori", aliases: ["ridge gourd", "turai", "tori", "beerakaya", "peerkangai"], kind: "veg", serving: "½ cup", k: 110, na: 2, p: 20, protein: 0.6 },
  { id: "tinda", name: "Round gourd", hindi: "Tinda", aliases: ["tinda", "round gourd"], kind: "veg", serving: "½ cup", k: 120, na: 2, p: 15, protein: 0.7 },
  { id: "cabbage", name: "Cabbage", hindi: "Patta gobhi", aliases: ["cabbage", "patta gobhi", "bandh gobhi"], kind: "veg", serving: "½ cup", k: 90, na: 9, p: 12, protein: 0.6 },
  { id: "cucumber", name: "Cucumber", hindi: "Kheera", aliases: ["cucumber", "kheera", "khira"], kind: "veg", serving: "½ cup", k: 75, na: 1, p: 12, protein: 0.3 },
  { id: "onion", name: "Onion", hindi: "Pyaz", aliases: ["onion", "pyaz", "pyaaz", "kanda"], kind: "veg", serving: "¼ cup", k: 60, na: 2, p: 12, protein: 0.4 },
  { id: "capsicum", name: "Capsicum", hindi: "Shimla mirch", aliases: ["capsicum", "shimla mirch", "bell pepper"], kind: "veg", serving: "½ cup", k: 130, na: 2, p: 15, protein: 0.6 },
  { id: "garlic", name: "Garlic & ginger", hindi: "Lehsun / Adrak", aliases: ["garlic", "lehsun", "ginger", "adrak"], kind: "other", serving: "1 tsp", k: 15, na: 1, p: 5, protein: 0.2 },
  { id: "carrot", name: "Carrot", hindi: "Gajar", aliases: ["carrot", "gajar"], kind: "veg", serving: "½ cup", k: 200, na: 40, p: 20, protein: 0.5, leach: "Peel, slice thin, soak in warm water 2 hours and boil in plenty of water; discard the water." },
  { id: "cauliflower", name: "Cauliflower", hindi: "Phool gobhi", aliases: ["cauliflower", "phool gobhi", "gobi", "gobhi"], kind: "veg", serving: "½ cup", k: 175, na: 15, p: 25, protein: 1, leach: "Cut into small florets and boil in plenty of water for 5 minutes; discard the water before cooking." },
  { id: "tomato", name: "Tomato", hindi: "Tamatar", aliases: ["tomato", "tamatar"], kind: "veg", serving: "½ medium", k: 150, na: 3, p: 15, protein: 0.5, note: "Use only half a tomato for flavour; skip tomato purée and ketchup." },
  { id: "potato", name: "Potato", hindi: "Aloo", aliases: ["potato", "aloo", "alu", "batata"], kind: "veg", serving: "½ cup", k: 330, na: 5, p: 40, protein: 1.5, leach: "Peel, dice into small cubes, soak in warm water 2–4 hours, then double-boil: boil 5 minutes, drain, boil again in fresh water and drain before cooking. This removes up to half the potassium." },
  { id: "spinach", name: "Spinach", hindi: "Palak", aliases: ["spinach", "palak"], kind: "veg", serving: "½ cup cooked", k: 420, na: 60, p: 50, protein: 2.7, leach: "Chop, blanch in plenty of boiling water for 3 minutes and discard the water; keep the portion very small." },
  { id: "brinjal", name: "Brinjal", hindi: "Baingan", aliases: ["brinjal", "baingan", "eggplant", "vankaya"], kind: "veg", serving: "½ cup", k: 120, na: 1, p: 12, protein: 0.4 },
  { id: "bhindi", name: "Okra", hindi: "Bhindi", aliases: ["okra", "bhindi", "ladies finger", "lady finger"], kind: "veg", serving: "½ cup", k: 135, na: 5, p: 30, protein: 1.5 },
  { id: "drumstick", name: "Drumstick", hindi: "Sahjan", aliases: ["drumstick", "sahjan", "moringa"], kind: "veg", serving: "½ cup", k: 230, na: 25, p: 30, protein: 1.5, leach: "Cut into pieces and boil in plenty of water; discard the water." },
  { id: "apple", name: "Apple", hindi: "Seb", aliases: ["apple", "seb", "saib"], kind: "fruit", serving: "1 small", k: 150, na: 1, p: 15, protein: 0.3 },
  { id: "papaya", name: "Papaya", hindi: "Papita", aliases: ["papaya", "papita"], kind: "fruit", serving: "½ cup", k: 130, na: 6, p: 7, protein: 0.3 },
  { id: "guava", name: "Guava", hindi: "Amrood", aliases: ["guava", "amrood", "amrud"], kind: "fruit", serving: "1 small", k: 230, na: 1, p: 22, protein: 1.4 },
  { id: "banana", name: "Banana", hindi: "Kela", aliases: ["banana", "kela"], kind: "fruit", serving: "1 medium", k: 420, na: 1, p: 26, protein: 1.3 },
  { id: "orange", name: "Orange", hindi: "Santra", aliases: ["orange", "santra", "mosambi"], kind: "fruit", serving: "1 medium", k: 240, na: 0, p: 18, protein: 1.2 },
  { id: "coconutwater", name: "Coconut water", hindi: "Nariyal pani", aliases: ["coconut water", "nariyal pani", "tender coconut"], kind: "other", serving: "1 glass", k: 600, na: 250, p: 48, protein: 1.7 },
  { id: "dates", name: "Dates", hindi: "Khajur", aliases: ["dates", "khajur"], kind: "fruit", serving: "3 dates", k: 500, na: 1, p: 45, protein: 1.8 },
  { id: "pickle", name: "Pickle / papad", hindi: "Achaar / Papad", aliases: ["pickle", "achaar", "achar", "papad"], kind: "other", serving: "1 tbsp", k: 60, na: 800, p: 10, protein: 0.3 },
  { id: "curd", name: "Curd", hindi: "Dahi", aliases: ["curd", "dahi", "yogurt", "yoghurt"], kind: "protein", serving: "¼ cup", k: 140, na: 30, p: 90, protein: 2.5 },
];

export interface Classified {
  id: string;
  name: string;
  hindi: string;
  serving: string;
  status: Status;
  reasons: string[];
  tip?: string;
}

const NUMS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, i: 1, ii: 2, iii: 3, iv: 4, v: 5 };

function num(text: string, words: string): number | undefined {
  const m = text.match(new RegExp(`(?:${words})\\D{0,15}?(\\d+(?:\\.\\d+)?)`, "i"));
  return m?.[1] ? parseFloat(m[1]) : undefined;
}

export function parseLabs(text: string): Labs {
  const labs: Labs = {};
  const s = text.match(/stage\s*(\d|one|two|three|four|five|iv|iii|ii|v|i)\b/i);
  if (s?.[1]) {
    const v = s[1].toLowerCase();
    const n = /^\d$/.test(v) ? parseInt(v, 10) : NUMS[v];
    if (n) labs.stage = n;
  }
  const na = num(text, "sodium");
  const k = num(text, "potassium");
  const p = num(text, "phosphorus|phosphate");
  const pr = num(text, "protein|albumin");
  if (na !== undefined) labs.sodium = na;
  if (k !== undefined) labs.potassium = k;
  if (p !== undefined) labs.phosphorus = p;
  if (pr !== undefined) labs.protein = pr;
  return labs;
}

export function findIngredients(text: string): Ingredient[] {
  const t = ` ${text.toLowerCase().replace(/[^a-z\s]/g, " ")} `;
  return DB.filter((i) => i.aliases.some((a) => t.includes(` ${a} `)));
}

export function classify(item: Ingredient, labs: Labs): Classified {
  const kHigh = (labs.potassium ?? 0) > 5.0;
  const kVeryHigh = (labs.potassium ?? 0) >= 6.0;
  const pHigh = (labs.phosphorus ?? 0) > 4.5;
  const naHigh = (labs.sodium ?? 0) > 145;
  const late = (labs.stage ?? 0) >= 4;
  const reasons: string[] = [];
  let status: Status = "green";
  const bump = (s: Status) => {
    const order: Status[] = ["green", "yellow", "red"];
    if (order.indexOf(s) > order.indexOf(status)) status = s;
  };

  // Potassium
  if (item.k >= 400) {
    if (item.leach && !kVeryHigh && item.id === "potato") {
      bump("yellow");
      reasons.push(`High potassium (~${item.k} mg) — must be leached before cooking.`);
    } else if (kHigh || late) {
      bump("red");
      reasons.push(`Very high potassium (~${item.k} mg per serving) and your potassium is ${labs.potassium ?? "high"}.`);
    } else {
      bump("yellow");
      reasons.push(`High potassium (~${item.k} mg per serving).`);
    }
  } else if (item.k >= 200) {
    if (kVeryHigh && !item.leach) {
      bump("red");
      reasons.push(`Moderate-high potassium (~${item.k} mg) is unsafe at potassium ${labs.potassium}.`);
    } else {
      bump("yellow");
      reasons.push(`Moderate potassium (~${item.k} mg per serving).`);
    }
  } else if (item.k > 150 && kHigh) {
    bump("yellow");
    reasons.push(`Medium potassium (~${item.k} mg) — limit the portion.`);
  }

  // Phosphorus
  if (item.p >= 90) {
    bump("yellow");
    reasons.push(`Phosphorus ~${item.p} mg per serving${pHigh ? ` and your phosphorus is ${labs.phosphorus}` : ""}.`);
  }

  // Sodium
  if (item.na >= 300) {
    bump("red");
    reasons.push(`Very high sodium (~${item.na} mg) — raises BP and fluid retention.`);
  } else if (item.na >= 100 && naHigh) {
    bump("yellow");
    reasons.push(`Contains sodium (~${item.na} mg).`);
  }

  if ((status as Status) === "green") reasons.push(`Low in potassium, phosphorus and sodium for a ${item.serving} portion.`);

  const out: Classified = { id: item.id, name: item.name, hindi: item.hindi, serving: item.serving, status, reasons };
  const tip = (status as Status) === "yellow" ? [item.leach, item.note].filter(Boolean).join(" ") : undefined;
  if (tip) out.tip = tip;
  return out;
}

export interface Recipe {
  title: string;
  servings: number;
  ingredients: string[];
  steps: string[];
  perServing: { sodium: number; potassium: number; phosphorus: number; protein: number };
}

export function buildRecipe(items: Classified[]): Recipe | null {
  const usable = items.filter((c) => c.status !== "red");
  if (usable.length === 0) return null;
  const byId = new Map(DB.map((d) => [d.id, d]));
  const ing = usable.map((c) => byId.get(c.id)).filter((d): d is Ingredient => !!d);
  const grain = ing.find((i) => i.kind === "grain") ?? byId.get("rice")!;
  const dal = ing.find((i) => i.kind === "dal");
  const protein = ing.find((i) => i.kind === "protein");
  const veg = ing.filter((i) => i.kind === "veg").slice(0, 3);
  const fruit = ing.find((i) => i.kind === "fruit");
  const aromatics = ing.filter((i) => i.kind === "other");

  const parts = [grain, dal, protein, ...veg, ...aromatics].filter((x): x is Ingredient => !!x);
  const vegName = veg.map((v) => v.hindi.split(" /")[0]).join("-");
  let title: string;
  if (dal && grain.id === "rice") title = `${vegName ? vegName + " " : ""}Moong Khichdi`.replace("Moong", dal.id === "moong" ? "Moong" : "Masoor");
  else if (protein) title = `${vegName ? vegName + " " : ""}${protein.hindi.split(" ")[0]} Sabzi with ${grain.id === "atta" ? "Phulka" : grain.hindi.split(" ")[0]}`;
  else title = `${vegName || "Mixed"} Sabzi with ${grain.id === "atta" ? "Phulka" : grain.hindi.split(" ")[0]}`;

  const steps: string[] = [];
  const leached = parts.filter((p) => p.leach && usable.find((u) => u.id === p.id)?.status === "yellow");
  leached.forEach((p) => steps.push(`Prepare ${p.name.toLowerCase()}: ${p.leach}`));
  veg.filter((v) => !v.leach).forEach((v) => steps.push(`Peel and chop the ${v.name.toLowerCase()} into small pieces.`));
  steps.push("Heat 1 tsp oil in a pressure cooker or kadhai. Add ½ tsp cumin (jeera), a pinch of hing and turmeric." + (aromatics.length ? " Add the chopped onion, ginger and garlic and sauté until soft." : ""));
  if (dal && grain.id === "rice") {
    steps.push(`Add the washed rice, the soaked and drained ${dal.name.toLowerCase()} and the vegetables. Add 3 cups fresh water.`);
    steps.push("Pressure-cook for 3 whistles, until soft and porridge-like.");
  } else {
    steps.push("Add the vegetables" + (protein ? ` and ${protein.name.toLowerCase()}` : "") + " with ¼ cup water. Cover and cook on low heat for 8–10 minutes until tender.");
    steps.push(grain.id === "atta" ? "Make small, thin phulkas without salt or ghee." : `Cook the ${grain.name.toLowerCase()} separately in plenty of water and drain the excess.`);
  }
  steps.push("Do not add salt, stock cubes or masala mixes. Finish with fresh coriander, a squeeze of lemon and black pepper for flavour.");
  if (fruit) steps.push(`Serve with a small portion (${fruit.serving}) of ${fruit.name.toLowerCase()} as dessert.`);

  const all = fruit ? [...parts, fruit] : parts;
  const per = all.reduce(
    (a, i) => {
      const factor = i.leach ? 0.5 : 1; // leaching removes roughly half the potassium
      return { sodium: a.sodium + i.na, potassium: a.potassium + i.k * factor, phosphorus: a.phosphorus + i.p, protein: a.protein + i.protein };
    },
    { sodium: 0, potassium: 0, phosphorus: 0, protein: 0 },
  );
  return {
    title,
    servings: 2,
    ingredients: all.map((i) => `${i.name} (${i.hindi}) — ${i.serving} per person`),
    steps,
    perServing: {
      sodium: Math.round(per.sodium + 50),
      potassium: Math.round(per.potassium),
      phosphorus: Math.round(per.phosphorus),
      protein: Math.round(per.protein * 10) / 10,
    },
  };
}

export function analyze(text: string) {
  const labs = parseLabs(text);
  const results = findIngredients(text).map((i) => classify(i, labs));
  return { labs, results, recipe: buildRecipe(results) };
}

export const SAMPLE_TEXT =
  "I have stage 4 CKD. My sodium is 138, potassium is 5.9, phosphorus is 5.2 and protein albumin is 3.4. In my kitchen I have potato, spinach, tomato, lauki, ridge gourd, moong dal, paneer, rice, apple and banana.";
