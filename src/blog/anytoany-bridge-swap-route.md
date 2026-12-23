---
title: "AnyToAny: Bridge, Swap, and Route Between Cardano and EVM"
date: 2026-12-14
description: "Moving a token from Ethereum, Base, or Arbitrum into Cardano takes four steps today. AnyToAny makes it one. Here is how it routes, who backs it, and when it ships."
image: /images/blog/anytoany-cover.jpg
xpost: https://x.com/VIA_Labs/status/2132477754352214052
---

If you spend most of your time on Ethereum, Base, or Arbitrum, you have probably ignored Cardano DeFi for a pretty practical reason: getting capital onto the chain takes too many hops, and getting it back out takes way too long. Even when yields, tokens, or apps on Cardano look interesting, a multi-step bridging process and a nine-hour exit wait are enough to make most traders close the page—and they leave Cardano protocols cut off from the outside liquidity they need to grow.

We are building **AnyToAny** to remove that friction. Powered by VIA Labs' cross-chain messaging network, AnyToAny is a bridge-agnostic **universal liquidity router** that combines bridging, swaps, aggregation, and multi-path routing in a single protocol. Cardano is our starting point, with the architecture built to expand to additional virtual machines over time.

## Why Cardano?

The ecosystems that endure in crypto usually combine a distinct technical architecture with deep community conviction, and connect them with liquidity from the broader market. Cardano has the foundation in place with active DEXs, lending markets, vaults, and canonical USDCx settlement. What it has lacked is a fast, low-friction onramp and offramp that works naturally for everyday EVM users and the Cardano protocols competing for their liquidity.

Two Cardano programs back AnyToAny to fix that, each supporting a different part of the rollout:

- **Project Catalyst Pilot 2026:** Selected as 1 of 7 teams funded from 117 applications ([read the AnyToAny proposal](https://app.projectcatalyst.io/proposals/224ce4c8-fd0f-4cb1-a08c-9d04908c4f88)). Catalyst Pilot ties its funding directly to milestones, mainnet delivery, and verified onchain usage. For AnyToAny, this backing focuses on core swapping, everyday DeFi usability, and getting early integrations live so users and builders can put the router to work on mainnet.
- **Cardano PRIME (operated by AlphaGrowth):** VIA Labs is 1 of 9 teams in the first cohort of [Cardano PRIME](https://alphagrowth.io/blog/hot-takes-cardano-prime-builders-vol1-with-alpha-growth/), a community-approved mandate to bring DeFi liquidity to Cardano. While Catalyst focuses on mainnet swapping and usability, PRIME handles the heavy lifting required for ecosystem-wide scaling—funding independent security audits through AlphaGrowth's audit partners, coordinating integrations across Cardano protocols to onboard new liquidity, and backing a yield-generation expansion of AnyToAny, which sits outside the Catalyst grant scope.

![AnyToAny's two backers: the Catalyst Pilot 2026 and Cardano PRIME](/images/blog/anytoany-catalyst-and-prime.webp)

Together, the two programs cover distinct parts of AnyToAny, turning treasury funding into shared, audited infrastructure that the whole of the Cardano ecosystem (and institutions looking to come to Cardano) can benefit from. Once AnyToAny is live, any wallet, DEX, lending protocol, or vault on Cardano can easily plug into external liquidity to power their respective dApps.

## How Liquidity Reaches Cardano Today

Most onchain capital sits on EVM networks like Ethereum, Base, and Arbitrum. Today, if you hold a token on one of those chains and want to buy a Cardano asset, here is what you have to do:

1. Swap your starting token for ETH.
2. Swap ETH into USDC.
3. Bridge USDC into USDCx, Cardano's 1:1 USDC-backed stablecoin, via Circle xReserve.
4. Head to a Cardano DEX and swap USDCx for the token you actually wanted.

![Today: four steps to reach a Cardano token. With AnyToAny: one step](/images/blog/anytoany-four-steps-or-one.webp)

Every hop adds gas, slippage, and friction. Onboarding from either direction (Cardano or EVM) means waiting extensive periods of time for blockchain finality. For example, moving USDC into Cardano via xReserve takes roughly **15 to 25 minutes for Ethereum finality**, and moving USDCx out to an EVM chain takes even longer: xReserve waits for 1,620 Cardano blocks, which is **roughly 9 hours for Cardano finality**.

Upcoming protocol upgrades like Ouroboros Peras are designed to speed up Cardano block finality significantly, which will improve canonical USDCx transfers overall. Even so, whether that exit wait drops to thirty minutes or five, relying on a single liquidity source still leaves users and apps exposed to delays or single-route bottlenecks.

This also negatively affects the ecosystem on a dApp level. Any Cardano DEX, lending market, or wallet that relies solely on xReserve inherits the finality waiting period and forces users to juggle manual swaps across multiple websites.

## AnyToAny Offers Options

AnyToAny compresses the multi-step dance into one execution step. Using AnyToAny, users simply connect their EVM and Cardano wallets, select a source token and a desired destination token, and hit swap. Behind the scenes, AnyToAny routes directly to/from Cardano DEX liquidity so nobody needs to hop across external sites to finish a trade. At launch, AnyToAny will connect EVM and Cardano through two complementary routes. See the table below:

| Route | How it moves funds | Timing | Best for |
| --- | --- | --- | --- |
| **Standard Route (xReserve)** | xReserve | About 15 to 25 minutes entering Cardano, about 9 hours exiting Cardano | Cost-sensitive transfers or larger moves where waiting is not an issue |
| **AnyToAny Fast** | Lock-and-release pools of USDC and USDCx operated by VIA Labs | Funds arrive in minutes | Active traders, DeFi users, and apps that want quick access to funds between many chains |

For builders, this architecture is the main reason to integrate AnyToAny rather than building directly and exclusively on xReserve. One integration using AnyToAny gives protocols canonical xReserve settlement, fast two-way transfers, and native token-to-token swaps without locking liquidity into a single provider. Because AnyToAny is bridge-agnostic, every new bridge that connects to Cardano becomes another option AnyToAny can plug in rather than another fragmented silo.

AnyToAny brings bridges together in two simple ways:

- **Aggregation:** Listing multiple transfer options side by side on a single front end so users and protocols can compare speed and cost and pick the best path for any transfer.
- **Routing:** Splicing two separate paths together into one single transfer. For example, chaining Circle's CCTP with xReserve at launch, with the flexibility to plug in additional providers such as LayerZero, IBC, or others as they come online. **Integrating AnyToAny does not lock a protocol to one provider**, and while no specific third-party additions are promised upfront, new options can be added seamlessly as the ecosystem grows.

## Built Without the Usual Bridge Compromises

Cross-chain infrastructure has earned a healthy level of skepticism. Historically, bridge failures have tended to trace back to two architectural bottlenecks: massive centralized pools of locked user deposits sitting as a single target, and proprietary wrapped tokens where the bridge operator owns the underlying token contract and pegs break if the bridge stops. AnyToAny is architected to sidestep both:

- **Burn-and-mint instead of a single "big vat" of liquidity:** AnyToAny primarily uses USDC as its core liquidity token. USDC is natively burned and minted across chains through Circle's CCTP and xReserve rather than parked inside a centralized vat of liquidity. AnyToAny Fast routes rely on dedicated destination pools and, in Phase 2 (see Roadmap below), offer partner-managed yield vaults to enable LPs to earn yield from deposited funds.
- **Native assets, never proprietary wrapped IOUs:** Transfers settle in native tokens and canonical stablecoins like USDC and USDCx, avoiding custom VIA-branded wrapped assets that fracture DEX liquidity or leave users holding bridge-controlled contracts.
- **Security-first fee calibration:** Fee schedules are engineered directly from the audited security model, verification mechanics, and liquidity economics rather than set arbitrarily ahead of launch. Final fee structures will be published alongside the mainnet release specification.
- **Cardano-native engineering and independent audits:** The Cardano smart contracts are being built alongside [TxPipe](https://txpipe.io/), and every set of contracts (both EVM and Cardano contracts for Phase 1, and the vault contracts for Phase 2) will undergo an independent audit by an AlphaGrowth audit partner before handling mainnet funds.

## Roadmap

AnyToAny rolls out in two audited phases:

### Phase 1: Core Routing, Aggregation, and Swaps

Our initial v1 build is running on testnet internally, and we plan to open it to the public soon. It will launch starting with cross-chain stablecoin transfers between Cardano Preprod and EVM testnets. From there, we will roll out v2 with native token swaps and multi-route aggregation, followed by integration documentation and an independent audit by an AlphaGrowth audit partner… all culminating in a mainnet launch.

### Phase 2: Yield-Backed Fast Liquidity

Fast bridges usually face an ugly capital-efficiency trade-off: if stablecoins sit idle on the destination chain waiting to fulfill transfers, that “dead liquidity” earns nothing, which either keeps pools shallow or forces user fees up to compensate.

Phase 2 of AnyToAny solves that problem with audited yield vaults. Through vault partners we will announce closer to launch, the stablecoin liquidity backing AnyToAny Fast is put to work earning yield while it waits, yet remains ready to fulfill cross-chain transfers. That dual role lets liquidity providers keep capital productive while giving Cardano users and protocols deeper, more sustainable fast routes.

![AnyToAny roadmap in two phases](/images/blog/anytoany-roadmap.webp)

## Build With Us

Building a wallet, DEX, lending protocol, or other dApp? We are actively collecting Letters of Intent (LOIs) from teams planning to integrate AnyToAny, starting with v1 and expanding into v2 as swaps and fast routes roll out. For engineering teams looking to move quickly, we also plan to share early devnet integration docs for rapid testing.

If you are looking for early access to devnet docs or want to discuss an integration, DM @VIA_Labs on X, email us at hello@vialabs.tech, or join our Discord (invite code: 3unZnQxXpR) and open a ticket. For everyone else, follow @VIA_Labs on X and keep your eyes peeled in the next week for the v1 testnet release!

## About the Partners

**About VIA Labs:** VIA Labs is a cross-chain messaging protocol natively connecting over 150 EVM and non-EVM blockchains. With more than four years in production, over 20 million cross-chain messages delivered, and zero exploits, VIA Labs provides the underlying messaging infrastructure powering AnyToAny and is a Circle Alliance Partner. Learn more at [vialabs.tech](https://vialabs.tech/) or follow @VIA_Labs on X.

**About Project Catalyst:** Catalyst is Cardano's open grant program, funded by the Cardano treasury and run by the Cardano Foundation. It rewards adoption: experts select teams with working products, and most of each grant is paid after the team's use on mainnet is verified. Catalyst has funded over 2,200 projects. Learn more at [projectcatalyst.io](https://projectcatalyst.io/) or follow @Catalyst_onX on X.

**About Cardano PRIME:** Cardano PRIME is a 12-month community-approved mandate operated by AlphaGrowth to grow durable DeFi liquidity on Cardano through protocol readiness, independent security audits, responsible incentives, and net-new capital onboarding. Learn more at [Cardano PRIME](https://alphagrowth.io/cardano-prime/) or follow @Cardano_Prime and @alphagrowth1 on X.

**About TxPipe:** TxPipe is a Cardano engineering studio building open-source developer tools and blockchain infrastructure, including Dolos, Pallas, Oura, and Tx3, alongside smart contract engineering and security auditing services. TxPipe is collaborating with VIA Labs on AnyToAny's Cardano smart contracts. Learn more at [txpipe.io](https://txpipe.io/) or follow @txpipe_tools on X.
