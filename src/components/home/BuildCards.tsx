import type { ComponentType } from 'react';
import { Lock } from 'lucide-react';
import { ChainMark, Comet, Disc, Done, Flip, Move, Pill, Pop, Ring, Stage, Wires, bend, bendPath, dots, face, line, u } from '../stage';
import type { Leg, P2 } from '../stage';

// "What you can build with VIA": five cards, each with one simple moving diagram

// One token moves between three chains and back. The balances change; the total never does.
function Coin() {
    return (
        <span className="flex items-center justify-center rounded-full border-[1.75px] border-[#00B8C4] bg-white shadow-[0_4px_10px_-3px_rgba(0,184,196,0.6)] dark:border-via-teal dark:bg-[#141922]" style={{ width: u(24), height: u(24) }}>
            <span className="block rounded-full bg-[#00B8C4] dark:bg-via-teal" style={{ width: u(10), height: u(10) }} />
        </span>
    );
}
function Supply({ x }: { x: number }) {
    return (
        <p className={`absolute flex -translate-x-1/2 items-center whitespace-nowrap rounded-full text-slate-500 dark:text-slate-400 ${face}`} style={{ left: u(x), top: u(9), height: u(28), padding: `0 ${u(14)}`, gap: u(6), fontSize: u(12.5), zIndex: 3 }}>
            Total supply <span className="font-semibold tabular-nums text-slate-900 dark:text-white">1,000,000</span>
        </p>
    );
}
const held = (items: [number, string][]) => (
    <Flip items={items} className="font-semibold tabular-nums text-slate-900 dark:text-white" />
);
const balance = { fontSize: u(13), lineHeight: 1.3 };
const arc = (a: number, b: number, y: number): [P2, P2, P2, P2] => [[a, y], [a + (b - a) * 0.3, y - 66], [a + (b - a) * 0.7, y - 66], [b, y]];
function AssetsWide() {
    const X = [104, 326, 548], Y = 94;
    const ab = arc(X[0], X[1], Y), bc = arc(X[1], X[2], Y);
    const back = (p: [P2, P2, P2, P2]) => bend(p[3], p[2], p[1], p[0]);
    const legs: Leg[] = [{ from: 0.04, to: 0.2, path: bend(...ab) }, { from: 0.29, to: 0.45, path: bend(...bc) }, { from: 0.54, to: 0.7, path: back(bc) }, { from: 0.79, to: 0.95, path: back(ab) }];
    return (
        <Stage w={652} h={186.6} dur={11}>
            <Wires w={652} h={186.6} d={[bendPath(...ab), bendPath(...bc)]} />
            <Supply x={326} />
            <Move legs={legs} still><Coin /></Move>
            <Ring x={X[1]} y={Y} r={30} at={[0.195, 0.695]} />
            <Ring x={X[2]} y={Y} r={30} at={[0.445]} />
            <Ring x={X[0]} y={Y} r={30} at={[0.86]} />
            <Disc x={X[0]} y={Y} r={30} chain="17000" label="Ethereum"><p style={balance}>{held([[0, '400,000'], [0.05, '300,000'], [0.94, '400,000']])}</p></Disc>
            <Disc x={X[1]} y={Y} r={30} chain="43114" label="Avalanche"><p style={balance}>{held([[0, '300,000'], [0.19, '400,000'], [0.3, '300,000'], [0.69, '400,000'], [0.8, '300,000']])}</p></Disc>
            <Disc x={X[2]} y={Y} r={30} chain="cardano" label="Cardano"><p style={balance}>{held([[0, '300,000'], [0.44, '400,000'], [0.55, '300,000']])}</p></Disc>
        </Stage>
    );
}
function AssetsNarrow() {
    const X = [70, 250], Y = 94, p = arc(X[0], X[1], Y);
    return (
        <Stage w={320} h={186} dur={7}>
            <Wires w={320} h={186} d={[bendPath(...p)]} />
            <Supply x={160} />
            <Move legs={[{ from: 0.06, to: 0.32, path: bend(...p) }, { from: 0.56, to: 0.82, path: bend(p[3], p[2], p[1], p[0]) }]} still><Coin /></Move>
            <Ring x={X[1]} y={Y} r={28} at={[0.315]} />
            <Ring x={X[0]} y={Y} r={28} at={[0.815]} />
            <Disc x={X[0]} y={Y} chain="17000" label="Ethereum"><p style={balance}>{held([[0, '600,000'], [0.07, '500,000'], [0.81, '600,000']])}</p></Disc>
            <Disc x={X[1]} y={Y} chain="cardano" label="Cardano"><p style={balance}>{held([[0, '400,000'], [0.31, '500,000'], [0.57, '400,000']])}</p></Disc>
        </Stage>
    );
}
function Assets() {
    return (
        <>
            <div className="hidden sm:block"><AssetsWide /></div>
            <div className="sm:hidden"><AssetsNarrow /></div>
        </>
    );
}

// One call leaves one chain and reaches three at the same moment
function Broadcast() {
    const ends = [{ y: 34, chain: '42161' }, { y: 93, chain: 'cardano' }, { y: 152, chain: '10' }];
    const way = (y: number): [P2, P2, P2, P2] => [[60, 93], [150, 93], [160, y], [260, y]];
    return (
        <Stage w={320} h={186} dur={5.6}>
            <Wires w={320} h={186} d={ends.map((e) => bendPath(...way(e.y)))} />
            <Ring x={60} y={93} r={29} at={[0.09]} />
            {ends.map((e) => <Comet key={e.chain} legs={[{ from: 0.1, to: 0.42, path: bend(...way(e.y)) }]} still />)}
            {ends.map((e) => <Ring key={e.chain} x={260} y={e.y} r={22} at={[0.415]} />)}
            <Disc x={60} y={93} r={29} chain="137" />
            {ends.map((e) => <Disc key={e.chain} x={260} y={e.y} r={22} chain={e.chain} />)}
            {ends.map((e) => <Done key={e.chain} x={276} y={e.y + 15} at={0.43} until={0.93} />)}
        </Stage>
    );
}

// Tokens, data, and contract calls take the same road
function Messages() {
    const lane = line([58, 84], [262, 84]);
    return (
        <Stage w={320} h={186} dur={9}>
            <Wires w={320} h={186} d={['M 58 84 L 262 84']} />
            {['Tokens', 'Data', 'Calls'].map((name, i) => (
                <Move key={name} legs={[{ from: 0.02 + i * 0.33, to: 0.29 + i * 0.33, path: lane }]} soft={0.26} still={i === 1}><Pill>{name}</Pill></Move>
            ))}
            <Ring x={262} y={84} r={29} at={[0.27, 0.6, 0.93]} />
            <Ring x={58} y={84} r={29} at={[0.01, 0.34, 0.67]} />
            <Disc x={58} y={84} r={29} chain="8453" label="Base" />
            <Disc x={262} y={84} r={29} chain="midnight" label="Midnight" />
        </Stage>
    );
}

// A reading from outside the blockchain reaches a contract: first plain, then encrypted
function Data() {
    const lane = line([88, 84], [262, 84]);
    return (
        <Stage w={320} h={186} dur={8}>
            <Wires w={320} h={186} d={['M 88 84 L 262 84']} />
            <Move legs={[{ from: 0.07, to: 0.36, path: lane }]} soft={0.3} still><Pill>21.4 °C</Pill></Move>
            <Move legs={[{ from: 0.55, to: 0.84, path: lane }]} soft={0.3}><Pill><Lock style={{ width: u(11), height: u(11) }} strokeWidth={2.6} className="text-cyan-700 dark:text-via-teal" /><span style={{ letterSpacing: '0.12em' }}>••••</span></Pill></Move>
            <Ring x={262} y={84} r={29} at={[0.34, 0.82]} />
            <div className={`absolute rounded-[14px] ${face}`} style={{ left: u(22), top: u(42), width: u(92), height: u(84), zIndex: 2, padding: u(11) }}>
                <p className="flex items-center font-medium text-slate-500 dark:text-slate-400" style={{ gap: u(5), fontSize: u(11.5) }}><span className="block rounded-full bg-emerald-500" style={{ width: u(6), height: u(6) }} /> API</p>
                <p className="font-semibold tabular-nums text-slate-900 dark:text-white" style={{ fontSize: u(15), lineHeight: 1.35, marginTop: u(3) }}><Flip items={[[0, '21.4 °C'], [0.49, '22.1 °C'], [0.97, '21.4 °C']]} /></p>
                <svg viewBox="0 0 70 18" className="absolute" style={{ left: u(11), bottom: u(10), width: u(70), height: u(18) }} fill="none" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"><path d="M 1 15 l 10 -4 l 10 3 l 10 -8 l 10 4 l 10 -6 l 10 2 l 8 -4" className="stroke-slate-300 dark:stroke-white/25" /></svg>
            </div>
            <Disc x={262} y={84} r={29} chain="56" label="BSC" />
            <div className="absolute text-center font-medium text-slate-500 dark:text-slate-400" style={{ left: u(118), width: u(112), top: u(51), fontSize: u(11.5), zIndex: 2 }}><Flip items={[[0, 'Plain'], [0.49, 'Encrypted'], [0.97, 'Plain']]} className="justify-items-center" /></div>
        </Stage>
    );
}

// People on four chains use one app
function Apps() {
    const people: { at: P2; chain: string; way: [P2, P2, P2, P2] }[] = [
        { at: [36, 38], chain: '17000', way: [[36, 38], [78, 38], [70, 74], [124, 74]] },
        { at: [284, 38], chain: '43114', way: [[284, 38], [242, 38], [250, 74], [196, 74]] },
        { at: [36, 146], chain: 'cardano', way: [[36, 146], [78, 146], [70, 110], [124, 110]] },
        { at: [284, 146], chain: 'midnight', way: [[284, 146], [242, 146], [250, 110], [196, 110]] },
    ];
    return (
        <Stage w={320} h={186} dur={9}>
            <Wires w={320} h={186} d={people.map((p) => bendPath(...p.way))} />
            {people.map((p, i) => <Comet key={p.chain} legs={[{ from: 0.03 + i * 0.19, to: 0.18 + i * 0.19, path: bend(...p.way) }]} still={i === 0} />)}
            {people.map((p, i) => <Ring key={p.chain} x={p.at[0]} y={p.at[1]} r={21} at={[0.02 + i * 0.19]} />)}
            {people.map((p) => <Disc key={p.chain} x={p.at[0]} y={p.at[1]} r={21} chain={p.chain} />)}
            <div className={`absolute rounded-[14px] ${face}`} style={{ left: u(100), top: u(40), width: u(120), height: u(106), zIndex: 2 }}>
                <div className="flex items-center border-b border-slate-200 dark:border-white/10" style={{ height: u(18), padding: `0 ${u(10)}`, gap: u(4) }}>
                    {[0, 1, 2].map((k) => <span key={k} className="block rounded-full bg-slate-300 dark:bg-white/25" style={{ width: u(4.5), height: u(4.5) }} />)}
                </div>
                <p className="font-semibold text-slate-900 dark:text-white" style={{ fontSize: u(13), padding: `${u(9)} ${u(12)} 0` }}>Your app</p>
                <span className="absolute block rounded-full bg-slate-200 dark:bg-white/10" style={{ left: u(12), top: u(49), width: u(76), height: u(5) }} />
                {people.map((p, i) => (
                    <div key={p.chain}>
                        <span className="absolute block rounded-full border border-dashed border-slate-300 dark:border-white/20" style={{ left: u(12 + i * 25), top: u(66), width: u(21), height: u(21) }} />
                        <Pop at={0.17 + i * 0.19} until={0.97} still style={{ left: u(12 + i * 25), top: u(66), width: u(21), height: u(21) }}>
                            <span className="flex h-full w-full items-center justify-center rounded-full border border-slate-200 bg-white dark:border-white/15 dark:bg-[#141922]"><ChainMark chain={p.chain} style={{ width: '64%', height: '64%' }} /></span>
                        </Pop>
                    </div>
                ))}
            </div>
        </Stage>
    );
}

const cards: { title: string; text: string; Visual: ComponentType; wide?: boolean }[] = [
    { title: 'Native cross-chain assets', text: 'Tokens and NFTs that move between chains and keep one total supply.', Visual: Assets, wide: true },
    { title: 'Broadcast', text: 'Send the same call to many chains from one transaction.', Visual: Broadcast },
    { title: 'Universal message passing', text: 'Send any data or contract call between supported chains.', Visual: Messages },
    { title: 'Web2 to Web3 data', text: 'Deliver off-chain data, plain or encrypted, into smart contracts.', Visual: Data },
    { title: 'Unified dApps', text: 'Extend your app to other chains and virtual machines, so users reach it from the chain they already use.', Visual: Apps },
];

export function BuildCards() {
    return (
        <div className="panel">
            <div className="grid gap-2 sm:grid-cols-2 md:gap-3 lg:grid-cols-3">
                {cards.map(({ title, text, Visual, wide }, i) => (
                    <div key={title} data-reveal style={{ transitionDelay: `${(i % 3) * 80}ms` }} className={wide ? 'sm:col-span-2' : ''}>
                        <article className="card card-hover flex h-full flex-col overflow-hidden">
                            <div className={`hairline border-b ${dots}`}><Visual /></div>
                            <div className="p-7">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
                                <p className="mt-2 text-body">{text}</p>
                            </div>
                        </article>
                    </div>
                ))}
            </div>
        </div>
    );
}
