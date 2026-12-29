import { CalendarDate, DateFormatter } from "@internationalized/date"
import { normalizeYear } from "./date-year"
import type { DateValue } from "./types"

const isValidYear = (year: string | null | undefined): year is string => year != null && year.length === 4
const isValidMonth = (month: string | null | undefined): month is string => month != null && parseFloat(month) <= 12
const isValidDay = (day: string | null | undefined): day is string => day != null && parseFloat(day) <= 31

// Whether one of the first three parts is a word: 5 March 2024. A letter alone is a unit: 2024년 3월 5일
const hasMonthName = (date: string) =>
  !!date
    .match(/\d+|[\p{L}\p{M}]{2,}/gu)
    ?.slice(0, 3)
    .some((part) => !/\d/.test(part))

export function parseDateString(date: string, locale: string, timeZone: string): DateValue | undefined {
  const text = date.trim()

  let { year, month, day } = (hasMonthName(text) ? null : extract(createRegex(locale, timeZone), text)) ?? {}

  const hasMatch = year != null || month != null || day != null

  if (hasMatch) {
    const curr = new Date()
    year ||= curr.getFullYear().toString()
    month ||= (curr.getMonth() + 1).toString()
    day ||= curr.getDate().toString()
  }

  if (!isValidYear(year)) {
    year = normalizeYear(year)
  }

  if (isValidYear(year) && isValidMonth(month) && isValidDay(day)) {
    return new CalendarDate(+year, +month, +day)
  }

  // We should never get here, but just in case
  const time = Date.parse(date)
  if (!isNaN(time)) {
    const date = new Date(time)
    return new CalendarDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
  }
}

function createRegex(locale: string, timeZone: string) {
  const formatter = new DateFormatter(locale, { day: "numeric", month: "numeric", year: "numeric", timeZone })
  const parts = formatter.formatToParts(new Date(2000, 11, 25))
  // Any separator is read, a locale can have more than one: it-CH writes 5/3/2024, but 05.03.2024
  return parts.map(({ type }) => (type === "literal" ? "\\D*" : `((?!=<${type}>)\\d+)?`)).join("")
}

interface DateParts {
  year: string | null
  month: string | null
  day: string | null
}

type DatePart = keyof DateParts

function extract(pattern: string | RegExp, str: string) {
  const matches = str.match(pattern)
  return pattern
    .toString()
    .match(/<(.+?)>/g)
    ?.map((group) => {
      const groupMatches = group.match(/<(.+)>/)
      if (!groupMatches || groupMatches.length <= 0) {
        return null
      }
      return group.match(/<(.+)>/)?.[1]
    })
    .reduce((acc, curr, index) => {
      if (!curr) return acc
      if (matches && matches.length > index) {
        acc[curr as DatePart] = matches[index + 1]
      } else {
        acc[curr as DatePart] = null
      }
      return acc
    }, {} as DateParts)
}
