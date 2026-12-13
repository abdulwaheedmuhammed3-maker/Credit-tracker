# Signup input validation

Dependency-free validation for a youth programme registration form. Run the tests with Node.js 18 or later:

```sh
node --test validate-signup.test.js
```

The validator returns `{ valid, errors }`. `errors` maps each invalid field to a plain message suitable for display beside that field. Validation checks format and completeness; it does not claim to verify that an email inbox or phone line is active.

## Fields and rules

| Field | Required? | Rules |
| --- | --- | --- |
| Full name | Yes | Trimmed and internal whitespace collapsed; 2–80 Unicode letters, combining marks, spaces, hyphens, or apostrophes. Accepts names such as `Anne-Marie` and `O'Connor`. |
| Email | Yes | Basic email shape with one `@`, a dotted domain, no spaces; maximum 254 characters. |
| Nigerian phone | Yes | Accept `+234` plus 10 digits or `0` plus 10 digits. Spaces, parentheses, periods, and hyphens may separate digits. The validator checks shape only, not carrier assignment. |
| Date of birth | Yes | Real date in `YYYY-MM-DD` format; cannot be in the future. No age cutoff is assumed because eligibility depends on the programme. |
| Programme | Yes | Exactly one of `web-development`, `data-skills`, or `digital-design`. |
| Password | Yes | 10–128 characters, with at least one non-space character. No special-symbol rule, so passphrases work. |
| Confirm password | Yes | Must exactly match the password. |
| Terms consent | Yes | Must be the boolean value `true`. |

## Examples

Valid phone examples: `+234 803-123-4567` and `0803 123 4567`.

Valid name examples: `Amina Bello`, `Anne-Marie O'Connor`, and `D’Arcy Smith‑Jones`.

Messages are returned per field so the form can explain what to correct. The rules deliberately accept Unicode letters and common name punctuation, and do not impose age or carrier assumptions that could reject eligible applicants.

