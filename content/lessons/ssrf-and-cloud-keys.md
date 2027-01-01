---
sources: [["OWASP: SSRF prevention cheat sheet", "https://cheatsheetseries.owasp.org/cheatsheets/Server_Side_Request_Forgery_Prevention_Cheat_Sheet.html"], ["AWS: IMDSv2", "https://aws.amazon.com/blogs/security/defense-in-depth-open-firewalls-reverse-proxies-ssrf-vulnerabilities-ec2-instance-metadata-service/", "2019"]]
---

Your product shows a preview for links. The user enters an address, and your server loads it. With this, you have given the user **a browser inside your network**.

## What an attacker enters
- `http://localhost:9200/` your internal search, without a login.
- `http://10.20.3.7/admin` an internal tool.
- `http://169.254.169.254/latest/meta-data/iam/security-credentials/` in AWS: the **metadata service**. It gives each machine the keys of its role. In the old version, one simple request was enough to get them.
- `file:///etc/passwd` if the library allows it.

## Why a list of forbidden words fails

| Bypass | Example |
|---|---|
| Other spelling | `http://2852039166/` is the same address as 169.254.169.254 |
| IPv6 form | `http://[::ffff:169.254.169.254]/` |
| Own name | `intern.attacker.com` points to 10.0.0.5 |
| Redirect | a harmless page answers "302, go to 169.254.169.254" |
| **DNS rebinding** | at the check, the name points to 1.2.3.4. One second later, when loading, to 10.0.0.5 |

The last one is the most important: whoever checks the name and **then** loads by name checks something different from what is used.

## The safe order
```
1. Allow only https (and http, if necessary), only ports 80 and 443.
2. Resolve the name yourself. Take ALL addresses.
3. Is one of them private, local, link-local or reserved? Refuse.
4. Connect to exactly this checked ADDRESS, with the name in the Host header and for TLS.
5. Do not follow redirects automatically. For each one, begin again at 1.
6. Limits: 5 seconds, 5 MB, 3 redirects, expected content type.
7. Return only what is needed, never the raw error.
```

## Outside your code
Code has errors. So build a second wall:

- The loader runs **alone**, in its own subnet, with a role that may do **nothing**. If keys are stolen, they are worthless.
- Outgoing traffic only through a proxy that knows the forbidden ranges.
- Require version 2 of the metadata service (**IMDSv2**): it demands a token first, which is fetched with a PUT and its own header. Most SSRF gaps can only send a GET. Leave the number of permitted hops at 1, or 2 if containers need it.

## What it looks like in real life
1. A wrongly configured proxy lets requests through to the metadata service.
2. The attacker gets the keys of the role.
3. The role may read **all** buckets, although it only needed one.
4. Data of millions of people is copied.

Three errors one after the other. Each single measure above would have stopped it or made the damage small. This is what "defence in depth" means.

## Interview questions
**The user may only enter addresses of three partners. Is this easier?** Yes, much easier: a list of **permitted** hosts. Compare the host after parsing, not with "contains". `partner.com.attacker.net` contains "partner.com" as well.

**What if nobody sees the answer (blind SSRF)?** It is still dangerous. The attacker measures the time, or their own server notices that yours called. A request alone can also trigger something.

**Which functions in products are typically affected?** Link previews, webhooks, import from an address, PDF creation from HTML, avatars by address, and today: AI agents with a tool for loading web pages.

**How do you test it?** With a list of all bypasses above as an automatic test, and a test server that changes its DNS answer between two requests.
