---
"@zag-js/date-utils": patch
"@zag-js/date-picker": patch
---

- Fix typed dates read as another date when the separator differs from the numeric format of the locale. In `it-CH` and
  `te-IN`, leaving the input without typing changed the value.

- Fix typed dates ignored in `bg-BG` and `mk-MK`, and typed ASCII digits in `ar-EG`.

- Read dates with a written month that `Date.parse` understands, such as `5 March 2024`, instead of only their first
  number.
