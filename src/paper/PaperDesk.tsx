import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Logo } from "../Logo";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { CRAFTS, DEMO_CODE, initials, useSignup, type Crop, type Signup } from "../useSignup";
import { Cropper, DropZone, cropStyle } from "../Photo";
import { Icon, type IconName } from "../Icon";
import "./paper.css";

const spring = { type: "spring", stiffness: 300, damping: 26 } as const;
const settle = { type: "spring", stiffness: 170, damping: 17, mass: 0.9 } as const;
const ease = [0.22, 1, 0.36, 1] as const;

type FocusKey = "name" | "email" | "username" | "craft" | "city" | null;

const AVATARS = ["/avatars/1.jpg", "/avatars/2.jpg", "/avatars/3.jpg", "/avatars/4.jpg", "/avatars/5.jpg"];

const COVERS: Record<string, string> = {
  "": "linear-gradient(120deg, #FBC79E, #EC7345)",
  Photographer: "linear-gradient(120deg, #F9C9A0, #C8441F)",
  Designer: "linear-gradient(120deg, #F7D3C2, #B8502F)",
  Illustrator: "linear-gradient(120deg, #FFE0B0, #E8875B)",
  Ceramicist: "linear-gradient(120deg, #EEDCC2, #A86A3D)",
  Musician: "linear-gradient(120deg, #F6B38E, #7A2E1C)",
  Filmmaker: "linear-gradient(120deg, #FBC79E, #5A2A1E)",
};

function completion(s: Signup) {
  const v = s.valid;
  return (v.name ? 20 : 0) + (v.email ? 15 : 0) + (v.username ? 20 : 0) + (v.craft ? 10 : 0) + (v.city ? 10 : 0) + (s.verified ? 15 : 0) + (s.photo ? 10 : 0);
}

export default function PaperDesk() {
  const s = useSignup();
  const [focus, setFocus] = useState<FocusKey>(null);
  return (
    <div className="pd">
      <FormColumn s={s} setFocus={setFocus} />
      <Stage s={s} focus={focus} />
      <AnimatePresence>{s.step === "done" && s.mode !== "login" && <Finale s={s} />}</AnimatePresence>
    </div>
  );
}

/* ───────────────────────── Form column ───────────────────────── */

function FormColumn({ s, setFocus }: { s: Signup; setFocus: (f: FocusKey) => void }) {
  const panelKey = s.mode === "login" ? "login" : s.step;
  const dir = s.mode === "login" ? -1 : 1;
  return (
    <section className="pd-form" aria-label={s.mode === "login" ? "Log in" : "Sign up"} inert={s.step === "done" && s.mode !== "login"}>
      <motion.header className="pd-brand" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
        <Logo className="pd-logo" />
        <span>Oriel</span>
      </motion.header>

      <div className="pd-form-body">
        {(s.step === "details" || s.mode === "login") && <Toggle s={s} />}
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={panelKey}
            custom={dir}
            variants={{
              enter: (d: number) => ({ x: 36 * d, opacity: 0, filter: "blur(6px)" }),
              center: { x: 0, opacity: 1, filter: "blur(0px)" },
              exit: (d: number) => ({ x: -36 * d, opacity: 0, filter: "blur(6px)" }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.34, ease }}
            className="pd-panel"
          >
            {s.mode === "login" ? <LoginPanel s={s} /> : null}
            {s.mode === "signup" && s.step === "details" ? <DetailsPanel s={s} setFocus={setFocus} /> : null}
            {s.mode === "signup" && s.step === "verify" ? <VerifyPanel s={s} /> : null}
            {s.mode === "signup" && s.step === "photo" ? <PhotoPanel s={s} /> : null}
            {s.mode === "signup" && s.step === "done" ? <DonePanel s={s} /> : null}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="pd-foot">
        {s.mode === "signup" && s.step === "done" ? <span /> : s.mode === "signup" ? (
          <button className="pd-link" onClick={() => s.switchMode("login")}>Already a member? <strong>Log in</strong></button>
        ) : (
          <button className="pd-link" onClick={() => s.switchMode("signup")}>New to Oriel? <strong>Sign up</strong></button>
        )}
      </footer>
    </section>
  );
}

function Toggle({ s }: { s: Signup }) {
  return (
    <div className="pd-toggle" role="tablist" aria-label="Log in or sign up">
      {(["login", "signup"] as const).map((m) => (
        <button key={m} role="tab" aria-selected={s.mode === m} className="pd-toggle-btn" onClick={() => s.switchMode(m)}>
          {s.mode === m && <motion.span layoutId="pd-toggle-pill" className="pd-toggle-pill" transition={spring} />}
          <span>{m === "login" ? "Log in" : "Sign up"}</span>
        </button>
      ))}
    </div>
  );
}

function Heading({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <div className="pd-heading">
      <h1>{title}</h1>
      {sub && <p>{sub}</p>}
    </div>
  );
}

/** Children fade up one after another. */
function Stagger({ children, className }: { children: ReactNode[]; className?: string }) {
  return (
    <div className={className}>
      {children.map((c, i) => (
        <motion.div key={i} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i, duration: 0.45, ease }}>
          {c}
        </motion.div>
      ))}
    </div>
  );
}

function Field(props: {
  id: string; label: string; icon: IconName; value: string; onChange: (v: string) => void; onFocus?: () => void; onBlur?: () => void;
  ok?: boolean; type?: string; placeholder?: string; autoComplete?: string; hint?: ReactNode; hintTone?: "ok" | "bad" | "quiet"; busy?: boolean;
}) {
  return (
    <div className="pd-field">
      <label htmlFor={props.id}>{props.label}</label>
      <div className="pd-input" data-ok={props.ok || undefined}>
        <Icon name={props.icon} className="pd-input-icon" />
        <input id={props.id} type={props.type ?? "text"} value={props.value} placeholder={props.placeholder} autoComplete={props.autoComplete}
          onChange={(e) => props.onChange(e.target.value)} onFocus={props.onFocus} onBlur={props.onBlur} aria-describedby={props.hint ? props.id + "-hint" : undefined} />
        <AnimatePresence mode="wait">
          {props.busy ? (
            <motion.span key="busy" className="pd-input-busy" initial={{ opacity: 0 }} animate={{ opacity: 1, rotate: 360 }} exit={{ opacity: 0 }} transition={{ rotate: { repeat: Infinity, duration: 0.8, ease: "linear" } }}>
              <Icon name="loader" size={16} />
            </motion.span>
          ) : props.ok ? (
            <motion.span key="ok" className="pd-input-ok" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
              <Icon name="check" size={14} strokeWidth={3} />
            </motion.span>
          ) : null}
        </AnimatePresence>
      </div>
      <AnimatePresence initial={false}>
        {props.hint && (
          <motion.p id={props.id + "-hint"} className="pd-hint" data-tone={props.hintTone} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
            {props.hint}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function DetailsPanel({ s, setFocus }: { s: Signup; setFocus: (f: FocusKey) => void }) {
  const f = s.fields;
  const [sending, setSending] = useState(false);
  const uHint = { empty: null, checking: null, free: "This username is free.", taken: "That username is taken. Try another.", invalid: "Use 3 to 20 letters, numbers, dots or underscores." }[s.usernameState];
  const submit = () => {
    if (!s.canSubmitDetails || sending) return;
    setSending(true);
    window.setTimeout(() => s.submitDetails(), 800);
  };
  return (
    <form className="pd-stack" onSubmit={(e) => (e.preventDefault(), submit())}>
      <Stagger className="pd-stack">
        {[
          <Heading key="h" title="Get started with Oriel" />,
          <Field key="n" id="name" label="Full name" icon="user" value={f.name} onChange={(v) => s.set("name", v)} ok={s.valid.name} placeholder="Ada Okafor" autoComplete="name" onFocus={() => setFocus("name")} onBlur={() => setFocus(null)} />,
          <Field key="e" id="email" label="Email" icon="mail" type="email" value={f.email} onChange={(v) => s.set("email", v)} ok={s.valid.email} placeholder="you@example.com" autoComplete="email" onFocus={() => setFocus("email")} onBlur={() => setFocus(null)} />,
          <div key="r" className="pd-row">
            <Field id="username" label="Username" icon="at" value={f.username} onChange={(v) => s.set("username", v)} ok={s.valid.username} busy={s.usernameState === "checking" && f.username.length >= 3} placeholder="adaokafor" autoComplete="username"
              hint={uHint} hintTone={s.usernameState === "free" ? "ok" : "bad"} onFocus={() => setFocus("username")} onBlur={() => setFocus(null)} />
            <Field id="city" label="City" icon="pin" value={f.city} onChange={(v) => s.set("city", v)} ok={s.valid.city} placeholder="Lagos" autoComplete="address-level2" onFocus={() => setFocus("city")} onBlur={() => setFocus(null)} />
          </div>,
          <fieldset key="c" className="pd-crafts" onFocus={() => setFocus("craft")} onBlur={() => setFocus(null)}>
            <legend>What do you make?</legend>
            <div className="pd-crafts-row">
              {CRAFTS.map((c) => (
                <label key={c} className="pd-craft" data-on={f.craft === c || undefined}>
                  <input type="radio" name="craft" value={c} checked={f.craft === c} onChange={() => s.set("craft", c)} />
                  {f.craft === c && <motion.span layoutId="pd-craft-pill" className="pd-craft-pill" transition={spring} />}
                  <span>{c}</span>
                </label>
              ))}
            </div>
          </fieldset>,
          <motion.button key="b" type="submit" className="pd-btn" data-ready={(s.canSubmitDetails && !sending) || undefined} disabled={!s.canSubmitDetails || sending} whileTap={{ scale: 0.97 }}>
            <AnimatePresence mode="wait" initial={false}>
              {sending ? (
                <motion.span key="s" className="pd-btn-in" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}>
                  <motion.span animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }} style={{ display: "grid" }}><Icon name="loader" /></motion.span>
                  Sending your code
                </motion.span>
              ) : (
                <motion.span key="c" className="pd-btn-in" initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}>
                  Create account <Icon name="arrow" />
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>,
        ]}
      </Stagger>
    </form>
  );
}

function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [active]);
  return now;
}

function VerifyPanel({ s }: { s: Signup }) {
  const now = useNow(true);
  const left = Math.max(0, 30 - Math.floor((now - (s.codeSentAt ?? now)) / 1000));
  const boxes = Array.from({ length: 6 }, (_, i) => s.code[i] ?? "");
  return (
    <div className="pd-stack">
      <Heading title="Check your email" sub={<>We sent a 6-digit code to <strong>{s.fields.email}</strong>.</>} />
      <label className="pd-code" data-error={s.codeError || undefined} data-ok={s.verified || undefined}>
        <span className="pd-sr">Verification code</span>
        <input autoFocus inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={s.code} onChange={(e) => s.enterCode(e.target.value)} />
        {boxes.map((d, i) => (
          <motion.span key={i} className="pd-code-box" data-filled={!!d || undefined} data-current={i === Math.min(s.code.length, 5) || undefined}
            animate={s.codeError ? { x: [0, -7, 7, -4, 4, 0] } : s.verified ? { y: [0, -10, 0], scale: [1, 1.06, 1] } : { y: 0 }}
            transition={{ duration: 0.45, delay: s.verified ? i * 0.05 : 0 }}>
            <AnimatePresence mode="popLayout">
              {d && <motion.span key={d + i} initial={{ y: 16, opacity: 0, scale: 0.6 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 22 }}>{d}</motion.span>}
            </AnimatePresence>
          </motion.span>
        ))}
      </label>
      <p className="pd-hint" data-tone={s.codeError ? "bad" : s.verified ? "ok" : "quiet"} role="status">
        {s.codeError ? "That code doesn’t match. Try again." : s.verified ? "Email verified." : " "}
      </p>
      {left > 0 ? (
        <p className="pd-small">You can ask for a new code in 0:{String(left).padStart(2, "0")}</p>
      ) : (
        <button className="pd-link pd-link-left" onClick={s.resend}>Send a new code</button>
      )}
    </div>
  );
}

function PhotoPanel({ s }: { s: Signup }) {
  const [src, setSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop | null>(null);
  const busy = s.uploading > 0;
  return (
    <div className="pd-stack">
      <Heading title="Add a photo" />
      <AnimatePresence mode="wait" initial={false}>
        {!src ? (
          <motion.div key="drop" className="pd-stack" exit={{ opacity: 0, scale: 0.98 }}>
            <DropZone className="pd-drop" onFile={(u) => (setSrc(u), setCrop({ src: u, zoom: 1.2, x: 0, y: 0 }))}>
              {(over) => (
                <>
                  <motion.span className="pd-drop-icon" animate={over ? { y: -6, scale: 1.12 } : { y: [0, -4, 0] }} transition={over ? spring : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }}>
                    <Icon name="upload" size={22} />
                  </motion.span>
                  <strong>{over ? "Drop it here" : "Drag in a photo"}</strong>
                  <span>or click to choose one</span>
                </>
              )}
            </DropZone>
            <div className="pd-avatars">
              <p className="pd-label">Or pick an avatar</p>
              <div className="pd-avatars-row">
                {AVATARS.map((a, i) => (
                  <motion.button key={a} type="button" className="pd-avatar-pick" disabled={busy} aria-label={`Use avatar ${i + 1}`}
                    initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 + i * 0.06, ...settle }}
                    whileHover={{ y: -4, scale: 1.08 }} whileTap={{ scale: 0.94 }} onClick={() => s.usePhoto({ src: a, zoom: 1, x: 0, y: 0 })}>
                    <img src={a} alt="" />
                  </motion.button>
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div key="crop" className="pd-crop" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring}>
            <Cropper src={src} frameClass="pd-crop-frame" sliderClass="pd-crop-zoom" onChange={setCrop} />
            <div className="pd-crop-actions">
              <button className="pd-link" onClick={() => setSrc(null)} disabled={busy}>Choose another</button>
              <motion.button className="pd-btn pd-btn-auto" data-ready={!busy || undefined} onClick={() => crop && s.usePhoto(crop)} disabled={busy} whileTap={{ scale: 0.97 }}>
                <span className="pd-btn-in">{busy ? `Uploading ${Math.round(s.uploading * 100)}%` : "Use this photo"}</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DonePanel({ s }: { s: Signup }) {
  const first = s.fields.name.trim().split(" ")[0];
  return (
    <Stagger className="pd-stack">
      {[
        <Heading key="h" title={<>Welcome to Oriel, {first}.</>} sub={<>Your profile is live at <strong>oriel.co/@{s.fields.username}</strong>.</>} />,
        <motion.button key="b" className="pd-btn" data-ready whileTap={{ scale: 0.97 }}><span className="pd-btn-in">Go to my profile <Icon name="arrow" /></span></motion.button>,
      ]}
    </Stagger>
  );
}

function LoginPanel({ s }: { s: Signup }) {
  return (
    <form className="pd-stack" onSubmit={(e) => e.preventDefault()}>
      <Stagger className="pd-stack">
        {[
          <Heading key="h" title="Welcome back" />,
          <Field key="e" id="l-email" label="Email" icon="mail" type="email" value={s.login.email} onChange={(v) => s.setLogin({ ...s.login, email: v })} placeholder="you@example.com" autoComplete="email" />,
          <Field key="p" id="l-pass" label="Password" icon="lock" type="password" value={s.login.password} onChange={(v) => s.setLogin({ ...s.login, password: v })} placeholder="Your password" autoComplete="current-password" />,
          <motion.button key="b" type="submit" className="pd-btn" data-ready={(s.login.email && s.login.password) || undefined} whileTap={{ scale: 0.97 }} disabled={!s.login.email || !s.login.password}>
            <span className="pd-btn-in">Log in <Icon name="arrow" /></span>
          </motion.button>,
          <button key="f" type="button" className="pd-link pd-link-left">Forgot your password?</button>,
        ]}
      </Stagger>
    </form>
  );
}

/* ───────────────────────── Stage ───────────────────────── */

function Stage({ s, focus }: { s: Signup; focus: FocusKey }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 80, damping: 18 });
  const smy = useSpring(my, { stiffness: 80, damping: 18 });
  const rx = useTransform(smy, (v) => -v * 7);
  const ry = useTransform(smx, (v) => v * 9);
  const ix = useTransform(smx, (v) => v * -18);
  const iy = useTransform(smy, (v) => v * -18);
  const login = s.mode === "login";
  const done = s.step === "done" && !login;
  // The card stays hidden until the first letter of the name is typed.
  const [started, setStarted] = useState(false);
  useEffect(() => {
    if (s.fields.name.trim() || s.step !== "details") setStarted(true);
  }, [s.fields.name, s.step]);
  // The panel shows the image until the person types their name, then flips to the card.
  const showCard = !login && started;
  return (
    <section
      className="pd-stage"
      aria-label={login ? "Oriel" : "Your profile"}
      onPointerMove={(e) => {
        if (reduce) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
      }}
      onPointerLeave={() => (mx.set(0), my.set(0))}
    >
      <motion.div className="pd-flip" initial={false} animate={{ rotateY: showCard ? 180 : 0 }} transition={{ type: "spring", stiffness: 70, damping: 15 }}>
        <div className="pd-face pd-face-image" aria-hidden={showCard}>
          <motion.img src="/login/collage.jpg" alt="" draggable={false} style={{ x: ix, y: iy, scale: 1.06 }} />
        </div>

        <div className="pd-face pd-face-card" aria-hidden={!showCard}>
          <motion.img className="pd-face-bg" src="/login/collage-2.jpg" alt="" draggable={false} style={{ x: ix, y: iy, scale: 1.06 }} />
          <div className="pd-face-wash" aria-hidden="true" />

          <AnimatePresence>
            {!login && s.step === "verify" && s.codeSentAt && (
              <motion.div key={s.codeSentAt} className="pd-mail" role="status"
                initial={{ y: -30, opacity: 0, scale: 0.94 }} animate={{ y: 0, opacity: 1, scale: 1, transition: { ...spring, delay: 1 } }} exit={{ y: -20, opacity: 0, transition: { duration: 0.2 } }}>
                <span className="pd-mail-icon"><Icon name="mail" size={16} /></span>
                <span><span className="pd-mail-from">Oriel · now</span><span className="pd-mail-body">Your code is <strong>{DEMO_CODE}</strong></span></span>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {showCard && (
              <motion.div key="card" className="pd-card-col"
                initial={{ y: 80, opacity: 0, scale: 0.8, rotate: -4 }} animate={{ y: done ? -8 : 0, opacity: 1, scale: done ? 1.04 : 1, rotate: 0 }}
                exit={{ y: 40, opacity: 0, scale: 0.9 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.3 }}>
                <motion.div className="pd-card-3d" style={{ rotateX: rx, rotateY: ry }}>
                  <ProfileFront s={s} focus={focus} />
                  {done && !reduce && <Confetti />}
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
                  <Steps s={s} />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
}

/* ───────────────────────── Finale ───────────────────────── */

const WORK = [
  { src: "/work/ceramics.jpg", name: "Tolu", craft: "Ceramicist", pos: { left: "6%", top: "14%" }, rotate: -8 },
  { src: "/work/rooftop.jpg", name: "Zara", craft: "Photographer", pos: { right: "6%", top: "10%" }, rotate: 7 },
  { src: "/work/papercut.jpg", name: "Kemi", craft: "Illustrator", pos: { left: "9%", bottom: "10%" }, rotate: 6 },
  { src: "/work/studio.jpg", name: "Dami", craft: "Musician", pos: { right: "8%", bottom: "12%" }, rotate: -6 },
];

/** The end of sign-up: the panel opens out to fill the page and shows the finished profile. */
function Finale({ s }: { s: Signup }) {
  const reduce = useReducedMotion();
  const first = s.fields.name.trim().split(" ")[0];
  const open = reduce ? { opacity: 1 } : { clipPath: "inset(0px 0px 0px 0px round 28px)" };
  return (
    <motion.section className="pd-finale" aria-labelledby="pd-finale-title"
      initial={reduce ? { opacity: 0 } : { clipPath: "inset(0px 0px 0px 41% round 28px)" }} animate={open}
      exit={{ opacity: 0 }} transition={{ duration: 0.9, ease, delay: 0.9 }}>
      <img className="pd-finale-bg" src="/login/collage-2.jpg" alt="" draggable={false} />
      <div className="pd-finale-wash" aria-hidden="true" />

      <motion.header className="pd-finale-head" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6, duration: 0.6, ease }}>
        <h1 id="pd-finale-title">Welcome to Oriel, {first}</h1>
        <p>Your profile is live at oriel.co/@{s.fields.username}</p>
      </motion.header>

      {WORK.map((w, i) => (
        <motion.figure key={w.src} className="pd-polaroid" style={w.pos}
          initial={{ opacity: 0, scale: 0.6, rotate: w.rotate * 2, y: 40 }} animate={{ opacity: 1, scale: 1, rotate: w.rotate, y: 0 }}
          transition={{ type: "spring", stiffness: 160, damping: 16, delay: 2 + i * 0.12 }}>
          <motion.div animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut" }}>
            <img src={w.src} alt="" draggable={false} />
            <figcaption><strong>{w.name}</strong> {w.craft}</figcaption>
          </motion.div>
        </motion.figure>
      ))}

      <motion.div className="pd-finale-card" initial={{ opacity: 0, y: 60, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 180, damping: 18, delay: 1.4 }}>
        <ProfileFront s={s} focus={null} actions={
          <div className="pd-card-actions">
            <button type="button" className="pd-btn pd-btn-sm" data-ready><span className="pd-btn-in">View your profile</span></button>
            <button type="button" className="pd-btn-ghost">Edit profile</button>
          </div>
        } />
        {!reduce && <Confetti />}
      </motion.div>
    </motion.section>
  );
}

/** Letters spring in one at a time as they are typed. */
function Typed({ text, placeholder }: { text: string; placeholder: string }) {
  if (!text) return <span data-empty>{placeholder}</span>;
  return (
    <span aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <motion.span key={i + ch} aria-hidden="true" className="pd-ch" initial={{ y: 12, opacity: 0, scale: 0.7 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 520, damping: 24 }}>
          {ch === " " ? " " : ch}
        </motion.span>
      ))}
    </span>
  );
}

function FocusRing({ on }: { on: boolean }) {
  return on ? <motion.span layoutId="pd-card-focus" className="pd-card-focus" transition={spring} aria-hidden="true" /> : null;
}

function ProfileFront({ s, focus, actions }: { s: Signup; focus: FocusKey; actions?: ReactNode }) {
  const f = s.fields;
  const pct = completion(s);
  const ini = initials(f.name);
  return (
    <article className="pd-card pd-card-front">
      <motion.div className="pd-cover" animate={{ background: COVERS[f.craft] ?? COVERS[""] }} transition={{ duration: 0.8 }}>
        <motion.span className="pd-cover-blob pd-cover-blob-a" animate={{ x: [0, 30, 0], y: [0, 10, 0] }} transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }} />
        <motion.span className="pd-cover-blob pd-cover-blob-b" animate={{ x: [0, -24, 0], y: [0, -8, 0] }} transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }} />
      </motion.div>

      <div className="pd-card-body">
        <div className="pd-avatar" data-has={!!s.photo || undefined}>
          <AnimatePresence mode="wait" initial={false}>
            {s.photo ? (
              <motion.div key="p" className="pd-avatar-img" initial={{ scale: 1.3, filter: "blur(10px)", opacity: 0 }} animate={{ scale: 1, filter: "blur(0px)", opacity: 1 }} transition={{ duration: 0.8, ease }}>
                <img src={s.photo.src} alt="" style={cropStyle(s.photo)} />
              </motion.div>
            ) : ini ? (
              <motion.span key={ini} className="pd-initials" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 20 }}>{ini}</motion.span>
            ) : (
              <motion.span key="cam" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><Icon name="user" size={30} /></motion.span>
            )}
          </AnimatePresence>
          {s.uploading > 0 && (
            <svg className="pd-ring" viewBox="0 0 120 120" aria-hidden="true">
              <circle cx="60" cy="60" r="57" pathLength={1} strokeDasharray={`${s.uploading} 1`} />
            </svg>
          )}
          <AnimatePresence>
            {s.verified && (
              <motion.span className="pd-avatar-badge" initial={{ scale: 0, rotate: -120 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 15 }} aria-label="Verified">
                <Icon name="check" size={12} strokeWidth={3.5} />
              </motion.span>
            )}
          </AnimatePresence>
        </div>

        <div className="pd-who">
          <h2 className="pd-slot"><FocusRing on={focus === "name"} /><Typed text={f.name} placeholder="Your name" /></h2>
          <p className="pd-handle pd-slot">
            <FocusRing on={focus === "username"} />
            <Typed text={f.username ? "@" + f.username : ""} placeholder="@username" />
            <AnimatePresence>
              {s.usernameState === "free" && (
                <motion.span className="pd-free" initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}>available</motion.span>
              )}
            </AnimatePresence>
          </p>
          <p className="pd-email pd-slot"><FocusRing on={focus === "email"} /><Icon name="mail" size={14} />{f.email || <span data-empty>you@example.com</span>}
            {s.verified && <motion.span className="pd-verified-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>· verified</motion.span>}
          </p>
        </div>

        <div className="pd-tags">
          <span className="pd-slot pd-tag-slot">
            <FocusRing on={focus === "craft"} />
            <AnimatePresence mode="popLayout" initial={false}>
              {f.craft ? (
                <motion.span key={"c" + f.craft} className="pd-tag pd-tag-fill" initial={{ scale: 0.5, opacity: 0, y: 8 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.5, opacity: 0 }} transition={settle}>
                  <Icon name="camera" size={14} />{f.craft}
                </motion.span>
              ) : (
                <motion.span key="c-empty" className="pd-tag pd-tag-empty" exit={{ opacity: 0 }}>What you make</motion.span>
              )}
            </AnimatePresence>
          </span>
          <span className="pd-slot pd-tag-slot">
            <FocusRing on={focus === "city"} />
            {f.city.trim() ? (
              <motion.span key="city" className="pd-tag pd-tag-fill" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={settle}>
                <Icon name="pin" size={14} /><Typed text={f.city} placeholder="" />
              </motion.span>
            ) : (
              <span className="pd-tag pd-tag-empty"><Icon name="pin" size={14} />City</span>
            )}
          </span>
        </div>

        <div className="pd-stats">
          {[["Posts", 0], ["Followers", 0], ["Following", 0]].map(([l, n]) => (
            <div key={l as string}><strong>{n}</strong><span>{l}</span></div>
          ))}
        </div>

        <Completion pct={pct} />
        {actions}
      </div>
    </article>
  );
}

function Completion({ pct }: { pct: number }) {
  const v = useSpring(pct, { stiffness: 90, damping: 20 });
  useEffect(() => v.set(pct), [pct, v]);
  const text = useTransform(v, (n) => `${Math.round(n)}%`);
  const width = useTransform(v, (n) => `${n}%`);
  return (
    <div className="pd-complete" aria-label={`Profile ${pct}% complete`}>
      <div className="pd-complete-top">
        <span>{pct === 100 ? "Profile complete" : "Profile strength"}</span>
        <motion.strong>{text}</motion.strong>
      </div>
      <div className="pd-complete-bar"><motion.span style={{ width }} /></div>
    </div>
  );
}

function Steps({ s }: { s: Signup }) {
  return (
    <ol className="pd-steps" aria-label="Progress">
      {["Details", "Verify email", "Add photo"].map((l, i) => {
        const doneStep = s.stepIndex > i;
        const on = s.stepIndex === i;
        return (
          <li key={l} data-on={on || undefined} data-done={doneStep || undefined}>
            <span className="pd-steps-n">
              <AnimatePresence mode="wait" initial={false}>
                {doneStep ? (
                  <motion.span key="d" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} style={{ display: "grid" }}>
                    <Icon name="check" size={12} strokeWidth={3} />
                  </motion.span>
                ) : (
                  <motion.span key="n">{i + 1}</motion.span>
                )}
              </AnimatePresence>
            </span>
            <span className="pd-steps-l">{l}</span>
            <span className="pd-steps-bar"><motion.span initial={false} animate={{ scaleX: doneStep ? 1 : on ? 0.35 : 0 }} transition={{ duration: 0.6, ease }} /></span>
          </li>
        );
      })}
    </ol>
  );
}

const CONFETTI_COLORS = ["#C8441F", "#FBC79E", "#EC7345", "#FFE3B8", "#231A14", "#FFFCF7"];
function Confetti() {
  const bits = useMemo(
    () => Array.from({ length: 36 }, (_, i) => {
      const a = (i / 36) * Math.PI * 2 + Math.random() * 0.3;
      const d = 180 + Math.random() * 220;
      return { x: Math.cos(a) * d, y: Math.sin(a) * d - 80, r: Math.random() * 540 - 270, c: CONFETTI_COLORS[i % CONFETTI_COLORS.length], w: 6 + Math.random() * 8, h: 10 + Math.random() * 10, delay: Math.random() * 0.15 };
    }),
    []
  );
  return (
    <div className="pd-confetti" aria-hidden="true">
      {bits.map((b, i) => (
        <motion.span key={i} style={{ background: b.c, width: b.w, height: b.h }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 0.4 }}
          animate={{ x: b.x, y: [0, b.y, b.y + 260], opacity: [1, 1, 0], rotate: b.r, scale: 1 }}
          transition={{ duration: 2.2, delay: b.delay, ease: [0.15, 0.7, 0.4, 1], times: [0, 0.45, 1] }} />
      ))}
    </div>
  );
}
