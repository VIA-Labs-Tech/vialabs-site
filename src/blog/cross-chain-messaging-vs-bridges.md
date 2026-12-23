---
title: "Cross-chain messaging and bridges: what's the difference?"
date: 2026-12-23
description: "A bridge moves tokens. A messaging protocol carries instructions, and a bridge is one of the things you can build with it. Here is how to tell which one you need."
image: /images/blog/messaging-bridges-cover.jpg
---

**A bridge is an app that moves tokens from one blockchain to another. A messaging protocol is the layer underneath: it carries an instruction from a contract on one chain to a contract on another.** What the receiving contract does with that instruction is up to the developer. Moving a token is one option.

VIA is a messaging protocol. People often ask us which bridge we are, so this post is the long answer. Here is the short one:

> VIA Labs itself, we are not a bridge. We're a cross-chain messaging provider, and other bridges can be built on top of what we do.
>
> Cletus, CEO of VIA Labs, on the [Cardano PRIME builders livestream](https://x.com/astroboysoup/status/2123328323736699159)

![A messaging protocol carries messages between chains. Bridges, token transfers, price feeds, and apps are built on top of it](/images/blog/messaging-layers.webp)

## Side by side

| | A bridge | A messaging protocol |
| --- | --- | --- |
| What crosses | Tokens | Any data: a transfer, a vote, a price, a contract call |
| Who uses it | Someone with a wallet | A developer's smart contract |
| Who owns the contracts | Usually the bridge | The project that builds on it |
| Where the money sits | Often in one pool the bridge runs | Wherever the project decides |
| Which tokens | The ones the bridge supports | Any token the project sets up |

## A token transfer is just a message

A transfer between two chains is a short instruction: "100 tokens were burned here, so create 100 there for this address." No coin travels. A contract on the first chain takes tokens out of use, a message says so, and a contract on the second chain puts the same amount into use.

Change the instruction and you have a different app. "The vote passed, so unlock the treasury." "The price is now 0.42." "This player owns item 7." The path is the same each time.

It doesn't have to be about money at all. A message can carry a sports score. It can carry a yes or no to "is this buyer over 21?" and leave the birth date behind.

> Everyone is moving to this cross-chain messaging, where you can build on top of it for any sort of application, as opposed to limiting yourself for one or two.
>
> Cletus, on the [Cardano Over Coffee Space](https://x.com/i/spaces/1DxLddEDPbmxm)

## Examples on VIA

- **A token route.** Moneta's USDM moves [between Cardano and Midnight](/blog/usdm-cardano-to-midnight) through VIA messages.
- **A bridge.** [AnyToAny](/anytoany) is an app we're building that will bridge, swap, and route between EVM chains and Cardano. It's a bridge built on VIA, and VIA itself stays the layer below.
- **Data.** A contract can receive off-chain data the same way. The [private oracle example](https://developer.vialabs.tech/docs/examples/private-oracle/) in our docs shows it.

## Choosing one

**You want to move a token you hold.** Use a bridge that supports your token and both chains.

**You issue a token and want it on more chains.** Use a messaging protocol. You keep control of the contracts and the supply. Start with [burn and mint or lock and release](/blog/burn-and-mint-vs-lock-and-release).

**You run an app and want it to work across chains.** Use a messaging protocol, and send only what each side needs to know.

## What to check before you trust one

**Who owns the contracts.** Asked for the biggest myth about bridges, our CEO picked this one:

> That the liquidity stays yours the entire time. There's a very high chance that the bridge entity owns that contract, and they can do whatever they want with it.
>
> Cletus, on [Learn Cardano](https://www.youtube.com/watch?v=Ntb5gEtopeM&t=1766s)

With VIA, each project deploys its own contracts and owns them. In his words on [Cardano Over Coffee](https://x.com/i/spaces/1DxLddEDPbmxm): "VIA owns the gateways, but the integrating contracts are all owned by the integrating parties."

**Who approves a message.** VIA's signers approve every message, and the destination chain verifies their signatures. The chain and your own team can add signers too, and then nothing is delivered without theirs.

**What happens if the provider disappears.** When Multichain shut down in 2023, people were left holding IOUs, and some transfers never arrived. [Avoiding a repeat](https://www.youtube.com/watch?v=Ntb5gEtopeM&t=178s) is part of why VIA was built. On VIA, a project's tokens sit in contracts the project owns, and on EVM chains the owner can point them at another gateway.

**What was audited.** Every VIA audit is public, with the auditor and the date, on the [security page](/security).
