---
sources: [["OWASP Top 10: 2025", "https://top10.owasp.org/2025/0x00_2025-Introduction/", "2025"], ["SLSA", "https://slsa.dev/"]]
---

A small web application quickly has 1,000 packages. Each has maintainers whom you do not know. Whoever takes over **one** account can run code on your computer, in your build system and in production.

## The five entrances
1. **Taken-over package**: a maintainer's password is stolen, and a new version contains malicious code. It often runs already during installation (`postinstall`).
2. **Similar name** (typosquatting): `reqeusts` in place of `requests`. Today also names that an AI model **invented** and that somebody then registered.
3. **Dependency confusion**: your internal package is called `acme-utils`. Somebody publishes `acme-utils` with version 99 publicly, and the tool takes the higher version.
4. **The build system**: a foreign action such as `some/action@v3`. The label v3 can be moved to different code at any time.
5. **The image**: the base image contains old, vulnerable parts.

## What helps, in order of effect
1. **Lock file with check sums**, and in the build system only `npm ci` or the equivalent. Then you get exactly what you tested.
2. **Wait.** Take new versions only after some days. Most malicious versions are discovered within hours or days. Security updates are the exception.
3. **Switch off installation scripts** and permit them individually.
4. **Reserve names**: internal packages under your own scope (`@acme/utils`), and a registry that never looks for this scope outside.
5. **Pin actions and images to the hash** and not to the label: `some/action@8f4b7f8...`.
6. **Fewer packages.** Do you need one for ten lines?

## The build system is production
It may write to production, so it is the most valuable target. Therefore:

- No permanent keys. It identifies itself with OIDC and gets a role for 15 minutes.
- Requests from outside (forks) run **without** secrets.
- Building and publishing are separate steps with separate rights.
- The result is **signed**, together with a statement: "built from commit X by system Y" (**provenance**). The cluster only starts images with a valid signature.

## Worked example: the evening it happens
18:00 A message: `left-lib` 4.2.1 steals environment variables.

1. 18:05 "Do we have it?" You search the **SBOM**, the list of all parts for each release. Without it: a night of searching. With it: one query. Three services.
2. 18:15 When was it installed? The build of 14:00 took 4.2.1. Two services are in production.
3. 18:20 Go back to the version of yesterday.
4. 18:30 Replace **all** secrets that these builds and services could see. Not only those that were surely stolen.
5. Next day: why did a version that was three hours old get in?

Practise step 1 today: choose any package and stop the time.

## Interview questions
**Is a scanner for known gaps enough?** No. It knows only what was reported. A fresh malicious package is not on any list. It is one of several layers.

**1,200 warnings, and nobody looks at them any more. What do you do?** Sort: is the vulnerable function called at all? Is it reachable from outside? Is it already being exploited? A few usually remain. For these, a date. For the rest, automatic updates in small steps.

**What does a signature prove, and what not?** Who built it and that nobody changed it afterwards. Not that the code is good. If the source was malicious, the result is a correctly signed malicious program.

**What about code from AI assistants?** Treat it like code from a new colleague: reviewed, tested, with a check that every new package exists, is known and is really needed.
