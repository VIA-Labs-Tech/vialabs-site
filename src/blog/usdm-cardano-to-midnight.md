---
title: "How USDM moves between Cardano and Midnight"
date: 2026-12-23
description: "A step-by-step look at a live stablecoin route between Cardano and Midnight: what happens on each chain, how long it takes, what it's limited to, and why."
image: /images/blog/usdm-cover.jpg
---

USDM is [Moneta's](https://moneta.global) fiat-backed stablecoin on Cardano. It has been moving between Cardano and Midnight on mainnet since August 2026, and the route is open to anyone. Moneta uses VIA as USDM's canonical cross-chain provider.

Cardano and Midnight have almost nothing in common under the hood. Cardano has no contract storage and no events. Midnight needs a zero-knowledge proof for every contract call. So this route is a good way to see what a cross-chain transfer really does.

## Cardano to Midnight

![A USDM transfer from Cardano to Midnight: lock on Cardano, wait 150 blocks, VIA delivers, mint on Midnight](/images/blog/usdm-steps.webp)

1. **You lock USDM on Cardano.** One transaction locks your USDM and creates a small on-chain record called a send request. That record is the message. It says how much, which token, and who receives it.
2. **VIA waits.** The route waits for 150 Cardano blocks, about 50 minutes, so that a late reorganization of the chain can't undo the first half of the transfer.
3. **VIA signs and delivers.** VIA's signers confirm the message, and a relayer brings it to Midnight.
4. **Midnight mints.** The USDM contract on Midnight checks where the message came from and that it hasn't been used before. Then it mints the same amount of USDM to the recipient.

## Midnight to Cardano

The way back runs in reverse. The USDM contract on Midnight takes your tokens out of circulation, VIA waits 180 blocks, and USDM is released from the lock on Cardano. Starting from Midnight needs a zero-knowledge proof, so you run a proof server or point to a remote one.

## What does it cost?

From Cardano, you pay a few ADA when you send, and the full amount of USDM arrives. From Midnight, a small fee in USDM comes off the amount you send, and the transaction itself is paid for in DUST. These fees pay for running the route.

## How long does it take?

These are the medians for every mainnet transfer on [VIA Scan](https://scan.vialabs.tech) from August 5 to December 21, 2026.

| Direction | Confirmations | Transfers | Median time |
| --- | --- | --- | --- |
| Cardano to Midnight | 150 Cardano blocks | 274 | 52 minutes |
| Midnight to Cardano | 180 Midnight blocks | 46 | 21 minutes |

Most of that is the wait, not the delivery. The wait is a setting, and [every VIA project picks its own](/blog/cross-chain-confirmations).

## Why is there a 750 USDM limit?

Each mainnet transfer is capped at 750 USDM, in both directions. It's a safety limit. On most chains, the destination contract can check several signatures before it accepts a message. Midnight can't do that check on-chain yet, and it upgrades its network often. Until that changes, we would rather keep each transfer small.

**A transfer over 750 USDM leaves your wallet, but it isn't delivered until we review it.** If you need to move more, [ask us on Discord](https://discord.gg/h4rBhukkWz) first.

## Try it or build on it

The route is open to everyone. You don't need our permission to use it or to build a front end for it.

- The [Transfer USDM guide](https://developer.vialabs.tech/docs/examples/guides/usdm-cardano-midnight/) walks through both directions from a command line.
- [viakit](https://developer.vialabs.tech/docs/viakit/overview/) puts the same route in a web app.
- Anastasia Labs audited the contracts on both chains. Both reports are on the [audits page](https://developer.vialabs.tech/docs/general/audits/).
