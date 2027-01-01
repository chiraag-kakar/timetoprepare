---
sources: [["RFC 9700: OAuth 2.0 security", "https://www.rfc-editor.org/info/rfc9700", "2025"]]
---

You know the normal way of [OAuth](/lessons/authentication-sessions-jwt-oauth): app → login page → back with a code → exchange for tokens. Attackers look at the steps in between.

## Four attacks

**1. The redirect to the wrong place.** The app allows `https://app.example.com/*` as a return address. On the same site there is a page `/go?to=...` that forwards to any address. The attacker builds a link with this page as the target. Ann logs in, and her code travels to the attacker.
*Against it*: compare the return address **character by character**, without a star. No open forwarding on your site.

**2. The intercepted code.** Another app on the phone registers the same address scheme and receives the code.
*Against it*: **PKCE**. The app invents a random secret and sends only its hash at the beginning. When exchanging, it must show the secret itself. Whoever has only the code cannot use it. Today this applies to **all** apps, and not only to those on phones.

**3. The foreign code pushed in (login CSRF).** The attacker logs in with **his** account, stops before the end, and makes Ann's browser open the last link. Ann is now logged in as the attacker without noticing it, and enters her card number there.
*Against it*: a random `state`, stored in Ann's session and compared on return. With OpenID Connect, also a `nonce` in the ID token.

**4. The stolen token.** A malicious script or a log file contains an access token.
*Against it*: a short life (5 to 15 minutes), no tokens in addresses, and where it matters, tokens that are **bound to the client** (DPoP or mTLS): without the private key, the token is worthless.

## Refresh tokens with rotation, step by step
1. Ann's app has token R1. It exchanges it and gets R2. R1 is now used up.
2. An attacker had copied R1 and tries it.
3. The server sees: R1 has already been used. So **two** parties have this family.
4. It blocks **all** tokens that came from R1, also R2. Ann has to log in again.

It is annoying for Ann. But the attacker has lost their access after minutes and not after 30 days.

Note a pitfall: if Ann's app sends R1 twice because of a bad network, it looks the same. So allow a repetition within a few seconds.

## Where does a web app keep its tokens?
The safest pattern is a small server of your own in front (**backend for frontend**). It does the exchange and keeps the tokens. The browser only gets a session cookie with `HttpOnly`, `Secure` and `SameSite`. A script on the page can then still act **during** the visit, but it cannot carry the token away.

## Check a JWT correctly
1. Fix the algorithm on the server. Never accept the one that is written in the token (`alg: none` was a real attack).
2. Check the signature with the key of the expected issuer.
3. Compare `iss` (who issued it) and `aud` (for whom). A valid token for **another** app must not work with you.
4. Check `exp`, with at most a minute of tolerance.

## Interview questions
**Why was the implicit flow abandoned?** It returned the token directly in the address. Addresses end up in the history, in logs and in the header for the next page. The code flow with PKCE does the same more safely.

**ID token or access token?** The ID token tells **your app** who logged in. The access token is for the **interface** and says what may be done. Never send the ID token to an interface as a permission.

**How do two services without a user log in?** With the client credentials flow, better without a permanent secret: with a signed, short-lived proof (private key JWT) or the identity of the platform on which they run.

**An AI agent should act for Ann. Which token does it get?** Not Ann's. It exchanges it for a new one with fewer rights, a short life and a note that the agent is acting (token exchange). So the log shows both: Ann and the agent.
