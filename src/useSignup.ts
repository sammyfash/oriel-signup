import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type Mode = "signup" | "login";
export type Step = "details" | "verify" | "photo" | "done";
export type UsernameState = "empty" | "checking" | "free" | "taken" | "invalid";

export const CRAFTS = ["Photographer", "Designer", "Illustrator", "Ceramicist", "Musician", "Filmmaker"] as const;

export interface Crop {
  src: string;
  zoom: number;
  x: number; // offset in % of the frame
  y: number;
}

export interface Fields {
  name: string;
  email: string;
  username: string;
  craft: string;
  city: string;
}

/** Simulated: these usernames are "taken" so the check has something to say. */
const TAKEN = new Set(["ada", "admin", "oriel", "studio", "hello"]);
/** Simulated email code. There is no back end in this showcase. */
export const DEMO_CODE = "482913";

const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const usernameOk = (v: string) => /^[a-z0-9_.]{3,20}$/.test(v);

export type Moment = { id: number; text: string; kind: "name" | "username" | "craft" | "email" | "photo" | "verified" };

export function useSignup() {
  const [mode, setMode] = useState<Mode>("signup");
  const [step, setStep] = useState<Step>("details");
  const [fields, setFields] = useState<Fields>({ name: "", email: "", username: "", craft: "", city: "" });
  const [usernameState, setUsernameState] = useState<UsernameState>("empty");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);
  const [codeSentAt, setCodeSentAt] = useState<number | null>(null);
  const [verified, setVerified] = useState(false);
  const [photo, setPhoto] = useState<Crop | null>(null);
  const [uploading, setUploading] = useState(0); // 0..1, 0 = idle
  const [login, setLogin] = useState({ email: "", password: "" });
  const [moments, setMoments] = useState<Moment[]>([]);
  const momentId = useRef(0);
  const announced = useRef(new Set<string>());

  const announce = useCallback((kind: Moment["kind"], text: string) => {
    if (announced.current.has(kind)) return;
    announced.current.add(kind);
    const id = ++momentId.current;
    setMoments((m) => [...m, { id, text, kind }]);
    window.setTimeout(() => setMoments((m) => m.filter((x) => x.id !== id)), 2600);
  }, []);

  const set = useCallback(<K extends keyof Fields>(key: K, value: Fields[K]) => {
    setFields((f) => ({ ...f, [key]: key === "username" ? (value as string).toLowerCase().replace(/[^a-z0-9_.]/g, "") : value }));
  }, []);

  // Username availability check (simulated, debounced).
  useEffect(() => {
    const u = fields.username;
    if (!u) return setUsernameState("empty");
    if (!usernameOk(u)) return setUsernameState(u.length < 3 ? "checking" : "invalid");
    setUsernameState("checking");
    const t = window.setTimeout(() => setUsernameState(TAKEN.has(u) ? "taken" : "free"), 450);
    return () => window.clearTimeout(t);
  }, [fields.username]);

  const valid = useMemo(
    () => ({
      name: fields.name.trim().length >= 2,
      email: emailOk(fields.email),
      username: usernameState === "free",
      craft: !!fields.craft,
      city: fields.city.trim().length >= 2,
    }),
    [fields, usernameState]
  );

  useEffect(() => {
    if (valid.name && fields.name.includes(" ")) announce("name", "Name added");
  }, [valid.name, fields.name, announce]);
  useEffect(() => {
    if (valid.username) announce("username", "Username is free");
  }, [valid.username, announce]);
  useEffect(() => {
    if (valid.craft) announce("craft", `${fields.craft} added`);
  }, [valid.craft, fields.craft, announce]);

  const canSubmitDetails = valid.name && valid.email && valid.username && valid.craft && valid.city;

  const submitDetails = useCallback(() => {
    if (!canSubmitDetails) return;
    setStep("verify");
    setCodeSentAt(Date.now());
  }, [canSubmitDetails]);

  const resend = useCallback(() => setCodeSentAt(Date.now()), []);

  const enterCode = useCallback(
    (value: string) => {
      const v = value.replace(/\D/g, "").slice(0, 6);
      setCode(v);
      setCodeError(false);
      if (v.length === 6) {
        if (v === DEMO_CODE) {
          window.setTimeout(() => {
            setVerified(true);
            announce("verified", "Email verified");
            window.setTimeout(() => setStep("photo"), 700);
          }, 250);
        } else {
          setCodeError(true);
          window.setTimeout(() => setCode(""), 900);
        }
      }
    },
    [announce]
  );

  const usePhoto = useCallback(
    (crop: Crop) => {
      setUploading(0.001);
      const start = performance.now();
      const dur = 1400;
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / dur);
        setUploading(p);
        if (p < 1) requestAnimationFrame(tick);
        else {
          setPhoto(crop);
          setUploading(0);
          announce("photo", "Photo added");
          window.setTimeout(() => setStep("done"), 600);
        }
      };
      requestAnimationFrame(tick);
    },
    [announce]
  );

  const switchMode = useCallback((m: Mode) => setMode(m), []);

  const stepIndex = { details: 0, verify: 1, photo: 2, done: 3 }[step];

  return {
    mode, switchMode, step, stepIndex, fields, set, valid, usernameState, canSubmitDetails, submitDetails,
    code, enterCode, codeError, codeSentAt, resend, verified, photo, usePhoto, uploading, login, setLogin, moments,
  };
}

export type Signup = ReturnType<typeof useSignup>;

export function initials(name: string) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}
