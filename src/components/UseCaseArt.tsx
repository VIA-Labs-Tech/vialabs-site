import type { CSSProperties, ComponentType, ReactNode } from 'react';
import { Building2, FileText, Gem, Heart, Lock, PackageCheck, Shield, Sparkles, Sword, Thermometer, TrendingUp, Trophy, Truck, UserRound, Wallet } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { ChainMark, Comet, Disc, Done, Flip, Move, Pill, Pop, Ring, Stage, Wires, bend, bendPath, dots, face, line, u, useLoop } from './stage';
import type { Curve, Leg, P2 } from './stage';

const W = 640, H = 360; // the size every picture is drawn at
export const LOOP = 7; // seconds
interface Pose { x?: number; y?: number; r?: number; s?: number; sx?: number; sy?: number; o?: number }
const css = ({ x = 0, y = 0, r = 0, s = 1, sx = s, sy = s, o = 1 }: Pose): CSSProperties => ({ transform: `translate(${u(x)}, ${u(y)}) rotate(${r}deg) scale(${sx}, ${sy})`, opacity: o });

// The home page's own discs, lines, and cards, with a different layout for each use

const Panel = ({ dur = LOOP, children }: { dur?: number; children: ReactNode }) => <div className={`overflow-hidden rounded-[inherit] ring-1 ring-inset ring-slate-200 dark:ring-white/10 ${dots}`}><Stage w={W} h={H} dur={dur}>{children}</Stage></div>;
const at = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: u(x), top: u(y), width: u(w), height: u(h) });
const Card = ({ x, y, w, h, r = 16, z = 2, tilt, children }: { x: number; y: number; w: number; h: number; r?: number; z?: number; tilt?: number; children?: ReactNode }) => <div className={`absolute ${face}`} style={{ ...at(x, y, w, h), borderRadius: u(r), zIndex: z, transform: tilt ? `rotate(${tilt}deg)` : undefined }}>{children}</div>;
const Words = ({ x, y, w, size = 17, strong, children }: { x: number; y: number; w: number; size?: number; strong?: boolean; children: ReactNode }) => <p className={`absolute whitespace-nowrap text-center ${strong ? 'font-semibold text-slate-900 dark:text-white' : 'font-medium text-slate-500 dark:text-slate-400'}`} style={{ left: u(x - w / 2), top: u(y), width: u(w), fontSize: u(size), lineHeight: 1.25, zIndex: 3 }}>{children}</p>;
const Bar = ({ x, y, w, h = 9, dark }: { x: number; y: number; w: number; h?: number; dark?: boolean }) => <span className={`absolute block rounded-full ${dark ? 'bg-slate-400 dark:bg-slate-500' : 'bg-slate-200 dark:bg-white/10'}`} style={at(x, y, w, h)} />;
const Badge = ({ x, y, r, Icon, solid }: { x: number; y: number; r: number; Icon: LucideIcon; solid?: boolean }) => <div className={`absolute flex items-center justify-center rounded-full ${solid ? 'bg-slate-900 text-white dark:bg-white dark:text-ink-900' : `${face} text-slate-900 dark:text-white`}`} style={{ ...at(x - r, y - r, 2 * r, 2 * r), zIndex: 2 }}><Icon style={{ width: '46%', height: '46%' }} strokeWidth={1.8} /></div>;
const teal = 'bg-[#00B8C4] dark:bg-via-teal';
// A piece that stretches from one edge: a tank's level, or a bar in a chart
function Grow({ steps, axis, from, className }: { steps: [moment: number, share: number][]; axis: 'x' | 'y'; from: string; className: string }) {
    const pose = (n: number) => css(axis === 'x' ? { sx: n, sy: 1 } : { sx: 1, sy: n });
    return <div ref={useLoop(steps.map(([offset, n]) => ({ offset, easing: 'cubic-bezier(0.4,0,0.2,1)', ...pose(n) }) as Keyframe))} className={`absolute inset-0 ${className}`} style={{ transformOrigin: from, willChange: 'transform', ...pose(steps[0][1]) }} />;
}

// 1. One supply in a ring: a coin goes around, the total stays
const C: P2 = [320, 180], R = 116, spin = (a: number, b: number): Curve => (t) => { const k = ((a + (b - a) * t) * Math.PI) / 180; return [C[0] + R * Math.cos(k), C[1] + R * Math.sin(k)]; };
const Supply = () => (
    <Panel>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" fill="none"><circle cx={C[0]} cy={C[1]} r={R} strokeWidth="2" className="stroke-cyan-600/40 dark:stroke-via-teal/35" /></svg>
        <Words x={320} y={134} w={180} size={18}>Total supply</Words><Words x={320} y={157} w={220} size={30} strong>1,000,000</Words>
        <Move legs={[{ from: 0.05, to: 0.27, path: spin(-90, 30) }, { from: 0.38, to: 0.6, path: spin(30, 150) }, { from: 0.71, to: 0.93, path: spin(150, 270) }]} still><span className={`flex items-center justify-center rounded-full border-2 border-[#00B8C4] bg-white dark:border-via-teal dark:bg-[#141922]`} style={{ width: u(28), height: u(28) }}><span className={`block rounded-full ${teal}`} style={{ width: u(12), height: u(12) }} /></span></Move>
        {([[-90, '17000', 0.925], [30, '43114', 0.265], [150, 'cardano', 0.595]] as const).map(([a, chain, hit]) => { const [x, y] = spin(a, a)(0); return <span key={chain}><Ring x={x} y={y} r={33} at={[hit]} /><Disc x={x} y={y} r={33} chain={chain} /></span>; })}
        {([[438, 52, [[0, '400,000'], [0.06, '300,000'], [0.93, '400,000']]], [516, 226, [[0, '300,000'], [0.27, '400,000'], [0.39, '300,000']]], [124, 226, [[0, '300,000'], [0.6, '400,000'], [0.72, '300,000']]]] as [number, number, [number, string][]][]).map(([x, y, n]) => <Words key={x} x={x} y={y} w={120} size={20} strong><Flip items={n} className="tabular-nums" /></Words>)}
    </Panel>
);

// 2. Two tanks: one fills with locked tokens, the other drains as they're released
const Tanks = () => (
    <Panel>
        <Wires w={W} h={H} d={[bendPath([215, 66], [215, 14], [425, 14], [425, 66])]} /><Comet legs={[{ from: 0.2, to: 0.38, path: bend([215, 66], [215, 14], [425, 14], [425, 66]) }, { from: 0.66, to: 0.84, path: bend([425, 66], [425, 14], [215, 14], [215, 66]) }]} still />
        {([[150, '17000', [[0, 0.62], [0.06, 0.62], [0.2, 0.82], [0.84, 0.82], [0.96, 0.62], [1, 0.62]], 'Locked'], [360, '43114', [[0, 0.66], [0.38, 0.66], [0.5, 0.44], [0.54, 0.44], [0.66, 0.66], [1, 0.66]], 'Released']] as [number, string, [number, number][], string][]).map(([x, chain, level, word]) => (
            <span key={chain}><Card x={x} y={66} w={130} h={186} r={26}><span className="absolute overflow-hidden" style={{ inset: u(9), borderRadius: u(18) }}><Grow axis="y" from="50% 100%" steps={level} className="border-t-[3px] border-[#00B8C4] bg-[#D3F3F5] dark:border-via-teal dark:bg-via-teal/25" /></span></Card>
            <Disc x={x + 65} y={252} r={27} chain={chain} /><Words x={x + 65} y={290} w={160} size={19}>{word}</Words></span>
        ))}
        <Pop at={0.2} until={0.9} still style={{ ...at(262, 52, 34, 34), zIndex: 4 }}><span className="flex h-full w-full items-center justify-center rounded-full bg-slate-900 text-white ring-4 ring-white dark:bg-white dark:text-ink-900 dark:ring-ink-800"><Lock style={{ width: '50%', height: '50%' }} strokeWidth={2.6} /></span></Pop>
    </Panel>
);

// 3. The same NFT on two chains, and both change together
const Picture = ({ late }: { late?: boolean }) => (
    <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full"><rect width="40" height="40" fill={late ? '#16233F' : '#D9F3F5'} /><circle cx="28" cy="13" r="5" fill={late ? '#00E5E5' : '#fff'} /><path d="M0 33L12 19L21 28L29 21L40 32V40H0Z" fill={late ? '#33507A' : '#6FA9BC'} /><path d="M0 40V36L10 29L22 38L31 31L40 37V40Z" fill={late ? '#0A101E' : '#23384F'} /></svg>
);
function Night({ steps }: { steps: [number, number][] }) { return <div ref={useLoop(steps.map(([offset, opacity]) => ({ offset, opacity })))} className="absolute inset-0" style={{ opacity: 0, willChange: 'opacity' }}><Picture late /></div>; }
const Twins = () => (
    <Panel>
        <Wires w={W} h={H} d={['M 250 170 H 390']} /><Comet legs={[{ from: 0.2, to: 0.32, path: line([270, 170], [370, 170]) }, { from: 0.7, to: 0.82, path: line([270, 170], [370, 170]) }]} still />
        {([[104, -4, '17000', 0.12], [356, 4, '137', 0.3]] as const).map(([x, tilt, chain, t]) => (
            <Card key={chain} x={x} y={44} w={180} h={250} r={20} tilt={tilt}><span className="absolute overflow-hidden" style={{ ...at(12, 12, 154, 170), borderRadius: u(12) }}><Picture /><Night steps={[[0, 0], [t, 0], [t + 0.05, 1], [t + 0.5, 1], [t + 0.55, 0], [1, 0]]} /></span>
                <span className="absolute flex items-center font-semibold text-slate-900 dark:text-white" style={{ left: u(14), top: u(196), gap: u(9), fontSize: u(19) }}><ChainMark chain={chain} style={{ width: u(28), height: u(28) }} />NFT #204</span></Card>
        ))}
    </Panel>
);

// 4. A tall deposit, and a loan that stays below it
const Loan = () => (
    <Panel>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" fill="none" strokeLinecap="round"><path d="M120 280H520" className="stroke-slate-300 dark:stroke-white/20" strokeWidth="2" /><path d="M170 148H500" className="stroke-slate-300 dark:stroke-white/25" strokeWidth="2" strokeDasharray="2 9" /></svg>
        <Wires w={W} h={H} d={[bendPath([238, 84], [300, 20], [366, 60], [402, 144])]} /><Comet legs={[{ from: 0.16, to: 0.38, path: bend([238, 84], [300, 20], [366, 60], [402, 144]) }]} still />
        <span className="absolute overflow-hidden rounded-t-[14px] bg-slate-200 dark:bg-white/10" style={at(186, 84, 104, 196)} /><span className="absolute overflow-hidden rounded-t-[14px]" style={at(350, 156, 104, 124)}><Grow axis="y" from="50% 100%" steps={[[0, 1], [0.06, 1], [0.14, 0], [0.38, 0], [0.56, 1], [1, 1]]} className={teal} /></span>
        <Disc x={238} y={84} r={32} chain="17000" /><Pop at={0.4} until={0.985} still style={{ ...at(376, 130, 52, 52), zIndex: 3 }}><span className={`flex h-full w-full items-center justify-center rounded-full ${face}`}><ChainMark chain="43114" style={{ width: '58%', height: '58%' }} /></span></Pop>
        <Words x={238} y={294} w={150} size={20} strong>Deposit</Words><Words x={402} y={294} w={150} size={20} strong>Loan</Words>
    </Panel>
);

// 5. A price, a score, a temperature: each reading becomes a message
const charts: { Icon: LucideIcon; text: string; chain: string; art: ReactNode }[] = [
    { Icon: TrendingUp, text: '$2.41', chain: 'cardano', art: <><path d="M40 262L84 236L124 248L172 196L214 214L262 150L302 172L356 112V290H40Z" className="fill-[#D3F3F5] dark:fill-via-teal/15" /><path d="M40 262L84 236L124 248L172 196L214 214L262 150L302 172L356 112" className="stroke-[#00B8C4] dark:stroke-via-teal" /></> },
    { Icon: Trophy, text: '3–1', chain: '17000', art: <><path d="M96 290V96a12 12 0 0 1 12-12h64a12 12 0 0 1 12 12V290Z" className="fill-[#D3F3F5] stroke-[#00B8C4] dark:fill-via-teal/15 dark:stroke-via-teal" /><path d="M222 290V234a12 12 0 0 1 12-12h64a12 12 0 0 1 12 12v56Z" className="fill-slate-200 stroke-slate-400 dark:fill-white/10 dark:stroke-white/30" /></> },
    { Icon: Thermometer, text: '72.4°', chain: '43114', art: <><path d="M40 220C90 120 130 110 180 170S270 270 356 128V290H40Z" className="fill-[#D3F3F5] dark:fill-via-teal/15" /><path d="M40 220C90 120 130 110 180 170S270 270 356 128" className="stroke-[#00B8C4] dark:stroke-via-teal" /></> },
];
function Turn({ i, children }: { i: number; children: ReactNode }) {
    const a = i / 3, b = a + 1 / 3;
    const steps = i ? [[0, 0], [a, 0], [a + 0.03, 1], [b - 0.03, 1], [b, 0], ...(i < 2 ? [[1, 0]] : [])] : [[0, 1], [b - 0.03, 1], [b, 0], [0.98, 0], [1, 1]];
    return <div ref={useLoop(steps.map(([offset, opacity]) => ({ offset: Math.min(1, offset), opacity })))} className="absolute inset-0" style={{ opacity: i ? 0 : 1, willChange: 'opacity' }}>{children}</div>;
}
const Readings = () => (
    <Panel>
        <Wires w={W} h={H} d={['M 390 180 H 540']} /><svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full"><path d="M40 290H370" className="stroke-slate-300 dark:stroke-white/20" strokeWidth="2" strokeLinecap="round" /></svg>
        {charts.map(({ art, chain }, i) => <span key={chain}><Turn i={i}><svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{art}</svg></Turn></span>)}
        {charts.map(({ Icon, text, chain }, i) => <Move key={chain} legs={[{ from: i / 3 + 0.06, to: i / 3 + 0.25, path: line([396, 180], [536, 180]) } as Leg]} soft={0.3} still={!i} z={1}><span className="flex origin-center scale-[1.35]"><Pill><Icon style={{ width: u(14), height: u(14) }} strokeWidth={2.4} className="text-cyan-700 dark:text-via-teal" />{text}</Pill></span></Move>)}
        <Ring x={556} y={180} r={36} at={[0.245, 0.578, 0.912]} /><div className={`absolute flex items-center justify-center rounded-full ${face}`} style={{ ...at(520, 144, 72, 72), zIndex: 2 }}>{charts.map(({ chain }, i) => <Turn key={chain} i={i}><span className="flex h-full w-full items-center justify-center"><ChainMark chain={chain} style={{ width: '58%', height: '58%' }} /></span></Turn>)}</div>
    </Panel>
);

// 6. One agent at the bottom, five chains in an arch above it
const arch: { at: P2; chain: string }[] = [{ at: [96, 226], chain: '42161' }, { at: [186, 122], chain: 'cardano' }, { at: [320, 78], chain: '17000' }, { at: [454, 122], chain: '56' }, { at: [544, 226], chain: '43114' }];
const reach = ([x, y]: P2): [P2, P2, P2, P2] => [[320, 280], [320, 206], [x, y + 70], [x, y]];
const Agent = () => (
    <Panel>
        <Wires w={W} h={H} d={arch.map((a) => bendPath(...reach(a.at)))} />
        {arch.map((a, i) => <Comet key={a.chain} legs={[{ from: 0.06 + i * 0.13, to: 0.24 + i * 0.13, path: bend(...reach(a.at)) }]} still={i === 2} />)}{arch.map((a, i) => <Ring key={a.chain} x={a.at[0]} y={a.at[1]} r={31} at={[0.235 + i * 0.13]} />)}{arch.map((a) => <Disc key={a.chain} x={a.at[0]} y={a.at[1]} r={31} chain={a.chain} />)}{arch.map((a, i) => <Done key={a.chain} x={a.at[0] + 23} y={a.at[1] + 22} at={0.25 + i * 0.13} until={0.97} size={21} />)}
        <Badge x={320} y={284} r={42} Icon={Sparkles} solid />
    </Panel>
);

// 7. A checklist that a contract finishes
const Arrival = () => (
    <Panel>
        <Wires w={W} h={H} d={[bendPath([350, 180], [430, 180], [430, 150], [512, 150]), bendPath([512, 210], [430, 216], [430, 256], [350, 256])]} />
        <Comet legs={[{ from: 0.34, to: 0.5, path: bend([350, 180], [430, 180], [430, 150], [512, 150]) }]} still /><Comet legs={[{ from: 0.58, to: 0.74, path: bend([512, 210], [430, 216], [430, 256], [350, 256]) }]} />
        <Card x={76} y={58} w={274} h={244} r={22}>{([[Truck, 'Shipped', 0.1], [PackageCheck, 'Arrived', 0.28], [Wallet, 'Paid', 0.75]] as [LucideIcon, string, number][]).map(([Icon, word, t], i) => (
            <span key={word}>{i > 0 && <span className="absolute border-t hairline" style={{ left: u(20), right: u(20), top: u(6 + i * 77) }} />}<Icon className="absolute text-slate-500 dark:text-slate-400" style={{ left: u(24), top: u(33 + i * 77), width: u(26), height: u(26) }} strokeWidth={1.8} /><span className="absolute font-semibold text-slate-900 dark:text-white" style={{ left: u(66), top: u(32 + i * 77), fontSize: u(22), lineHeight: 1.25 }}>{word}</span><span className="absolute rounded-full border-2 border-slate-200 dark:border-white/15" style={at(222, 32 + i * 77, 28, 28)} /><Done x={236} y={46 + i * 77} at={t} until={0.985} size={29} /></span>
        ))}</Card>
        <Ring x={524} y={180} r={44} at={[0.495]} /><Disc x={524} y={180} r={44} chain="17000" />
    </Panel>
);

// 8. The asset sits still while its records go around it
function Orbit({ children }: { children: ReactNode }) { return <div ref={useLoop([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }])} className="absolute inset-0" style={{ transformOrigin: `${(320 / W) * 100}% 50%`, willChange: 'transform' }}>{children}</div>; }
function Upright({ x, y, children }: { x: number; y: number; children: ReactNode }) { return <div ref={useLoop([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-360deg)' }])} className={`absolute flex items-center justify-center ${face}`} style={{ ...at(x - 34, y - 38, 68, 76), borderRadius: u(12), willChange: 'transform' }}>{children}</div>; }
const Records = () => (
    <Panel dur={28}>
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" fill="none"><circle cx="320" cy="180" r="124" strokeWidth="2" className="stroke-cyan-600/40 dark:stroke-via-teal/35" /><circle cx="320" cy="180" r="82" strokeWidth="2" strokeDasharray="1 9" strokeLinecap="round" className="stroke-slate-400 dark:stroke-white/30" /></svg>
        <Badge x={320} y={180} r={54} Icon={Building2} />
        <Orbit>{(['17000', '42161', 'cardano'] as const).map((chain, i) => { const a = ((i * 120 - 90) * Math.PI) / 180; return <Upright key={chain} x={320 + 124 * Math.cos(a)} y={180 + 124 * Math.sin(a)}><FileText className="text-slate-900 dark:text-white" style={{ width: u(32), height: u(32) }} strokeWidth={1.7} /><span className={`absolute flex items-center justify-center rounded-full ${face}`} style={at(46, 50, 34, 34)}><ChainMark chain={chain} style={{ width: '60%', height: '60%' }} /></span></Upright>; })}</Orbit>
    </Panel>
);

// 9. One ID on top, and every chain below accepts it
const below: { x: number; chain: string }[] = [{ x: 150, chain: '43114' }, { x: 320, chain: 'cardano' }, { x: 490, chain: '17000' }];
const down = (x: number): [P2, P2, P2, P2] => [[320, 176], [320, 226], [x, 206], [x, 280]];
const Passport = () => (
    <Panel>
        <Wires w={W} h={H} d={below.map((b) => bendPath(...down(b.x)))} />{below.map((b, i) => <Comet key={b.chain} legs={[{ from: 0.2 + i * 0.15, to: 0.38 + i * 0.15, path: bend(...down(b.x)) }]} still={i === 1} />)}
        <Card x={196} y={36} w={248} h={142} r={20}><span className="absolute flex items-center justify-center rounded-[14px] bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-300" style={at(20, 22, 76, 96)}><UserRound style={{ width: '58%', height: '58%' }} strokeWidth={1.6} /></span><Bar x={114} y={34} w={96} h={12} dark /><Bar x={114} y={60} w={112} /><Bar x={114} y={80} w={84} /><Bar x={114} y={100} w={98} /></Card>
        <Done x={444} y={40} at={0.12} until={0.985} size={32} />
        {below.map((b, i) => <Ring key={b.chain} x={b.x} y={284} r={34} at={[0.375 + i * 0.15]} />)}{below.map((b) => <Disc key={b.chain} x={b.x} y={284} r={34} chain={b.chain} />)}{below.map((b, i) => <Done key={b.chain} x={b.x + 25} y={308} at={0.39 + i * 0.15} until={0.97} size={22} />)}
    </Panel>
);

// 10. Votes come in from the left, and the bars move
const voters: { y: number; chain: string }[] = [{ y: 74, chain: '42161' }, { y: 180, chain: 'cardano' }, { y: 286, chain: '43114' }];
const cast = (y: number): [P2, P2, P2, P2] => [[106, y], [210, y], [190, 180], [292, 180]];
const Vote = () => (
    <Panel>
        <Wires w={W} h={H} d={voters.map((v) => bendPath(...cast(v.y)))} />{voters.map((v, i) => <Comet key={v.chain} legs={[{ from: 0.14 + i * 0.2, to: 0.3 + i * 0.2, path: bend(...cast(v.y)) }]} still={i === 0} />)}{voters.map((v) => <Disc key={v.chain} x={106} y={v.y} r={33} chain={v.chain} />)}
        <Card x={288} y={76} w={284} h={208} r={22}>{([['For', [[0, 0.72], [0.06, 0.72], [0.1, 0.2], [0.3, 0.2], [0.35, 0.42], [0.5, 0.42], [0.55, 0.58], [0.7, 0.58], [0.75, 0.72], [1, 0.72]], teal, 30], ['Against', [[0, 0.28], [1, 0.28]], 'bg-slate-400 dark:bg-slate-500', 116]] as [string, [number, number][], string, number][]).map(([word, grow, color, y]) => (
            <span key={word}><span className="absolute font-semibold text-slate-900 dark:text-white" style={{ left: u(28), top: u(y), fontSize: u(21), lineHeight: 1.2 }}>{word}</span><span className="absolute overflow-hidden rounded-full bg-slate-100 dark:bg-white/10" style={at(28, y + 34, 226, 20)}><Grow axis="x" from="0 50%" steps={grow} className={`rounded-full ${color}`} /></span></span>
        ))}</Card>
    </Panel>
);

// 11. Two inventories that always match
const items: LucideIcon[] = [Shield, Gem, Heart, Sword];
const Bags = () => (
    <Panel>
        <Wires w={W} h={H} d={['M 260 229 H 376']} /><Comet legs={[{ from: 0.34, to: 0.5, path: line([268, 229], [368, 229]) }]} still />
        {([[84, '8453', 0.28], [372, '43114', 0.5]] as const).map(([x, chain, t]) => (
            <span key={chain}>{items.map((Icon, i) => { const [a, b] = [x + (i % 2) * 94, 92 + Math.floor(i / 2) * 94], fresh = i === 3, art = <Icon style={{ width: '46%', height: '46%' }} strokeWidth={1.7} />; return <Card key={i} x={a} y={b} w={86} h={86} r={18}>{fresh ? <Pop at={t} until={0.985} still style={{ inset: 0 }}><span className="flex h-full w-full items-center justify-center text-[#009AA5] dark:text-via-teal">{art}</span></Pop> : <span className="flex h-full w-full items-center justify-center text-slate-800 dark:text-slate-200">{art}</span>}</Card>; })}
            <Disc x={x + 90} y={58} r={25} chain={chain} /></span>
        ))}
    </Panel>
);

// 12. The details go dark, and the proof stays visible
function Mask({ i }: { i: number }) { const t = 0.16 + i * 0.1; return <div ref={useLoop([{ offset: 0, opacity: 1 }, { offset: 0.05, opacity: 1 }, { offset: 0.08, opacity: 0 }, { offset: t, opacity: 0 }, { offset: t + 0.04, opacity: 1 }, { offset: 1, opacity: 1 }])} className="absolute inset-0 flex items-center bg-white dark:bg-[#1B202B]" style={{ gap: u(9), willChange: 'opacity' }}>{Array.from({ length: 9 }, (_, k) => <span key={k} className="block rounded-full bg-slate-900 dark:bg-white" style={{ width: u(10), height: u(10) }} />)}</div>; }
const scanY = (t: number): Keyframe[] => [{ offset: 0, transform: `translateY(${u(0)})`, opacity: 0 }, { offset: 0.1, transform: `translateY(${u(0)})`, opacity: 0 }, { offset: 0.12, transform: `translateY(${u(0)})`, opacity: 1 }, { offset: t, transform: `translateY(${u(140)})`, opacity: 1 }, { offset: t + 0.03, transform: `translateY(${u(140)})`, opacity: 0 }, { offset: 1, transform: `translateY(${u(140)})`, opacity: 0 }];
function Scan() { return <span ref={useLoop<HTMLSpanElement>(scanY(0.46))} className={`absolute block rounded-full ${teal}`} style={{ ...at(18, 78, 324, 3), opacity: 0, willChange: 'transform, opacity', zIndex: 3 }} />; }
const Private = () => (
    <Panel>
        <Card x={140} y={40} w={360} h={280} r={24}>
            <span className="absolute border-t hairline" style={{ left: 0, right: 0, top: u(74) }} /><ChainMark chain="cardano" className="absolute" style={{ left: u(26), top: u(20), width: u(34), height: u(34) }} /><svg viewBox="0 0 60 10" className="absolute" style={at(74, 32, 60, 10)} fill="none" strokeWidth="2" strokeLinecap="round"><path d="M2 5H56M51 1L56 5L51 9" className="stroke-[#00B8C4] dark:stroke-via-teal" /></svg><ChainMark chain="midnight" className="absolute" style={{ left: u(150), top: u(20), width: u(34), height: u(34) }} /><Lock className="absolute text-slate-900 dark:text-white" style={{ right: u(26), top: u(24), width: u(27), height: u(27) }} strokeWidth={2} />
            {[0, 1, 2].map((i) => <span key={i}><Bar x={28} y={104 + i * 44} w={86} h={12} /><span className="absolute" style={at(134, 98 + i * 44, 196, 24)}><Bar x={0} y={6} w={[172, 140, 184][i]} h={12} dark /><Mask i={i} /></span></span>)}<Scan />
            <span className="absolute border-t hairline" style={{ left: 0, right: 0, top: u(226) }} /><span className="absolute font-semibold text-slate-900 dark:text-white" style={{ left: u(62), top: u(240), fontSize: u(20), lineHeight: 1.25 }}>Verified</span>
        </Card>
        <Done x={181} y={293} at={0.5} until={0.985} size={26} />
    </Panel>
);
export const art: ComponentType[] = [Supply, Tanks, Twins, Loan, Readings, Agent, Arrival, Records, Passport, Vote, Bags, Private];
