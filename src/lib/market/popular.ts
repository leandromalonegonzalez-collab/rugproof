import type { ChainId } from "./types"

/**
 * Curated list of liquid, long-lived Solana memecoin pools shown by default.
 * Being listed here is NOT a recommendation: it only guarantees enough liquidity
 * for the demo simulator to behave realistically.
 */
export interface PopularPair { chainId: ChainId; pairAddress: string; tokenAddress: string; symbol: string; name: string }

export const POPULAR: PopularPair[] = [
  { chainId: "solana", pairAddress: "5zpyutJu9ee6jFymDGoK7F6S5Kczqtc9FomP3ueKuyA9", tokenAddress: "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263", symbol: "Bonk", name: "Bonk" },
  { chainId: "solana", pairAddress: "EP2ib6dYdEeqD8MfE2ezHCxX3kP3K2eLKkirfPm5eyMx", tokenAddress: "EKpQGSJtjMFqKZ9KQanSqYXRcF8fBopzLHYxdM65zcjm", symbol: "WIF", name: "dogwifhat" },
  { chainId: "solana", pairAddress: "FRhB8L7Y9Qq41qZXYLtC2nw8An1RJfLLxRF2x9RwLLMo", tokenAddress: "7GCihgDB8fe6KNjn2MYtkzZcRjQy3t9GHdC8uHYmW2hr", symbol: "POPCAT", name: "POPCAT" },
  { chainId: "solana", pairAddress: "Bzc9NZfMqkXR6fz1DBph7BDf9BroyEf6pnzESP7v5iiw", tokenAddress: "9BB6NFEcjBCtnNLFko2FqVQBq8HHM13kCyYcdQbgpump", symbol: "Fartcoin", name: "Fartcoin" },
]
