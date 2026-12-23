---
title: "How long should a cross-chain message wait? You set it in code"
date: 2026-12-23
lead: true
description: "Every VIA message carries the number of confirmations it waits for. Where to set it in your contract, when zero is fine, and when to wait longer."
image: /images/blog/confirmations-cover.jpg
---

Every message you send through VIA carries a number: how many block confirmations to wait for on the chain it leaves. **You choose that number in your own contract, and you can choose a different one for every message.**

A confirmation is one more block on top of the block that holds your transaction. VIA's signers wait for as many as you asked for, check that the transaction is still there, and then sign.

![A message's path: your transaction lands in a block, more blocks follow, VIA signs once enough have passed, and the message is delivered on the other chain](/images/blog/confirmations.webp)

## Where you set it

On an EVM chain, it's the last argument of `messageSend`. This one waits for a single block:

```solidity
messageSend(destChainId, abi.encode(message), 1);
```

Every other kind of chain has the same setting:

| Where you build | Where the number goes |
| --- | --- |
| [EVM chains](https://developer.vialabs.tech/docs/general/ref-via-integration/) | The `confirmations` argument of `messageSend` |
| [Cardano](https://developer.vialabs.tech/docs/examples/cardano/overview/) | The `confirmations` field in the message's datum |
| [Midnight](https://developer.vialabs.tech/docs/examples/midnight/mint-burn-client/) | The `_confirmations` argument of the `bridge` circuit |
| [Stellar](https://developer.vialabs.tech/docs/examples/stellar/mint-burn-client/) | The `confirmations` argument of `message_send` |

## What the wait protects you from

A blockchain sometimes replaces its latest blocks. That's a reorganization, or reorg, and a transaction in one of those blocks can disappear. If your message was already delivered, one chain has acted on something that never happened on the other.

> The longer you wait, the more secure the funds are because there's a lot lower chance of a chain having a reorg.
>
> Cletus, CEO of VIA Labs, on [Learn Cardano](https://www.youtube.com/watch?v=Ntb5gEtopeM&t=579s)

So decide by what a vanished transaction would cost you.

## When it doesn't matter

Send with 0 or 1 when the next message fixes a wrong one, or when nothing of value moves:

- **A sensor reading or a price for display.** A new one is on its way in a minute.
- **A score, a status, or a notification.** A wrong one is annoying, and that's all.
- **Anything on a testnet.** Waiting only slows you down.

```solidity
// The next price replaces this one, so don't wait.
function sendPrice(uint64 destChainId, uint256 price) external payable onlyProjectOwner {
    messageSend(destChainId, abi.encode(price, block.timestamp), 0);
}
```

The timestamp lets the other side ignore an old price that arrives late. On VIA's mainnet, messages that waited for 0 or 1 confirmations typically arrived in about two minutes.

One warning: a price that can liquidate a loan is not a price for display. Treat it like money.

## When it matters

Wait longer when the other chain does something you can't take back:

- **Minting.** If the burn disappears after the mint, there are new tokens with nothing behind them.
- **Releasing tokens from a pool.** If the lock disappears, the pool has paid out for nothing.
- **A vote result or a change of owner.** Acting on one that never happened is hard to undo.

The right number depends on the chain, because blocks become final at very different speeds. Circle publishes what it waits for before it approves a standard USDC transfer, and it's a sensible place to start:

| Chain you send from | Blocks Circle waits for | About how long |
| --- | --- | --- |
| Ethereum | 65 | 15 to 19 minutes |
| Polygon | 2 to 3 | 8 seconds |
| Avalanche | 1 | 8 seconds |
| Stellar | 1 | 5 seconds |
| BNB Smart Chain | 3 | 2 seconds |

Source: [Circle's CCTP docs](https://developers.circle.com/cctp/concepts/finality-and-block-confirmations), read on December 22, 2026.

Be careful with Base, Arbitrum, and Optimism. Circle waits for 65 *Ethereum* blocks there, and those chains make blocks much faster than Ethereum does. The same wait is several hundred blocks on Base.

## Let the amount decide

You don't need one number for everything. This token contract waits longer when more money moves, and its owner can change the numbers later:

```solidity
uint256 public largeTransfer = 10_000e6; // 10,000 tokens with 6 decimals
uint16 public smallWait = 12;
uint16 public largeWait = 65;

function setWaits(uint256 large, uint16 small_, uint16 large_) external onlyProjectOwner {
    largeTransfer = large;
    smallWait = small_;
    largeWait = large_;
}

function sendTokens(uint64 destChainId, address to, uint256 amount) external payable {
    _burn(msg.sender, amount);
    uint16 wait = amount >= largeTransfer ? largeWait : smallWait;
    messageSend(destChainId, abi.encode(to, amount), wait);
}
```

The numbers are examples for Ethereum, so pick your own. And plan for someone splitting one large transfer into many small ones: limit how much can use the short wait in an hour, or keep `smallWait` high enough that you'd accept it for the total.

For routes that need more protection, our signers can also enforce a minimum number of confirmations and a maximum amount per message.

## USDM: a stablecoin that waits

[USDM moves between Cardano and Midnight](/blog/usdm-cardano-to-midnight) through VIA. It's a stablecoin, so every transfer waits: 150 blocks from Cardano and 180 from Midnight. The typical transfer takes 52 minutes from Cardano and 21 minutes from Midnight, and nearly all of that is the wait.

Those numbers are a choice too. Cardano doesn't call a block final until 2,160 more have followed it, which takes about 12 hours. Waiting that long for every transfer would make the route useless for most people. So USDM waits for 150 blocks and limits each transfer to 750 USDM.

## AnyToAny: paying someone else to wait

[AnyToAny](/blog/anytoany-bridge-swap-route), the app we're building to bridge, swap, and route between EVM chains and Cardano, will let the user choose.

- **The standard route waits.** It uses Circle's xReserve. Leaving Cardano takes about nine hours, because xReserve waits for 1,620 blocks.
- **The fast route doesn't make you wait.** Pools on both sides pay you in minutes. If a reorg hits, the pool takes the loss, so it charges a fee for that risk.

The risk doesn't go away in the fast route. Someone else carries it, and the fee is what that costs. If your users ask for speed on large amounts, that's the design to look at, before you lower your confirmations.

## Check a message

Look up any transaction hash on [VIA Scan](https://scan.vialabs.tech). It shows whether the message is waiting for confirmations, signed, or delivered.
