import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { analyzeMeal } from "../lib/meal.functions";
import { analyze, SAMPLE_TEXT, type Classified, type Status } from "../lib/kidney-engine";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Kidney Meal Mate — Speak your labs, get a kidney-safe Indian meal" },
      { name: "description", content: "Voice-first helper for CKD patients in India: speak your labs and ingredients to get safe, caution and avoid lists plus a kidney-friendly recipe." },
      { property: "og:title", content: "Kidney Meal Mate" },
      { property: "og:description", content: "Speak your CKD labs and kitchen ingredients to get a kidney-safe Indian meal." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Result = Pick<ReturnType<typeof analyze>, "labs" | "results" | "recipe">;

const LANGS = [
  { code: "en-IN", label: "English" },
  { code: "hi-IN", label: "हिन्दी (Hindi)" },
  { code: "te-IN", label: "తెలుగు (Telugu)" },
  { code: "ta-IN", label: "தமிழ் (Tamil)" },
  { code: "kn-IN", label: "ಕನ್ನಡ (Kannada)" },
  { code: "ml-IN", label: "മലയാളം (Malayalam)" },
  { code: "mr-IN", label: "मराठी (Marathi)" },
  { code: "bn-IN", label: "বাংলা (Bengali)" },
  { code: "gu-IN", label: "ગુજરાતી (Gujarati)" },
  { code: "pa-IN", label: "ਪੰਜਾਬੀ (Punjabi)" },
  { code: "or-IN", label: "ଓଡ଼ିଆ (Odia)" },
  { code: "ur-IN", label: "اردو (Urdu)" },
];

interface SpeechRec {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
}

const SECTIONS: { status: Status; title: string; subtitle: string; box: string; badge: string }[] = [
  { status: "green", title: "Safe to Use", subtitle: "Green", box: "border-safe bg-safe-soft", badge: "bg-safe text-primary-foreground" },
  { status: "yellow", title: "Use with Caution", subtitle: "Yellow", box: "border-caution bg-caution-soft", badge: "bg-caution text-primary-foreground" },
  { status: "red", title: "Strictly Avoid", subtitle: "Red", box: "border-danger bg-danger-soft", badge: "bg-danger text-primary-foreground" },
];

function MicIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8" />
    </svg>
  );
}

function SpeakerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M11 5 6 9H2v6h4l5 4V5zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
    </svg>
  );
}

function Index() {
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(true);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const recRef = useRef<SpeechRec | null>(null);
  const baseRef = useRef("");
  const resultsRef = useRef<HTMLDivElement>(null);
  const [lang, setLang] = useState("en-IN");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");
  const analyzeFn = useServerFn(analyzeMeal);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    setSupported(!!(w.SpeechRecognition ?? w.webkitSpeechRecognition));
    return () => {
      recRef.current?.stop();
      window.speechSynthesis?.cancel();
    };
  }, []);

  async function run(input: string) {
    setLoading(true);
    setNotice("");
    const language = LANGS.find((l) => l.code === lang)?.label ?? "English";
    let r: Result;
    try {
      const res = await analyzeFn({ data: { text: input, language } });
      if (res.ok) r = { labs: res.labs, results: res.results, recipe: res.recipe };
      else throw new Error("ai failed");
    } catch {
      r = analyze(input);
      setNotice("Smart analysis is unavailable right now, so I used the basic offline list (English only, common ingredients).");
    }
    setLoading(false);
    setResult(r);
    setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  function toggleMic() {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      setSupported(false);
      return;
    }
    const rec = new Ctor();
    rec.lang = lang;
    rec.continuous = true;
    rec.interimResults = true;
    baseRef.current = text ? text.trim() + " " : "";
    rec.onresult = (e) => {
      let finalText = "";
      let interim = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i];
        const t = res?.[0]?.transcript ?? "";
        if (res?.isFinal) finalText += t + " ";
        else interim += t;
      }
      setText(baseRef.current + finalText + interim);
    };
    rec.onerror = (e) => setError(e.error === "not-allowed" ? "Microphone permission was blocked. Please allow it in your browser, or type below." : "Couldn't hear clearly. Please try again or type below.");
    rec.onend = () => setListening(false);
    setError("");
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  function readAloud() {
    if (!result) return;
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const say = (list: Classified[], label: string) =>
      list.length ? `${label}: ${list.map((c) => c.name + (c.tip ? `. ${c.tip}` : "")).join(". ")}.` : "";
    const g = result.results.filter((r) => r.status === "green");
    const y = result.results.filter((r) => r.status === "yellow");
    const red = result.results.filter((r) => r.status === "red");
    const rec = result.recipe;
    const msg = [
      say(red, "Strictly avoid"),
      say(y, "Use with caution"),
      say(g, "Safe to use"),
      rec ? `Today's recipe: ${rec.title}. Steps: ${rec.steps.map((s, i) => `Step ${i + 1}. ${s}`).join(" ")}` : "",
    ].join(" ");
    const u = new SpeechSynthesisUtterance(msg);
    u.lang = lang;
    const voice = synth.getVoices().find((v) => v.lang.replace("_", "-").startsWith(lang.slice(0, 2)));
    if (voice) u.voice = voice;
    u.rate = 0.9;
    u.onend = () => setSpeaking(false);
    synth.cancel();
    synth.speak(u);
    setSpeaking(true);
  }

  const labs = result?.labs;

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-5 py-4">
          <div className="grid size-11 place-items-center rounded-full bg-gradient-primary text-primary-foreground font-display text-xl font-bold">K</div>
          <div>
            <p className="font-display text-xl font-bold text-foreground">Kidney Meal Mate</p>
            <p className="text-sm text-muted-foreground">Kidney-safe Indian cooking, by voice</p>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-5 pb-16">
        <section className="py-10 text-center">
          <h1 className="font-display text-3xl font-bold leading-tight text-foreground sm:text-4xl">
            Speak your labs and ingredients.
            <br />
            <span className="text-primary">Get a kidney-safe meal.</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-lg text-muted-foreground">
            Say your CKD stage, your sodium, potassium, phosphorus and protein values, and what vegetables, dals and fruits you have at home.
          </p>

          <div className="mx-auto mt-6 max-w-xs text-left">
            <label htmlFor="lang" className="text-base font-bold text-foreground">
              Language / भाषा
            </label>
            <select
              id="lang"
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="mt-1 w-full rounded-2xl border-2 border-input bg-card p-3 text-lg text-foreground"
            >
              {LANGS.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={toggleMic}
            aria-pressed={listening}
            className={`relative mx-auto mt-8 flex size-52 flex-col items-center justify-center gap-2 rounded-full bg-gradient-primary text-primary-foreground shadow-glow transition-transform hover:scale-105 focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-ring ${listening ? "animate-pulse" : ""}`}
          >
            <MicIcon className="size-16" />
            <span className="px-6 text-base font-bold leading-snug">{listening ? "Listening… Tap to Stop" : "Tap to Speak Your Labs & Ingredients"}</span>
          </button>
          {!supported && <p className="mt-4 text-base text-muted-foreground">Voice input isn't available in this browser (try Chrome). You can type below instead.</p>}
          {error && <p className="mt-4 text-base text-destructive">{error}</p>}

          <button
            onClick={() => {
              setText(SAMPLE_TEXT);
              void run(SAMPLE_TEXT);
            }}
            disabled={loading}
            className="mt-6 rounded-full border-2 border-primary disabled:opacity-50 bg-card px-6 py-3 text-base font-bold text-primary transition-colors hover:bg-secondary"
          >
            Try Sample Patient: Stage 4 CKD, High Potassium
          </button>
        </section>

        <section className="rounded-3xl border border-border bg-card p-5 sm:p-6">
          <label htmlFor="speech" className="font-display text-lg font-bold text-foreground">
            What you said (you can edit)
          </label>
          <textarea
            id="speech"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={5}
            placeholder="Any language, any vegetable — e.g. Stage 3 CKD, potassium 5.4, sodium 140, phosphorus 4.8. I have lauki, moong dal, rice, onion and potato."
            className="mt-3 w-full rounded-2xl border-2 border-input bg-background p-4 text-lg text-foreground outline-hidden focus:border-primary"
          />
          <button
            onClick={() => void run(text)}
            disabled={!text.trim() || loading}
            className="mt-4 w-full rounded-2xl bg-primary py-4 text-lg font-bold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            {loading ? "Analyzing…" : "Analyze My Meal"}
          </button>
          {notice && <p className="mt-3 text-base text-muted-foreground">{notice}</p>}
        </section>

        {result && (
          <div ref={resultsRef} className="scroll-mt-6 pt-10">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
              <h2 className="font-display text-2xl font-bold text-foreground">Your results</h2>
              <button
                onClick={readAloud}
                className="flex shrink-0 items-center gap-2 rounded-full bg-primary px-5 py-3 text-base font-bold text-primary-foreground hover:opacity-90"
              >
                <SpeakerIcon className="size-6" />
                {speaking ? "Stop" : "Read Aloud"}
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
              {[
                ["CKD Stage", labs?.stage, ""],
                ["Sodium", labs?.sodium, "mmol/L"],
                ["Potassium", labs?.potassium, "mmol/L"],
                ["Phosphorus", labs?.phosphorus, "mg/dL"],
                ["Protein", labs?.protein, "g/dL"],
              ].map(([label, v, unit]) => (
                <div key={String(label)} className="rounded-2xl border border-border bg-card p-3 text-center">
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="font-display text-2xl font-bold text-foreground">{v ?? "—"}</p>
                  {unit && <p className="text-xs text-muted-foreground">{unit}</p>}
                </div>
              ))}
            </div>

            {result.results.length === 0 ? (
              <p className="mt-6 rounded-2xl bg-muted p-5 text-lg text-foreground">
                I couldn't recognise any ingredients. Try names like lauki, potato, moong dal, paneer, rice or apple.
              </p>
            ) : (
              <div className="mt-6 space-y-5">
                {SECTIONS.map((s) => {
                  const list = result.results.filter((r) => r.status === s.status);
                  if (!list.length) return null;
                  return (
                    <section key={s.status} className={`rounded-3xl border-2 p-5 ${s.box}`}>
                      <div className="flex items-center gap-3">
                        <span className={`rounded-full px-3 py-1 text-sm font-bold uppercase ${s.badge}`}>{s.subtitle}</span>
                        <h3 className="font-display text-xl font-bold text-foreground">{s.title}</h3>
                      </div>
                      <ul className="mt-4 space-y-3">
                        {list.map((c) => (
                          <li key={c.id} className="rounded-2xl bg-card p-4">
                            <p className="text-lg font-bold text-foreground">
                              {c.name} <span className="font-normal text-muted-foreground">({c.hindi})</span>
                            </p>
                            <p className="mt-1 text-base text-muted-foreground">{c.reasons.join(" ")}</p>
                            {c.tip && (
                              <p className="mt-2 rounded-xl bg-caution-soft p-3 text-base text-foreground">
                                <strong>How to prepare: </strong>
                                {c.tip}
                              </p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            )}

            {result.recipe && (
              <section className="mt-8 overflow-hidden rounded-3xl border border-border bg-card">
                <div className="bg-gradient-primary p-6 text-primary-foreground">
                  <p className="text-sm font-bold uppercase tracking-wide opacity-90">Your kidney-safe recipe</p>
                  <h3 className="mt-1 font-display text-2xl font-bold">{result.recipe.title}</h3>
                  <p className="mt-1 text-base opacity-90">Serves {result.recipe.servings} · uses only green and yellow ingredients · no added salt</p>
                </div>
                <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
                  {[
                    ["Sodium", `${result.recipe.perServing.sodium} mg`],
                    ["Potassium", `${result.recipe.perServing.potassium} mg`],
                    ["Phosphorus", `${result.recipe.perServing.phosphorus} mg`],
                    ["Protein", `${result.recipe.perServing.protein} g`],
                  ].map(([l, v]) => (
                    <div key={l} className="rounded-2xl bg-secondary p-3 text-center">
                      <p className="text-sm text-muted-foreground">{l}</p>
                      <p className="font-display text-xl font-bold text-secondary-foreground">{v}</p>
                      <p className="text-xs text-muted-foreground">per serving (est.)</p>
                    </div>
                  ))}
                </div>
                <div className="px-5 pb-6">
                  <h4 className="font-display text-lg font-bold text-foreground">Ingredients</h4>
                  <ul className="mt-2 list-disc space-y-1 pl-6 text-lg text-foreground">
                    {result.recipe.ingredients.map((i) => (
                      <li key={i}>{i}</li>
                    ))}
                    {lang === "en-IN" && <li>1 tsp oil, ½ tsp jeera, pinch of hing & turmeric, lemon, coriander, black pepper</li>}
                  </ul>
                  <h4 className="mt-5 font-display text-lg font-bold text-foreground">Method</h4>
                  <ol className="mt-2 space-y-3">
                    {result.recipe.steps.map((s, i) => (
                      <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 text-lg text-foreground">
                        <span className="grid size-8 place-items-center rounded-full bg-primary text-base font-bold text-primary-foreground">{i + 1}</span>
                        <span>{s}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>
            )}
          </div>
        )}

        <footer className="mt-12 rounded-2xl border-2 border-border bg-muted p-5 text-base text-muted-foreground">
          <strong className="text-foreground">Medical disclaimer:</strong> Kidney Meal Mate is an educational tool only. Nutrient values are approximate and it does not replace medical advice. Every CKD patient's needs are different — always consult your nephrologist or renal dietitian before changing your diet, fluids or medicines.{'\n'}This app is for guidance only.
        </footer>
      </main>
    </div>
  );
}
