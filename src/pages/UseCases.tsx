import { useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { ChevronDown } from 'lucide-react';
import { ArrowLink, CtaBand, ExternalLink, PageHero } from '../components/ui';
import { calm, useSeen } from '../components/stage';
import { LOOP, art } from '../components/UseCaseArt';
import {
    BURN_MINT,
    CONTRACT_SOURCE,
    DOCS_FAQ,
    DOCS_MIDNIGHT,
    HELLO_WORLD,
    LOCK_RELEASE,
    PRIVATE_ORACLE,
    REF_INTEGRATION,
    SUPPORTED_NETWORKS,
    TECH_OVERVIEW,
    WORK_WITH_US,
} from '../links';

// Each use case is a name, one line, and the page to read next. Its picture is in UseCaseArt, in the same order.
const useCases = [
    { title: 'Stablecoins and tokens', text: 'Put one token on many chains and keep one total supply.', href: BURN_MINT },
    { title: 'Liquidity transfers', text: 'Lock tokens on one chain and release them from a pool on another.', href: LOCK_RELEASE },
    { title: 'NFTs', text: 'Move NFTs between chains and keep their artwork in sync.', href: REF_INTEGRATION },
    { title: 'DeFi', text: 'Deposit on one chain and borrow on another.', href: TECH_OVERVIEW },
    { title: 'Oracles and data feeds', text: 'Bring prices, scores, and sensor readings to any connected chain.', href: PRIVATE_ORACLE },
    { title: 'AI agents', text: 'Let an agent send instructions to contracts on other chains.', href: HELLO_WORLD },
    { title: 'Enterprise systems', text: 'Release a payment when your warehouse says the goods arrived.', href: WORK_WITH_US },
    { title: 'Real-world assets', text: 'Keep the asset on one chain and share its ownership records with others.', href: HELLO_WORLD },
    { title: 'Identity and credentials', text: 'Check a user once and accept the result on other chains.', href: DOCS_FAQ },
    { title: 'Governance', text: 'Let holders vote from their own chain and count the result on one.', href: SUPPORTED_NETWORKS },
    { title: 'Gaming', text: 'Give players the same items on every chain your game uses.', href: CONTRACT_SOURCE },
    { title: 'Privacy with Midnight', text: 'Connect Cardano to Midnight, a chain built for data protection.', href: DOCS_MIDNIGHT },
];

// Twelve names and one picture at a time. On a wide screen the picture sits beside the list, and it moves on
// by itself until the visitor picks a name. On a phone it opens under the name. Every line stays in the page's
// HTML, so search tools read all twelve.
export function UseCases() {
    const [on, setOn] = useState(0);
    const [picked, setPicked] = useState(false);
    const [over, setOver] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    const seen = useSeen(ref);
    useEffect(() => {
        if (picked || over || !seen || calm() || !window.matchMedia('(min-width: 1024px)').matches) return;
        const t = window.setTimeout(() => setOn((on + 1) % useCases.length), LOOP * 1000);
        return () => clearTimeout(t);
    }, [on, picked, over, seen]);
    const pick = (i: number, e: MouseEvent<HTMLButtonElement>) => {
        const button = e.currentTarget, y = button.getBoundingClientRect().top;
        flushSync(() => { setPicked(true); setOn(i); });
        // On a phone, the one above closes. Keep the name the visitor tapped where it was.
        window.scrollBy({ top: button.getBoundingClientRect().top - y, behavior: 'instant' });
    };
    return (
        <main>
            <PageHero title="Designed for any application">
                <p className="[text-wrap:balance]">VIA carries any data between smart contracts. Here's where teams often start.</p>
            </PageHero>

            <section className="container-x py-14 md:py-24">
                <div ref={ref} className="relative" onPointerEnter={() => setOver(true)} onPointerLeave={() => setOver(false)} onFocus={() => setOver(true)} onBlur={() => setOver(false)}>
                    <ul className="border-t hairline lg:w-[38.5%]">
                        {useCases.map(({ title, text, href }, i) => {
                            const Art = art[i];
                            return (
                            <li key={title} className="border-b hairline">
                                <h2>
                                    <button type="button" aria-expanded={i === on} aria-controls={`use-${i}`} onClick={(e) => pick(i, e)} className={`flex w-full items-center justify-between gap-4 py-3.5 text-left text-xl font-semibold tracking-tight md:text-2xl ${i === on ? 'text-slate-900 dark:text-white' : 'text-slate-500 hover:text-slate-900 dark:hover:text-white'}`}>
                                        {title}<ChevronDown size={20} className={`shrink-0 text-slate-400 transition-transform lg:hidden ${i === on ? 'rotate-180' : ''}`} aria-hidden="true" />
                                    </button>
                                </h2>
                                <div id={`use-${i}`} hidden={i !== on} className="pb-8 pt-2 lg:absolute lg:inset-y-0 lg:right-0 lg:w-[56%] lg:p-0">
                                    <div className="lg:sticky lg:top-28">
                                        <div className="aspect-[16/9] overflow-hidden rounded-2xl lg:rounded-[1.75rem]">
                                            {i === on && <Art />}
                                        </div>
                                        <p className="mt-5 text-lg leading-snug text-slate-700 [text-wrap:balance] dark:text-slate-300 lg:mt-8 lg:max-w-xl lg:text-2xl lg:leading-snug">{text}</p>
                                        <ExternalLink href={href} className="link-arrow mt-3 lg:mt-4">Read more<span className="sr-only"> about {title}</span></ExternalLink>
                                    </div>
                                </div>
                            </li>
                            );
                        })}
                    </ul>
                </div>
                <p className="mt-10 text-body md:text-lg">
                    <span className="mr-2.5 inline-block h-2 w-2 rounded-full bg-emerald-500 align-middle" aria-hidden="true" /><strong className="font-semibold text-slate-900 dark:text-white">Live on mainnet:</strong> USDM, the fiat-backed stablecoin from Moneta, moves between Cardano and Midnight using VIA. <ArrowLink to="/blog/usdm-cardano-to-midnight" className="link-arrow whitespace-nowrap">See how</ArrowLink>
                </p>
            </section>

            <CtaBand title="Not on this list?" text="VIA carries any data your contract can encode. Tell us what you want to build." />
        </main>
    );
}
