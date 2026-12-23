---
title: "Connecting a new blockchain: what it takes"
date: 2026-12-23
description: "For chain teams choosing a cross-chain provider: what a VIA integration involves, who does which part, and who controls what afterward."
image: /images/blog/new-chain-cover.jpg
---

A new chain needs a way in for stablecoins, tokens, and apps from everywhere else. If you run a chain and are choosing who provides that, this is what connecting to VIA involves and what we need from you.

## EVM or not

**If your chain runs the EVM,** our contracts work on it as they are. The work is deploying the gateway, connecting our signers and relayers to your chain, and testing in both directions.

**If it doesn't,** our contracts have to be built for your chain's own contract language and audited. We've done this for Cardano, Midnight, and Stellar. It's a bigger project, and three things decide how big:

- Whether a contract on your chain can check a signature made off-chain.
- How a contract tells the outside world that something happened.
- How a message is kept from being used twice.

Cardano shows how far apart two chains can be. On an EVM chain, VIA's gateway is one contract. On Cardano, the same gateway takes about a dozen separate validators.

> Cardano has been the most difficult chain for us to build on, coming from the EVM space.
>
> Cletus, CEO of VIA Labs, on [Learn Cardano](https://www.youtube.com/watch?v=Ntb5gEtopeM&t=1124s)

## Who does what

| Part | VIA Labs | Your team | Projects on your chain |
| --- | --- | --- | --- |
| Gateway contract | Deploys and maintains it | | |
| Signers and relayers | Runs them | Can run signers of its own | Can run signers of their own |
| Reliable access to chain data | Uses several sources | Points us to good ones | |
| Token and app contracts | Provides audited templates | | Deploys and owns them |
| Tracking | Lists the chain on VIA Scan | | |

## What to have ready

- The chain ID, and a block explorer.
- **RPC endpoints from more than one independent operator.** If every signer reads your chain through the same provider, one wrong answer reaches all of them.
- The address of your wrapped gas token, and of the main stablecoin if you have one.
- Gas for testing, and a faucet if there's a testnet.
- How many confirmations you'd wait for before you call a large transfer final, and why.

## Adding your own signers

VIA has three layers of signers: ours, the chain's, and the project's. If you turn yours on, no message reaches your chain unless your own operators have signed it too. It's optional, and you can add it later.

> This is where any sort of blockchain foundation that wants to be involved in the messaging … can also play an active role in that.
>
> Cletus, on the [Cardano Over Coffee Space](https://x.com/i/spaces/1DxLddEDPbmxm)

The [Technology Overview](https://developer.vialabs.tech/docs/general/technology-overview/) explains how the layers work.

## What it costs

We charge a fee to deploy on a new chain. After that, messages are priced at cost, so your users pay for gas and not for our margin. We first tried it the other way around, with a cheap integration and pricier messages. Expensive messages just meant fewer of them.

## Who controls what

This is what you'd want in writing from any provider, so here are our answers for EVM chains:

| | VIA |
| --- | --- |
| Upgrading the gateway | Nobody can. Its code is fixed once it's deployed |
| Pausing the gateway | VIA Labs can, in an emergency. That stops new messages and deliveries on your chain |
| The token contracts | Each project deploys and owns its own |
| If you or a project leaves VIA | The tokens stay where they are. A project's owner can point its contract at another gateway |
| Audits | [Every report is public](/security), with the auditor and the date |
| Late messages | Anyone can look one up on [VIA Scan](https://scan.vialabs.tech) and see which step it's on |

## Start

Click **Contact us** on [vialabs.tech](/) and name your chain when the form asks what you're building. If your chain already has a VIA gateway, it's on the [Supported networks](https://developer.vialabs.tech/docs/general/supported-networks/) page.
