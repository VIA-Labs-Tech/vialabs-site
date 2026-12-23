import { ArrowLink, Byline, CtaBand, ExternalLink, InlineLink, PageHero, Section, SectionHeading, spotlight } from '../components/ui';
import { useReveal } from '../hooks/useReveal';
import {
    AUDITS,
    AUDIT_BRIDGE_MANAGER,
    AUDIT_CARDANO,
    AUDIT_EVM_ANASTASIA,
    AUDIT_EVM_FIREPAN,
    AUDIT_MIDNIGHT,
    AUDIT_PROTO_USD,
    AUDIT_STELLAR,
    DOCS_MIDNIGHT,
    SCAN,
    SECURITY_EMAIL,
} from '../links';

// The three layers use the approved copy from the Definable security section on How VIA works.
const layers: { title: string; note?: string; text: string }[] = [
    { title: 'VIA Layer', note: 'On by default', text: 'Signers run by VIA Labs. They confirm each message was really sent, then sign it.' },
    { title: 'Chain Layer', text: 'Add signers run by the chain itself. Messages need their signature too.' },
    { title: 'Project Layer', text: 'Add signers run by your team. Nothing reaches your contract without your signature.' },
];

// Every completed audit, newest first, as listed on the docs Audits page.
const audits: { scope: string; auditor: string; date: string; href: string }[] = [
    { scope: 'VG1 Cardano contracts', auditor: 'Anastasia Labs', date: 'August 2026', href: AUDIT_CARDANO },
    { scope: 'VG1 Midnight contracts', auditor: 'Anastasia Labs', date: 'August 2026', href: AUDIT_MIDNIGHT },
    { scope: 'VG1 USDC Bridge Manager', auditor: 'Hashlock', date: 'June 2026', href: AUDIT_BRIDGE_MANAGER },
    { scope: 'VG1 EVM contracts', auditor: 'Anastasia Labs', date: 'May 2026', href: AUDIT_EVM_ANASTASIA },
    { scope: 'VG1 Stellar contracts', auditor: 'Hashlock', date: 'May 2026', href: AUDIT_STELLAR },
    { scope: 'VG1 EVM contracts', auditor: 'Firepan', date: 'March 2026', href: AUDIT_EVM_FIREPAN },
    { scope: 'Proto-USD and CCTP contracts', auditor: 'Hashlock', date: 'April 2025', href: AUDIT_PROTO_USD },
];

export function Security() {
    useReveal();
    return (
        <main>
            <PageHero title="Security and audits">
                <p>
                    Anastasia Labs, Firepan, and Hashlock audited VIA's contracts on EVM chains, Cardano, Midnight, and Stellar. Every report is
                    public.
                </p>
                <p>This page lists each audit and shows who must sign a message before it is delivered.</p>
                <Byline />
            </PageHero>

            <Section>
                <div data-reveal>
                    <SectionHeading title="Who signs a message?" intro="The VIA Layer signs every message. You can choose what else must sign it." />
                </div>
                <div className="grid gap-4 md:grid-cols-3" onPointerMove={spotlight}>
                    {layers.map(({ title, note, text }, i) => (
                        <div key={title} data-reveal style={{ transitionDelay: `${i * 80}ms` }}>
                            <div className="card card-hover spotlight h-full p-7">
                                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h3>
                                {note && <p className="mt-1 text-sm text-muted">{note}</p>}
                                <p className="mt-3 text-body">{text}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <p className="mt-8 text-lg text-body">Every active layer must sign. If one does not, the destination chain rejects the message.</p>
                <ArrowLink to="/overview#security" className="link-arrow mt-6">See a simulated message pass each layer</ArrowLink>
            </Section>

            <Section tone="white">
                <div className="grid lg:grid-cols-12 gap-12">
                    <div className="lg:col-span-5">
                        <h2 className="h-section">What does the destination chain verify?</h2>
                    </div>
                    <div className="lg:col-span-7 text-lg text-body space-y-4">
                        <p>A message is verified on the destination chain. The gateway there checks the signatures from every active layer. Then it calls messageProcess on your contract.</p>
                        <p>Relayers can't change a message. The gateway rejects any message without the required signatures.</p>
                        <p>
                            Each message can be delivered only once. Your contract accepts messages only from the gateway and only from the
                            contracts you configure.
                        </p>
                        <p>
                            Midnight is the exception. VIA's contract on Midnight has no on-chain signature check yet. It accepts a message only
                            from a relayer on its approved list.
                        </p>
                        <ExternalLink href={DOCS_MIDNIGHT} className="link-arrow text-base">How delivery works on Midnight</ExternalLink>
                        <p>
                            By default, VIA Labs runs the signers and relayers for your project. Teams that want more control can run their own
                            signers in the Project Layer. If you also need your own relayers, talk to us.
                        </p>
                    </div>
                </div>
            </Section>

            <Section id="audits">
                <div data-reveal>
                    <SectionHeading
                        title="Which audits has VIA completed?"
                        intro="Seven audits are complete. VG1 is short for VIA Gateway 1, VIA's production contracts. Audit findings were resolved or acknowledged."
                    />
                    <ul className="card overflow-hidden divide-y divide-slate-200/80 dark:divide-white/[0.07]">
                        {audits.map(({ scope, auditor, date, href }) => (
                            <li key={`${auditor} ${scope}`} className="grid gap-1 px-6 py-5 sm:grid-cols-[1fr_9rem_auto] sm:items-center sm:gap-6">
                                <div>
                                    <h3 className="font-semibold text-slate-900 dark:text-white">{scope}</h3>
                                    <p className="text-body">{auditor}</p>
                                </div>
                                <p className="text-body">{date}</p>
                                <a
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="link-inline justify-self-start"
                                    aria-label={`Read the ${auditor} report on the ${scope}`}
                                >
                                    Read the report
                                </a>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-8">
                        <ExternalLink href={AUDITS}>Audits in the developer docs</ExternalLink>
                    </div>
                </div>
            </Section>

            <Section tone="white">
                <div data-reveal>
                    <SectionHeading title="How do I check a message or report a problem?" />
                </div>
                <div className="grid gap-4 md:grid-cols-2" onPointerMove={spotlight}>
                    <div className="card spotlight p-8" data-reveal>
                        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Look up a message</h3>
                        <p className="mt-3 text-body">
                            You can look up any message on <InlineLink href={SCAN}>VIA Scan</InlineLink>, from the source chain to the destination.
                        </p>
                    </div>
                    <div className="card spotlight p-8" data-reveal style={{ transitionDelay: '80ms' }}>
                        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">Report a vulnerability</h3>
                        <p className="mt-3 text-body">
                            Email <a href={`mailto:${SECURITY_EMAIL}`} className="link-inline">{SECURITY_EMAIL}</a>.
                        </p>
                    </div>
                </div>
            </Section>

            <div data-reveal>
                <CtaBand />
            </div>
        </main>
    );
}
