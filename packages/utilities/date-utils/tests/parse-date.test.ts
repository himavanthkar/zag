import { describe, expect, test } from "vitest"
import { parseDateString } from "../src"

describe("parse date", () => {
  test("with month", () => {
    const today = new Date()
    const date = parseDateString("03", "en-US", "UTC")
    expect(date).contain({
      month: 3,
      day: today.getDate(),
      year: today.getFullYear(),
    })
  })

  test("with just month/day", () => {
    const today = new Date()
    const date = parseDateString("03/28", "en-US", "UTC")
    expect(date).contain({
      month: 3,
      day: 28,
      year: today.getFullYear(),
    })
  })

  test("with just month/day/year", () => {
    const date = parseDateString("03/28/2023", "en-US", "UTC")
    expect(date).contain({
      month: 3,
      day: 28,
      year: 2023,
    })
  })

  test("with just month/day/year [shortform]", () => {
    const date = parseDateString("03/28/23", "en-US", "UTC")
    expect(date).contain({
      month: 3,
      day: 28,
      year: 2023,
    })
  })

  test("with just month/day/year [shortform - different locale]", () => {
    const date = parseDateString("10.1.23", "de-DE", "UTC")
    expect(date).contain({
      month: 1,
      day: 10,
      year: 2023,
    })
  })

  test("with just month/day/year [malformed year - different locale]", () => {
    const date = parseDateString("10.1.293", "de-DE", "UTC")
    expect(date).contain({
      month: 1,
      day: 10,
      year: 2930,
    })
  })

  test("cs-CZ full format with dot-space separators", () => {
    const date = parseDateString("20. 10. 2000", "cs-CZ", "UTC")
    expect(date).contain({
      day: 20,
      month: 10,
      year: 2000,
    })
  })

  test("cs-CZ short form without spaces", () => {
    const date = parseDateString("20.10.2000", "cs-CZ", "UTC")
    expect(date).contain({
      day: 20,
      month: 10,
      year: 2000,
    })
  })

  test("sk-SK full format with dot-space separators", () => {
    const date = parseDateString("20. 10. 2000", "sk-SK", "UTC")
    expect(date).contain({
      day: 20,
      month: 10,
      year: 2000,
    })
  })

  // [locale, 5 March 2024 as the date picker writes it]
  test.each([
    ["en-US", "03/05/2024"],
    ["de-DE", "05.03.2024"],
    ["sv-SE", "2024-03-05"],
    ["ko-KR", "2024. 03. 05."],
    ["hr-HR", "05. 03. 2024."],
    ["bg-BG", "05.03.2024 г."],
    ["mk-MK", "05.03.2024 г."],
    ["it-CH", "05.03.2024"],
    ["te-IN", "05-03-2024"],
  ])("%s reads %s", (locale, text) => {
    expect(parseDateString(text, locale, "UTC")?.toString()).toBe("2024-03-05")
    expect(parseDateString(` ${text}`, locale, "UTC")?.toString()).toBe("2024-03-05")
  })

  test.each([
    ["bg-BG", "5.3.2024"],
    ["ar-EG", "5/3/2024"],
    ["de-DE", "5-3-2024"],
    ["en-US", "3-5-2024"],
    ["en-US", "3.5.2024"],
    ["en-US", "3 5 2024"],
  ])("%s reads %s with another separator", (locale, text) => {
    expect(parseDateString(text, locale, "UTC")?.toString()).toBe("2024-03-05")
  })

  test("reads numbers with their unit", () => {
    expect(parseDateString("2024년 3월 5일", "ko-KR", "UTC")?.toString()).toBe("2024-03-05")
    expect(parseDateString("2024年3月5日", "ja-JP", "UTC")?.toString()).toBe("2024-03-05")
  })

  test("does not take the day before a month name for a whole date", () => {
    expect(parseDateString("March 5, 2024", "en-US", "UTC")?.toString()).toBe("2024-03-05")
    expect(parseDateString("5 March 2024", "en-GB", "UTC")?.toString()).toBe("2024-03-05")
    expect(parseDateString("5 март 2024", "bg-BG", "UTC")).toBeUndefined()
  })
})
