import { Link } from 'react-router-dom';
import { ArrowLink, Byline, CtaBand, ExternalLink, KeyFacts, LAST_UPDATED, PageHero, Section, SectionHeading } from '../components/ui';
import { useReveal } from '../hooks/useReveal';
import { DOCS_CARDANO } from '../links';

const INTRO_POST = '/blog/anytoany-bridge-swap-route';

// AnyToAny is not live on mainnet. Everything it will do stays in the future tense.
export function AnyToAny() {
    useReveal();
    return (
        <main>
            <PageHero title="AnyToAny">
                <p>
                    AnyToAny will be a bridge, swap, and route aggregator for Cardano. It will move assets from major EVM chains and exchanges
                    straight into Cardano, and back, in a single flow.
                </p>
                <p>AnyToAny is not live on mainnet yet. The testnet version opens to the public soon.</p>
                <p>
                    <ArrowLink to={INTRO_POST} className="btn-primary">Read how it works</ArrowLink>
                </p>
                <Byline />
            </PageHero>

            <Section>
                <div className="grid lg:grid-cols-12 gap-12">
                    <div className="lg:col-span-5">
                        <h2 className="h-section">What will AnyToAny do?</h2>
                    </div>
                    <div className="lg:col-span-7 text-lg text-body space-y-4">
                        <p>AnyToAny will turn stablecoins and tokens on EVM chains into any Cardano token, and back, in one step.</p>
                        <p>
                            Cardano's decentralized exchanges (DEXs), lending markets, and vaults need liquidity from other chains. AnyToAny will
                            deliver it.
                        </p>
                        <p>
                            AnyToAny will aggregate and route. Aggregation means it will use other cross-chain routes. Routing means it will
                            combine those routes with VIA's own.
                        </p>
                    </div>
                </div>
            </Section>

            <Section tone="white">
                <div className="grid lg:grid-cols-12 gap-12">
                    <div className="lg:col-span-5">
                        <h2 className="h-section">How does AnyToAny relate to VIA?</h2>
                    </div>
                    <div className="lg:col-span-7 text-lg text-body space-y-4">
                        <p>
                            VIA is a cross-chain messaging protocol. Teams build token transfers, bridges, swaps, and other apps on top of it.
                            AnyToAny is one of those apps, and VIA Labs is building it.
                        </p>
                        <p>VIA is live on Cardano mainnet today, where it carries messages between Cardano and Midnight.</p>
                        <p className="flex flex-col gap-3 text-base sm:flex-row sm:gap-8">
                            <ArrowLink to="/overview">How VIA works</ArrowLink>
                            <ExternalLink href={DOCS_CARDANO}>Build on Cardano</ExternalLink>
                        </p>
                    </div>
                </div>
            </Section>

            <Section>
                <div data-reveal>
                    <SectionHeading title="What is live today?" intro={`As of ${LAST_UPDATED}.`} />
                    <KeyFacts
                        rows={[
                            ['Mainnet', 'AnyToAny is not live on mainnet.'],
                            [
                                'Testnet',
                                'The first version is running on testnet internally and opens to the public soon. It starts with stablecoin transfers between Cardano Preprod and EVM testnets.',
                            ],
                            [
                                'Funding',
                                <>
                                    Two programs in the Cardano ecosystem support the build:{' '}
                                    <Link to="/blog/cardano-prime-cohort" className="link-inline">Cardano PRIME</Link>, run by AlphaGrowth, and the{' '}
                                    <Link to="/blog/catalyst-pilot-2026" className="link-inline">Catalyst Pilot 2026</Link>.
                                </>,
                            ],
                            ['Builders', 'VIA Labs, with TxPipe on the Cardano contracts.'],
                        ]}
                    />
                    <div className="mt-8">
                        <ArrowLink to="/blog">More on the blog</ArrowLink>
                    </div>
                </div>
            </Section>

            <div data-reveal>
                <CtaBand />
            </div>
        </main>
    );
}
