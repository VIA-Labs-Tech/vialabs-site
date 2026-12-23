---
title: "Connecting Cardano and Midnight: what works today"
date: 2026-12-23
description: "What you can build between Cardano and Midnight right now, what still has limits, and how a message gets from one to the other."
image: /images/blog/cardano-midnight-cover.jpg
---

Cardano and Midnight are closely linked, but a smart contract on one can't call a smart contract on the other. Something has to carry the message. This is what VIA does today, what it doesn't do yet, and what to plan for if you're building across both.

## Where things stand

| | Status on December 21, 2026 |
| --- | --- |
| USDM transfers, both directions | Live on mainnet, open to anyone |
| Your own token between the two chains | Available, set up together with VIA |
| Data and contract instructions | The message format allows it. The live USDM contract only reads transfers, so this needs a contract of your own |
| Several signatures checked on Midnight | Not yet. Midnight doesn't support that check on-chain |
| Testnet route | Offline since Midnight reset its Preview network on November 7, 2026 |

## Two chains, two ways to send a message

**On Cardano, the message is a UTxO.** Your transaction creates an output that holds the message and one special token. VIA picks it up, and burning that token makes sure each message is handled only once.

**On Midnight, the message comes from a circuit.** Your contract is written in Compact. Calling its `bridge` circuit burns the tokens, stores the outgoing message, and returns its ID. Every call carries a zero-knowledge proof.

In both directions, your contract keeps a list of who it will listen to: one entry for each chain and each contract on it. A message from anywhere else is rejected.

## Four things to plan for

1. **DUST.** Midnight transactions are paid for in DUST, which you can't buy or transfer. It builds up from NIGHT that you hold on Cardano and register. Set that up before launch day, because capacity takes hours to fill.
2. **A proof server.** Anything that starts on Midnight needs one, on your machine or remote.
3. **Different builds for testnet and mainnet.** On Cardano, settings are baked into the script, so the mainnet contract has a different address from the testnet one. On Midnight, the proof files belong to one deployment.
4. **Waiting time.** Value should wait for confirmations. Plan for about 50 minutes from Cardano and 20 minutes from Midnight, and tell your users why. [You set the wait yourself](/blog/cross-chain-confirmations), one message at a time.

## Where to start

If you want to move USDM, you can start now with the [Transfer USDM guide](https://developer.vialabs.tech/docs/examples/guides/usdm-cardano-midnight/). Here is [how that route works, step by step](/blog/usdm-cardano-to-midnight).

If you want to connect your own token or contract, read [Building on Cardano](https://developer.vialabs.tech/docs/examples/cardano/overview/) and [Building on Midnight](https://developer.vialabs.tech/docs/examples/midnight/overview/), then [talk to us](https://developer.vialabs.tech/docs/work-with-us/developers/). Tell us which token it is, which chains it moves between, and who holds the admin key, and we can start from there.
