---
tags: ["session cookie", "JWT", "OAuth 2.0", "OIDC", "RBAC"]
sources: [["RFC 9700: OAuth 2.0 security", "https://www.rfc-editor.org/info/rfc9700", "2025"]]
---

When you log in, the server knows for one moment who you are. But HTTP has no memory: the next request comes without any connection to the first. This page explains how the server recognises you again.

## Session
After the login, the server creates an entry: "session abc = user 42". The browser receives `abc` in a **cookie** and sends it with each request. The server looks it up.

It is like a cloakroom ticket: the number itself means nothing, only the cloakroom knows what belongs to it. **Logging out** is easy: delete the entry, and the ticket is worthless.

## JWT
A **JSON Web Token** contains the information itself: "user 42, role editor, valid until 12:15", with a **signature** of the server. It is like a concert ticket with a seal: everybody at the entrance can check it without calling anybody.

The advantage: no lookup, which is good with many services. The disadvantage: it is valid until it expires, even if you have locked the user. So give it a short life, for example 10 minutes, and use a **refresh token** to get a new one. This one can be blocked on the server. Also note: the content of a JWT is signed, but **not secret**. Anybody can read it.

## Passwords
Never store a password in plain text, and do not encrypt it either. Store a **hash** from a method that is slow on purpose, such as **Argon2** or **bcrypt**, with a random part for each user (**salt**). If the database is stolen, guessing takes a very long time.

## Three attacks on a login
**Session fixation.** The attacker gets a session number from your site and makes Ann log in with **this** number. Now both have it. Solution: create a **new** number at every login and every change of rights.

**A stolen refresh token.** It is valid for 30 days. Solution: **rotation**. Each use gives a new one and ends the old one. If the old one appears again, somebody has a copy, so end the whole family of tokens. Details in [OAuth attacks](/lessons/oauth-attacks-and-what-stops-each-one).

**Tried-out passwords.** Lists from other break-ins are tried on your site. A limit per account is not enough, because each account is tried only once. Compare new passwords with known stolen ones, limit per network, and offer **passkeys**: there is no password that could be stolen, and they only work on the real site.

## Interview questions
**Session or JWT for a web app?** For a normal web app, sessions in a cookie are simpler and safer, because you can end them immediately. JWTs are useful when many services must check the identity independently, or for mobile apps and interfaces.

**How does "Sign in with Google" work?** 1. Your app sends the browser to Google. 2. You log in **there** and agree. The app never sees your password. 3. Google sends the browser back with a short **code**. 4. The app exchanges the code for tokens. 5. The ID token says who you are. The method is called **OAuth 2.0**, and with the identity it is **OpenID Connect**. **PKCE** is an additional protection: a stolen code is useless without a secret that only the original app knows.

**Where do you store a token in the browser?** Best in a cookie with `HttpOnly` (JavaScript cannot read it), `Secure` (only over HTTPS) and `SameSite` (not with requests from other sites). In localStorage, any malicious script on the page could read it.

**RBAC or ABAC?** Role-based: "editors may edit." Attribute-based: "editors may edit documents of their own team." Begin with roles, and add attributes when roles are not enough.

**How do you log out everywhere with JWTs?** Keep a version number for each user and compare it with the token. This needs a lookup again, but only a small, fast one.
