import { describe, expect, it } from "vitest"
import { cn, truncateAddress } from "@/lib/utils"

describe("truncateAddress", () => {
  it("keeps the first and last 4 characters by default", () => {
    expect(truncateAddress("So11111111111111111111111111111111111111112")).toBe("So11...1112")
  })

  it("accepts a custom length", () => {
    expect(truncateAddress("abcdefghij", 2)).toBe("ab...ij")
  })

  it("returns an empty string for an empty address", () => {
    expect(truncateAddress("")).toBe("")
  })
})

describe("cn", () => {
  it("joins classes and drops falsy values", () => {
    expect(cn("a", false && "b", undefined, "c")).toBe("a c")
  })

  it("lets a later Tailwind class win a conflict", () => {
    expect(cn("p-2 text-sm", "p-4")).toBe("text-sm p-4")
  })
})
