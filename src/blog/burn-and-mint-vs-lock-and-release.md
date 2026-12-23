---
title: "Burn and mint or lock and release: how to choose"
date: 2026-12-23
description: "Three ways to put a token on more than one blockchain, when each one fits, and what can go wrong with each."
image: /images/blog/burn-lock-cover.jpg
---

There are three common ways to put a token on more than one chain. The right one mostly depends on whether you control the token's supply.

- **You control it:** burn and mint.
- **You don't, and the other chain doesn't have the token:** lock and mint.
- **You don't, and the token already exists on both chains:** lock and release.

![Burn and mint, lock and mint, and lock and release, side by side](/images/blog/three-patterns.webp)

If you'd rather hear it, Cletus, our CEO, explains the same three in [a two-minute clip](https://x.com/astroboysoup/status/2123328323736699159) from the Cardano PRIME builders livestream.

## Side by side

| | Burn and mint | Lock and mint | Lock and release |
| --- | --- | --- | --- |
| On the chain you leave | Tokens are destroyed | Tokens are locked | Tokens are locked |
| On the chain you reach | New tokens are created | A new token backed by the locked one | Existing tokens leave a pool |
| Do you need the token's mint rights? | Yes, on every chain | Only on the new chain | No |
| Do you need money in a pool? | No | No | Yes, on each destination |
| What the user receives | The same token | A token backed by the original | The original token |
| Main thing to protect | The right to mint | The locked tokens and the right to mint | The pools |

## Burn and mint

Tokens are destroyed on one chain and created on the other, so the total never changes. Nothing sits in a pool, so there's no pot to steal and no pool to run dry.

The cost is that the contract must be allowed to mint. Anyone who gets control of that right can create tokens from nothing. Decide who holds it, and put it behind a multisig.

**Choose it when** you issue the token and can deploy it, or upgrade it, on each chain.

## Lock and mint

The original tokens are locked on their home chain, and a token backed by them is created on the new one. Going back burns the new token and unlocks the original.

This is how a token reaches a chain it was never issued on. The new token is only as good as the lock behind it, so the locked tokens need the strongest protection you have.

**Choose it when** the token lives on one chain and you're taking it to another for the first time.

## Lock and release

Both chains already have the real token. A user locks some on one side, and the same amount is released from a pool on the other side.

Users get the original token, with nothing new to trust. But someone has to fill the pools, and if a pool runs empty, transfers in that direction stop until it's refilled.

**Choose it when** you don't control the token, it exists on both chains, and you can manage the pools.

## Settle these first

1. **Name who can mint and who can move locked tokens.** If the answer is one key, fix that before anything else.
2. **Create the supply once.** With burn and mint, create the full supply on one chain and start every other chain at zero.
3. **Test the way back.** People will need it, so try the return trip before you launch the way out.
4. **Set how long each transfer waits.** If the first chain replaces its latest blocks, any of the three can pay out for nothing. [You set the wait in your contract](/blog/cross-chain-confirmations).

## Build it

Our docs have a contract and a walkthrough for [burn and mint](https://developer.vialabs.tech/docs/examples/burn-mint-token/) and for [lock and release](https://developer.vialabs.tech/docs/examples/lock-release-token/). The one for lock and mint is still being written, so [talk to us](https://developer.vialabs.tech/docs/work-with-us/developers/) if that's the one you need. With all three, you deploy the contracts and you own them.
