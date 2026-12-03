import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fetchTokenList, getTokenInfo, simulateSwap } from "@/lib/jupiter"

const SOL = "So11111111111111111111111111111111111111112"
const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v"
const BONK = "DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263"
const JUP = "JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN"

// simulateSwap waits 1 s to mimic the API. Fake timers skip the wait.
async function quote(input: string, output: string, amount: string) {
  const p = simulateSwap(input, output, amount)
  await vi.runAllTimersAsync()
  return p
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.spyOn(console, "log").mockImplementation(() => {})
  vi.spyOn(console, "error").mockImplementation(() => {})
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

describe("fetchTokenList", () => {
  it("returns tokens with unique mint addresses", async () => {
    const tokens = await fetchTokenList()
    expect(tokens.length).toBeGreaterThan(0)
    expect(new Set(tokens.map((t) => t.address)).size).toBe(tokens.length)
    expect(tokens.find((t) => t.symbol === "SOL")).toMatchObject({ address: SOL, decimals: 9 })
  })
})

describe("getTokenInfo", () => {
  it("finds a token by mint", async () => {
    await expect(getTokenInfo(USDC)).resolves.toMatchObject({ symbol: "USDC", decimals: 6 })
  })

  it("rejects an unknown mint", async () => {
    await expect(getTokenInfo("nope")).rejects.toThrow("Token with mint nope not found")
  })
})

describe("simulateSwap", () => {
  it("quotes SOL to USDC at 30 and formats to USDC decimals", async () => {
    const q = await quote(SOL, USDC, "2")
    expect(q.outAmount).toBe("60.000000")
    expect(q.inAmount).toBe("2")
    expect(q.inputToken.symbol).toBe("SOL")
    expect(q.outputToken.symbol).toBe("USDC")
    expect(q.routePlan[0].swapInfo).toMatchObject({ inputMint: SOL, outputMint: USDC })
  })

  it("quotes USDC to SOL at 0.033 with 9 decimals", async () => {
    const q = await quote(USDC, SOL, "100")
    expect(q.outAmount).toBe("3.300000000")
  })

  it("quotes SOL to BONK and back", async () => {
    expect((await quote(SOL, BONK, "1.5")).outAmount).toBe("1500000.00000")
    expect((await quote(BONK, SOL, "1000000")).outAmount).toBe("1.000000000")
  })

  it("uses a 1:1 rate for pairs without a mock rate", async () => {
    expect((await quote(JUP, USDC, "7.25")).outAmount).toBe("7.250000")
  })

  it("waits about one second before answering", async () => {
    let done = false
    simulateSwap(SOL, USDC, "1").then(() => (done = true))
    await vi.advanceTimersByTimeAsync(999)
    expect(done).toBe(false)
    await vi.advanceTimersByTimeAsync(1)
    expect(done).toBe(true)
  })

  it("rejects an unknown token before waiting", async () => {
    await expect(simulateSwap("nope", USDC, "1")).rejects.toThrow("Token not found")
  })
})
