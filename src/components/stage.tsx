import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode, RefObject } from 'react';
import { Check } from 'lucide-react';
import { chainLogo } from '../chains';

// Small moving diagrams. The drawing itself is laid out once and never redrawn. Each moving piece is its own
// element that only slides, scales, or fades, and browsers hand that kind of motion to the graphics chip, so it
// stays smooth while the rest of the page is busy. A diagram starts when it comes into view and stops when it leaves.
// Positions are in units: a stage is `w` units wide, whatever its size on screen.

export type P2 = [number, number];
export type Curve = (t: number) => P2;
export const line = (a: P2, b: P2): Curve => (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const bend = (a: P2, c1: P2, c2: P2, b: P2): Curve => (t) => {
    const m = 1 - t;
    const f = (i: 0 | 1) => m * m * m * a[i] + 3 * m * m * t * c1[i] + 3 * m * t * t * c2[i] + t * t * t * b[i];
    return [f(0), f(1)];
};
export const bendPath = (a: P2, c1: P2, c2: P2, b: P2) => `M ${a} C ${c1} ${c2} ${b}`;
export const u = (n: number) => `calc(var(--u) * ${+n.toFixed(2)})`;

// Runs before the browser paints, so a picture that appears on a click never shows its resting state first
const useBeforePaint = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const clock = () => Number(document.timeline.currentTime ?? performance.now());
const Clock = createContext<{ t0: number | null; dur: number }>({ t0: null, dur: 8 });

export function Stage({ w, h, dur, className = '', children }: { w: number; h: number; dur: number; className?: string; children: ReactNode }) {
    const ref = useRef<HTMLDivElement>(null);
    const [t0, setT0] = useState<number | null>(null); // when this diagram's loop began; null while it's out of view
    useBeforePaint(() => {
        const el = ref.current;
        if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const { top, bottom } = el.getBoundingClientRect();
        if (bottom > 0 && top < window.innerHeight) setT0(clock());
        const io = new IntersectionObserver(([e]) => setT0((was) => (e.isIntersecting ? was ?? clock() : null)), { threshold: 0.25 });
        io.observe(el);
        return () => io.disconnect();
    }, []);
    return (
        <div ref={ref} className={`relative w-full select-none ${className}`} style={{ aspectRatio: `${w} / ${h}`, containerType: 'inline-size' } as CSSProperties} aria-hidden="true">
            <div className="absolute inset-0" style={{ '--u': `calc(100cqw / ${w})` } as CSSProperties}>
                <Clock.Provider value={{ t0, dur }}>{children}</Clock.Provider>
            </div>
        </div>
    );
}

// Plays keyframes on an element for as long as its stage runs. Every piece of a stage shares one start time,
// so they can't drift apart.
export function useLoop<T extends HTMLElement = HTMLDivElement>(frames: Keyframe[]) {
    const ref = useRef<T>(null);
    const { t0, dur } = useContext(Clock);
    const latest = useRef(frames);
    latest.current = frames;
    useBeforePaint(() => {
        const el = ref.current;
        if (!el || t0 === null) return;
        const a = el.animate(latest.current, { duration: dur * 1000, iterations: Infinity });
        a.startTime = t0;
        return () => a.cancel();
    }, [t0, dur]);
    return ref;
}

export interface Leg { from: number; to: number; path: Curve }
const STEPS = 24;
const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
const put = ([x, y]: P2, s: number) => `translate3d(${u(x)}, ${u(y)}, 0) scale(${s.toFixed(3)})`;
// `from` and `to` are shares of the loop. A piece grows out of where it starts and shrinks into where it lands.
function travel(legs: Leg[], soft: number): Keyframe[] {
    const out: Keyframe[] = [{ offset: 0, transform: put(legs[0].path(0), 0.4), opacity: 0 }];
    legs.forEach(({ from, to, path }) => {
        for (let k = 0; k <= STEPS; k++) {
            const t = k / STEPS, g = Math.min(1, t / soft, (1 - t) / soft);
            out.push({ offset: from + (to - from) * t, transform: put(path(ease(t)), 0.4 + 0.6 * g), opacity: g });
        }
    });
    out.push({ offset: 1, transform: put(legs[legs.length - 1].path(1), 0.4), opacity: 0 });
    return out;
}
export function Move({ legs, soft = 0.14, still, z = 1, children }: { legs: Leg[]; soft?: number; still?: boolean; z?: number; children: ReactNode }) {
    const ref = useLoop(travel(legs, soft));
    return (
        <div ref={ref} className="absolute left-0 top-0" style={{ zIndex: z, willChange: 'transform, opacity', opacity: still ? 1 : 0, transform: still ? put(legs[0].path(0.5), 1) : undefined }}>
            <div className="-translate-x-1/2 -translate-y-1/2">{children}</div>
        </div>
    );
}

// A message: a bright dot with a short tail that follows it
export function Comet({ legs, still }: { legs: Leg[]; still?: boolean }) {
    return (
        <>
            {[3, 2, 1].map((k) => (
                <Move key={k} legs={legs.map((l) => ({ ...l, from: l.from + 0.007 * k, to: l.to + 0.007 * k }))}>
                    <span className="block rounded-full bg-[#00B8C4] dark:bg-via-teal" style={{ width: u(6.4 - 1.1 * k), height: u(6.4 - 1.1 * k), opacity: 0.5 - 0.13 * k }} />
                </Move>
            ))}
            <Move legs={legs} still={still}>
                <span className="flex items-center justify-center rounded-full bg-cyan-400/25 dark:bg-via-teal/20" style={{ width: u(18), height: u(18) }}>
                    <span className="block rounded-full bg-[#00B8C4] dark:bg-via-teal" style={{ width: u(8), height: u(8) }} />
                </span>
            </Move>
        </>
    );
}

// A ring that spreads out once each time something lands, at each share of the loop in `at`
export function Ring({ x, y, r, at }: { x: number; y: number; r: number; at: number[] }) {
    const frames: Keyframe[] = [{ offset: 0, transform: 'scale(1)', opacity: 0 }];
    at.forEach((a) => frames.push({ offset: a - 0.001, transform: 'scale(1)', opacity: 0 }, { offset: a, transform: 'scale(1)', opacity: 0.75, easing: 'cubic-bezier(0.2,0.7,0.3,1)' }, { offset: Math.min(0.998, a + 0.13), transform: 'scale(1.5)', opacity: 0 }));
    frames.push({ offset: 1, transform: 'scale(1)', opacity: 0 });
    return (
        <div ref={useLoop(frames)} className="absolute rounded-full border-[1.5px] border-[#00B8C4] dark:border-via-teal" style={{ left: u(x - r), top: u(y - r), width: u(2 * r), height: u(2 * r), opacity: 0, zIndex: 1, willChange: 'transform, opacity' }} />
    );
}

// Something that pops in at one share of the loop and leaves at another
export function Pop({ at, until, still, className = '', style, children }: { at: number; until: number; still?: boolean; className?: string; style?: CSSProperties; children: ReactNode }) {
    const ref = useLoop([
        { offset: 0, transform: 'scale(0.4)', opacity: 0 }, { offset: at, transform: 'scale(0.4)', opacity: 0, easing: 'cubic-bezier(0.3,1.5,0.5,1)' }, { offset: at + 0.045, transform: 'scale(1)', opacity: 1 },
        { offset: until - 0.03, transform: 'scale(1)', opacity: 1 }, { offset: until, transform: 'scale(0.8)', opacity: 0 }, { offset: 1, transform: 'scale(0.4)', opacity: 0 },
    ]);
    return <div ref={ref} className={`absolute ${className}`} style={{ ...style, opacity: still ? 1 : 0, willChange: 'transform, opacity' }}>{children}</div>;
}
export function Done({ x, y, at, until, size = 15, still = true }: { x: number; y: number; at: number; until: number; size?: number; still?: boolean }) {
    return (
        <Pop at={at} until={until} still={still} style={{ left: u(x - size / 2), top: u(y - size / 2), width: u(size), height: u(size), zIndex: 4 }}>
            <span className="flex h-full w-full items-center justify-center rounded-full bg-emerald-600 text-white ring-2 ring-white dark:bg-emerald-500 dark:text-ink-900 dark:ring-ink-800">
                <Check style={{ width: '62%', height: '62%' }} strokeWidth={3.6} />
            </span>
        </Pop>
    );
}

// Words or numbers that change at set moments. Each entry shows from its moment until the next one's.
function FlipItem({ from, to, first, children }: { from: number; to: number; first: boolean; children: ReactNode }) {
    const on = { transform: 'none', opacity: 1 }, off = { transform: 'translateY(35%)', opacity: 0 }, gone = { transform: 'translateY(-35%)', opacity: 0 };
    const G = 0.02;
    const frames: Keyframe[] = first && from === 0 ? [{ offset: 0, ...on }] : [{ offset: 0, ...off }, { offset: from, ...off }, { offset: from + G, ...on }];
    if (to >= 1) frames.push({ offset: 1, ...on });
    else frames.push({ offset: to, ...on }, { offset: to + G, ...gone }, { offset: 1, ...gone });
    // A span, because these sit inside sentences
    return <span ref={useLoop<HTMLSpanElement>(frames)} className="block [grid-area:1/1]" style={{ opacity: first ? 1 : 0, willChange: 'transform, opacity' }}>{children}</span>;
}
export function Flip({ items, className = '' }: { items: [number, ReactNode][]; className?: string }) {
    return (
        <span className={`inline-grid ${className}`}>
            {items.map(([at, v], i) => <FlipItem key={i} first={i === 0} from={at} to={items[i + 1]?.[0] ?? 1}>{v}</FlipItem>)}
        </span>
    );
}

// --- The still parts ---
export const face = 'border border-slate-200 bg-white shadow-[0_8px_18px_-8px_rgba(15,23,42,0.28)] dark:border-white/[0.12] dark:bg-[#1B202B] dark:shadow-[0_10px_22px_-8px_rgba(0,0,0,0.8)]';
export function ChainMark({ chain, className = '', style }: { chain: string; className?: string; style?: CSSProperties }) {
    const logo = chainLogo(chain);
    if (!logo) return null;
    return (
        <span className={`inline-flex shrink-0 ${className}`} style={style}>
            <img src={logo.light} alt="" draggable={false} className="h-full w-full object-contain dark:hidden" />
            <img src={logo.dark} alt="" draggable={false} className="hidden h-full w-full object-contain dark:block" />
        </span>
    );
}
export function Disc({ x, y, r = 28, chain, label, children }: { x: number; y: number; r?: number; chain: string; label?: string; children?: ReactNode }) {
    return (
        <>
            <div className={`absolute flex items-center justify-center rounded-full ${face}`} style={{ left: u(x - r), top: u(y - r), width: u(2 * r), height: u(2 * r), zIndex: 2 }}>
                <ChainMark chain={chain} style={{ width: '58%', height: '58%' }} />
            </div>
            {(label || children) && (
                <div className="absolute text-center" style={{ left: u(x - 70), width: u(140), top: u(y + r + 8), zIndex: 2 }}>
                    <p className="font-medium text-slate-600 dark:text-slate-300" style={{ fontSize: u(12.5), lineHeight: 1.25 }}>{label}</p>
                    {children}
                </div>
            )}
        </>
    );
}
export function Wires({ w, h, d }: { w: number; h: number; d: string[] }) {
    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full" fill="none" strokeWidth={1.5} strokeLinecap="round">
            {d.map((p) => <path key={p} d={p} className="stroke-cyan-600/40 dark:stroke-via-teal/35" />)}
        </svg>
    );
}
export function Pill({ children, className = '' }: { children: ReactNode; className?: string }) {
    return (
        <span className={`flex items-center justify-center whitespace-nowrap rounded-full border-[1.5px] border-[#00B8C4] bg-white font-semibold text-slate-800 dark:border-via-teal dark:bg-[#141922] dark:text-white ${className}`} style={{ height: u(25), padding: `0 ${u(11)}`, gap: u(5), fontSize: u(12) }}>
            {children}
        </span>
    );
}
export const dots = 'bg-slate-50/80 [background-image:radial-gradient(rgba(15,23,42,0.09)_1px,transparent_1px)] [background-size:16px_16px] dark:bg-white/[0.015] dark:[background-image:radial-gradient(rgba(255,255,255,0.07)_1px,transparent_1px)]';

// --- Shared by the sections that visitors can play with ---
export const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// True while the element is on screen
export function useSeen(ref: RefObject<HTMLElement>, margin = '0px 0px -10% 0px') {
    const [seen, setSeen] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: margin });
        io.observe(el);
        return () => io.disconnect();
    }, [ref, margin]);
    return seen;
}

// An empty ring that fills with a check. Green means done.
export function Tick({ on, bad, size = 18 }: { on: boolean; bad?: boolean; size?: number }) {
    return (
        <span
            className={`inline-flex shrink-0 items-center justify-center rounded-full border transition-all duration-300 ${
                bad ? 'border-red-500 bg-red-500 text-white' : on ? 'border-emerald-600 bg-emerald-600 text-white dark:border-emerald-500 dark:bg-emerald-500 dark:text-ink-900' : 'border-slate-300 text-transparent dark:border-white/25'
            }`}
            style={{ width: size, height: size }}
        >
            {bad ? <span className="block h-[1.5px] w-[45%] rounded bg-current" /> : <Check size={size * 0.64} strokeWidth={3.4} aria-hidden="true" />}
        </span>
    );
}

// The VIA symbol, black or white with the text around it
export function Mark({ className = 'h-[17px]' }: { className?: string }) {
    return (
        <svg viewBox="283 260.2 351.5 204.4" className={`w-auto ${className}`} aria-hidden="true">
            <path fill="currentColor" d="M434.902,463.828h59.4l91.893-138.855-.762,95.193h-41.885l-28.685,43.662h98.493l20.308-20.308v-162.209l-20.308-20.308h-37.823l-140.632,202.825ZM362.047,463.828h52.039l140.378-202.825h-52.039l-140.378,202.825ZM401.648,261.003h-97.478l-20.308,20.308v162.209l20.308,20.308h36.808l140.378-202.825h-58.893l-91.131,135.555.762-91.639h40.362l29.193-43.916Z" />
        </svg>
    );
}
