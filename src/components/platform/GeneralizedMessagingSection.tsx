import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Coins, Database, Image as ImageIcon } from 'lucide-react';
import { ChainMark, Pill, Tick, calm, dots, face, u, useSeen } from '../stage';
import type { CSSProperties } from 'react';

// "Tokens, NFTs, and any data": one contract sends, another receives, and the message carries something different
// each time. It uses the same cards, panel, and moving message as the security section above it.

function Art() {
    return (
        <svg viewBox="0 0 40 40" className="h-full w-full rounded-[9px]" aria-hidden="true">
            <defs><linearGradient id="nft-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#C9F3F5" /><stop offset="1" stopColor="#E9D9FA" /></linearGradient></defs>
            <rect width="40" height="40" fill="url(#nft-sky)" /><circle cx="28" cy="13" r="5" fill="#fff" /><path d="M0 33 L12 19 L21 28 L29 21 L40 32 V40 H0 Z" fill="#22708A" opacity="0.75" /><path d="M0 40 V36 L10 29 L22 38 L31 31 L40 37 V40 Z" fill="#0F172A" opacity="0.8" />
        </svg>
    );
}
const LOADS: { name: string; text: string; Icon: typeof Coins; pill: string; big: string; small: string; art: ReactNode }[] = [
    { name: 'Tokens', text: 'Move a balance from one chain to another.', Icon: Coins, pill: '100 tokens', big: '100 tokens', small: 'In an account', art: <Coins className="h-[58%] w-[58%]" strokeWidth={1.8} /> },
    { name: 'NFTs', text: 'Move an NFT, or update its details on every chain.', Icon: ImageIcon, pill: 'NFT #204', big: 'NFT #204', small: 'And its details', art: <Art /> },
    { name: 'Any data', text: 'Send contract state, such as the result of a vote.', Icon: Database, pill: 'Vote result', big: 'Vote passed', small: '1,204 to 310', art: <Database className="h-[56%] w-[56%]" strokeWidth={1.8} /> },
];
const BEATS = [1100, 1250, 2300]; // it sits in the first contract, crosses, then rests in the second

function Contract({ chain, name, full, load, side }: { chain: string; name: string; full: boolean; load: number; side: 'from' | 'to' }) {
    return (
        <div className={`absolute rounded-[18px] ${face}`} style={{ width: 'calc(var(--u) * var(--card))', height: u(168), top: `calc(50% - ${u(84)})`, [side === 'from' ? 'left' : 'right']: 'calc(var(--u) * var(--edge))', zIndex: 2, padding: u(16) } as CSSProperties}>
            <p className="flex items-center font-medium text-slate-500 dark:text-slate-400" style={{ gap: u(8), fontSize: u(13) }}><ChainMark chain={chain} style={{ width: u(20), height: u(20) }} /> {name}</p>
            <p className="font-semibold text-slate-900 dark:text-white" style={{ fontSize: u(15.5), marginTop: u(4) }}>Your contract</p>
            <div className="absolute border-t border-slate-200 dark:border-white/10" style={{ left: u(16), right: u(16), top: u(70) }} />
            {/* Every kind of content stays in place and fades on its own, so the old one leaves as itself */}
            {LOADS.map((l, i) => {
                const on = full && i === load;
                return (
                    <div key={l.name} className="absolute flex items-center transition-[opacity,transform] duration-300" style={{ left: u(16), right: u(12), bottom: u(18), gap: u(10), opacity: on ? 1 : 0, transform: on ? 'none' : 'scale(0.94)', transitionDelay: on ? '140ms' : '0ms' }}>
                        <span className="flex shrink-0 items-center justify-center rounded-[10px] bg-slate-100 text-slate-700 dark:bg-white/[0.08] dark:text-slate-200" style={{ width: u(42), height: u(42) }}>{l.art}</span>
                        <span className="min-w-0">
                            <span className="block whitespace-nowrap font-semibold text-slate-900 dark:text-white" style={{ fontSize: u(14.5), lineHeight: 1.3 }}>{l.big}</span>
                            <span className="block whitespace-nowrap text-slate-500 dark:text-slate-400" style={{ fontSize: u(11.5), lineHeight: 1.35 }}>{l.small}</span>
                        </span>
                    </div>
                );
            })}
            <p className="absolute text-slate-400 transition-opacity duration-300 dark:text-slate-500" style={{ left: u(16), bottom: u(30), fontSize: u(13), opacity: full ? 0 : 1, transitionDelay: full ? '0ms' : '200ms' }}>{side === 'from' ? 'Sent' : 'Waiting for a message'}</p>
            {side === 'to' && <span className="absolute transition-opacity duration-300" style={{ right: u(14), top: u(16), opacity: full ? 1 : 0 }}><Tick on size={20} /></span>}
        </div>
    );
}

export default function Payloads() {
    const box = useRef<HTMLDivElement>(null);
    const seen = useSeen(box);
    const [{ load, beat }, set] = useState({ load: 1, beat: 2 });
    const [stay, setStay] = useState(false);
    useEffect(() => {
        if (!seen || calm()) return;
        const id = window.setTimeout(() => set((s) => (s.beat < 2 ? { ...s, beat: s.beat + 1 } : { load: stay ? s.load : (s.load + 1) % LOADS.length, beat: 0 })), BEATS[beat]);
        return () => clearTimeout(id);
    }, [seen, beat, load, stay]);
    const pick = (i: number) => {
        setStay(true);
        set({ load: i, beat: calm() ? 2 : 0 });
    };
    return (
        <div>
            <div className="max-w-3xl">
                <h2 className="h-section">Tokens, NFTs, and any data</h2>
                <p className="mt-5 text-lg text-body md:text-xl">VIA carries any data your contract can encode. A message can move a token, update an NFT, or carry contract state to another chain.</p>
            </div>
            <div ref={box} className="mt-12 grid items-stretch gap-4 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-5">
                <div className="flex flex-col gap-3">
                    {LOADS.map(({ name, text, Icon }, i) => (
                        <button key={name} type="button" onClick={() => pick(i)} aria-pressed={i === load} className={`card flex flex-1 items-center gap-4 p-5 text-left transition-[border-color] duration-300 hover:!border-slate-400 dark:hover:!border-white/30 sm:p-6 ${i === load ? '!border-slate-300 dark:!border-white/15' : ''}`}>
                            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border transition-colors duration-300 ${i === load ? 'border-slate-900 bg-slate-900 text-white dark:border-white dark:bg-white dark:text-ink-900' : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-white/15 dark:bg-white/[0.06] dark:text-slate-300'}`}><Icon size={22} strokeWidth={1.9} /></span>
                            <span>
                                <span className="block text-lg font-semibold text-slate-900 dark:text-white">{name}</span>
                                <span className="mt-1 block text-body">{text}</span>
                            </span>
                        </button>
                    ))}
                </div>
                <div className={`card relative flex items-center overflow-hidden ${dots}`}>
                    {/* A phone gets narrower contracts on a smaller stage, so everything in them is larger */}
                    <div className="relative aspect-[460/240] w-full sm:aspect-[640/310]" style={{ containerType: 'inline-size' } as CSSProperties} aria-hidden="true">
                        <div className="absolute inset-0 [--card:168] [--edge:10] [--u:calc(100cqw/460)] sm:[--card:208] sm:[--edge:26] sm:[--u:calc(100cqw/640)]">
                            <svg viewBox="0 0 640 310" className="absolute inset-0 h-full w-full" fill="none" strokeWidth={2}><path d="M 220 155 H 420" className="stroke-cyan-600/40 dark:stroke-via-teal/35" /></svg>
                            <Contract side="from" chain="43114" name="Avalanche" load={load} full={beat === 0} />
                            <Contract side="to" chain="cardano" name="Cardano" load={load} full={beat === 2} />
                            <div key={load} className="absolute left-0" style={{ top: '50%', zIndex: 1, transform: `translateX(${beat === 0 ? 29.6875 : 70.3125}cqw)`, opacity: beat === 1 ? 1 : 0, transition: beat === 1 ? `transform ${BEATS[1]}ms cubic-bezier(0.45,0,0.3,1), opacity 160ms` : 'opacity 160ms' }}>
                                <div className="-translate-x-1/2 -translate-y-1/2"><Pill>{LOADS[load].pill}</Pill></div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
