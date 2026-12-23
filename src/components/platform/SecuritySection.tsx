import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { Check, Globe, Link as LinkIcon, Play, ShieldCheck, X } from 'lucide-react';
import { Mark, calm, dots, face } from '../stage';

// "Configurable security": choose who must sign on the left, then watch one message collect the signatures on
// the right. The gateway on the destination chain has the last word.
// The message and its line only slide and stretch, so the graphics chip does the work.

const LAYERS = [
    { id: 'via', name: 'VIA Layer', short: 'VIA', Icon: Globe, text: 'Signers run by VIA Labs. They confirm each message was really sent, then sign it.' },
    { id: 'chain', name: 'Chain Layer', short: 'Chain', Icon: LinkIcon, text: 'Signers run by the chain itself. VIA turns this on for a whole chain.' },
    { id: 'project', name: 'Project Layer', short: 'Project', Icon: ShieldCheck, text: 'Signers run by your team. Nothing reaches your contract without your signature.' },
] as const;
const AT = [12.5, 37.5, 62.5, 87.5]; // where the three layers and the gateway stand, in percent
const GO = 620; // the message slides this long between stops
const SIGN = 720; // and waits this long while a layer signs

interface Run { stops: number[]; at: number; skip: number } // `at` counts half steps: arriving, then signed
type State = 'off' | 'idle' | 'busy' | 'ok' | 'bad';

function Switch({ on, set, label, disabled }: { on: boolean; set: (v: boolean) => void; label: string; disabled: boolean }) {
    return (
        <button
            type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => set(!on)}
            className={`relative h-[26px] w-[46px] shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-600 focus-visible:ring-offset-2 disabled:cursor-not-allowed dark:focus-visible:ring-via-teal dark:focus-visible:ring-offset-ink-900 ${on ? 'bg-slate-900 dark:bg-via-teal' : 'bg-slate-300 dark:bg-white/20'}`}
        >
            <span className={`absolute left-[3px] top-[3px] h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${on ? 'translate-x-5 dark:bg-ink-900' : ''}`} />
        </button>
    );
}

function Stop({ x, state, name, short, note, children }: { x: number; state: State; name: string; short: string; note: string; children: ReactNode }) {
    const off = state === 'off';
    const tone = state === 'ok' ? 'text-emerald-700 dark:text-emerald-400' : state === 'bad' ? 'text-red-600 dark:text-red-400' : 'text-slate-500 dark:text-slate-400';
    return (
        <div className="absolute top-0 w-1/4 -translate-x-1/2 text-center" style={{ left: `${x}%` }}>
            <div
                className={`relative mx-auto flex h-14 w-14 items-center justify-center rounded-full transition-[border-color,color,box-shadow] duration-300 sm:h-[84px] sm:w-[84px] ${face} ${
                    off ? '!border-dashed !bg-slate-50 text-slate-300 !shadow-none dark:!bg-[#12161E] dark:text-white/20'
                        : state === 'ok' ? '!border-emerald-500 text-slate-900 dark:text-white' : state === 'bad' ? '!border-red-500 text-slate-900 dark:text-white'
                        : state === 'busy' ? '!border-[#00B8C4] text-slate-900 dark:!border-via-teal dark:text-white' : 'text-slate-600 dark:text-slate-300'
                }`}
            >
                {children}
                {state === 'busy' && <span className="sec-wave absolute -inset-px rounded-full border-2 border-[#00B8C4] dark:border-via-teal" />}
                {(state === 'ok' || state === 'bad') && (
                    <span className={`sec-pop absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full ring-[3px] ring-white dark:ring-[#171B24] sm:h-7 sm:w-7 ${state === 'ok' ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-ink-900' : 'bg-red-500 text-white'}`}>
                        {state === 'ok' ? <Check className="h-3 w-3 sm:h-4 sm:w-4" strokeWidth={3.4} /> : <X className="h-3 w-3 sm:h-4 sm:w-4" strokeWidth={3.4} />}
                    </span>
                )}
            </div>
            <p className={`mt-4 text-[13px] font-semibold leading-tight sm:mt-5 sm:text-[17px] ${off ? 'text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'}`}><span className="hidden sm:inline">{name}</span><span className="sm:hidden">{short}</span></p>
            <p className={`mt-1 text-[12px] leading-tight transition-colors duration-300 sm:text-[15px] ${tone}`}>{note}</p>
        </div>
    );
}

export default function ConfigurableSecurity() {
    const [chain, setChain] = useState(true);
    const [project, setProject] = useState(false);
    const [run, setRun] = useState<Run | null>(null);
    const timer = useRef(0);
    useEffect(() => () => clearTimeout(timer.current), []);

    const need = [true, chain, project];
    const end = run ? run.stops.length * 2 - 1 : 0;
    const running = !!run && run.at < end;
    const start = (leaveOut: boolean) => {
        clearTimeout(timer.current);
        const stops = [0, 1, 2].filter((k) => need[k]).concat(3);
        const skip = leaveOut ? stops[stops.length - 2] : -1; // the last layer that should have signed
        const last = stops.length * 2 - 1;
        if (calm()) return setRun({ stops, at: last, skip });
        const go = (at: number) => {
            setRun({ stops, at, skip });
            if (at < last) timer.current = window.setTimeout(() => go(at + 1), at % 2 ? GO : SIGN);
        };
        go(0);
    };
    const change = (set: (v: boolean) => void) => (v: boolean) => {
        clearTimeout(timer.current);
        setRun(null);
        set(v);
    };

    const place = run ? run.stops[Math.min(run.stops.length - 1, Math.floor((run.at + 1) / 2))] : 0;
    const state = (k: number): State => {
        if (k < 3 && !need[k]) return 'off';
        if (!run) return 'idle';
        const i = run.stops.indexOf(k);
        if (run.at < i * 2) return 'idle';
        if (run.at === i * 2) return 'busy';
        if (k === 3) return run.skip < 0 ? 'ok' : 'bad';
        return run.skip === k ? 'bad' : 'ok';
    };
    const note = (k: number) => {
        const s = state(k);
        if (k === 3) return s === 'busy' ? 'Verifying' : s === 'ok' ? 'Accepted' : s === 'bad' ? 'Rejected' : 'Verifies';
        return s === 'off' ? 'Not required' : s === 'busy' ? 'Signing' : s === 'ok' ? 'Signed' : s === 'bad' ? 'Not signed' : 'Required';
    };
    const result = run && run.at === end ? (run.skip < 0 ? 'ok' : 'bad') : null;
    const missing = run && run.skip >= 0 ? LAYERS[run.skip as 0 | 1 | 2].name : '';
    const slide: CSSProperties = { transition: run && run.at > 0 ? `transform ${GO}ms cubic-bezier(0.5,0,0.2,1), opacity 300ms` : 'opacity 200ms' };

    return (
        <div className="container-x py-20 md:py-28">
            <div className="max-w-3xl">
                <h2 className="h-section">Configurable security</h2>
                <p className="mt-5 text-lg text-body md:text-xl">Signers approve a message, and the destination chain verifies their signatures. The VIA Layer signs every message, and you can require your own signers too.</p>
            </div>
            <div className="mt-12 grid items-stretch gap-4 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-5">
                <div className="flex flex-col gap-3">
                    {LAYERS.map(({ id, name, Icon, text }, k) => (
                        <div key={id} className={`card flex flex-1 items-start gap-4 p-5 transition-[border-color,opacity] duration-300 sm:p-6 ${need[k] ? '!border-slate-300 dark:!border-white/15' : ''}`}>
                            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${need[k] ? 'border-slate-200 bg-slate-50 text-slate-900 dark:border-white/15 dark:bg-white/[0.06] dark:text-white' : 'border-dashed border-slate-300 text-slate-400 dark:border-white/15 dark:text-slate-500'}`}><Icon size={22} strokeWidth={1.9} /></span>
                            <div className="min-w-0 flex-1">
                                <div className="flex min-h-[26px] items-center justify-between gap-3">
                                    <h3 className={`text-lg font-semibold transition-colors duration-300 ${need[k] ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>{name}</h3>
                                    {k === 0 ? <span className="whitespace-nowrap rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">On by default</span> : <Switch on={need[k]} set={change(k === 1 ? setChain : setProject)} label={name} disabled={running} />}
                                </div>
                                <p className="mt-1.5 text-body">{text}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className={`card relative flex flex-col overflow-hidden ${dots}`}>
                    <div className="flex flex-1 flex-col justify-center px-3 pb-8 pt-12 sm:px-8 sm:pt-14">
                        <div className="relative h-[136px] sm:h-[178px]">
                            {/* The line, and the part of it the message has covered */}
                            <div className="absolute top-[27px] h-[3px] overflow-hidden rounded-full bg-slate-200 dark:bg-white/10 sm:top-[41px]" style={{ left: `${AT[0]}%`, right: `${100 - AT[3]}%` }}>
                                <div className={`h-full origin-left rounded-full ${result === 'bad' ? 'bg-red-400' : result === 'ok' ? 'bg-emerald-500' : 'bg-[#00B8C4] dark:bg-via-teal'}`} style={{ ...slide, transition: `${slide.transition}, background-color 300ms`, transform: `scaleX(${run ? (AT[place] - AT[0]) / (AT[3] - AT[0]) : 0})` }} />
                            </div>
                            <div className="pointer-events-none absolute inset-x-0 top-[28px] sm:top-[42px]" style={{ ...slide, transform: `translateX(${run ? AT[place] : AT[0]}%)`, opacity: running ? 1 : 0 }}>
                                <span className="absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-cyan-400/25 dark:bg-via-teal/20"><span className="block h-3 w-3 rounded-full bg-[#00B8C4] dark:bg-via-teal" /></span>
                            </div>
                            {LAYERS.map(({ id, name, short, Icon }, k) => <Stop key={id} x={AT[k]} state={state(k)} name={name} short={short} note={note(k)}><Icon className="h-6 w-6 sm:h-8 sm:w-8" strokeWidth={1.8} /></Stop>)}
                            <Stop x={AT[3]} state={state(3)} name="VIA gateway" short="Gateway" note={note(3)}><Mark className="h-[17px] sm:h-[24px]" /></Stop>
                        </div>
                    </div>
                    <p aria-live="polite" className={`mx-4 mb-4 flex min-h-[62px] items-center justify-center rounded-xl border px-4 py-3 text-center text-[15px] transition-colors duration-300 sm:mx-6 ${result === 'ok' ? 'border-emerald-500/35 bg-emerald-50 font-medium text-emerald-800 dark:bg-emerald-500/10 dark:text-emerald-300' : result === 'bad' ? 'border-red-500/35 bg-red-50 font-medium text-red-700 dark:bg-red-500/10 dark:text-red-300' : 'border-slate-200/80 bg-white/80 text-body dark:border-white/[0.08] dark:bg-white/[0.03]'}`}>
                        {result === 'ok' ? 'Every required signature is there. Your contract receives the message.' : result === 'bad' ? `The ${missing} didn’t sign, so the destination chain rejects the message.` : 'The gateway on the destination chain verifies every required signature.'}
                    </p>
                    <div className="hairline flex flex-col gap-3 border-t bg-white/70 p-4 dark:bg-white/[0.02] sm:flex-row sm:p-6">
                        <button type="button" onClick={() => start(false)} disabled={running} className="btn-primary justify-center disabled:opacity-60 sm:flex-1"><Play size={16} className="fill-current" aria-hidden="true" /> Simulate a message</button>
                        <button type="button" onClick={() => start(true)} disabled={running} className="btn-secondary justify-center disabled:opacity-60 sm:flex-1">Leave one signature out</button>
                    </div>
                </div>
            </div>
        </div>
    );
}
