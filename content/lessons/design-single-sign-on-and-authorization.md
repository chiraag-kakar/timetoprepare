---
tags: ["OAuth 2.0", "OIDC", "RBAC", "token"]
sources: [["Zanzibar: Google's global authorization system", "https://research.google/pubs/zanzibar-googles-consistent-global-authorization-system/", "2019"]]
---

**The question.** Design login and permissions for a company with 50 internal tools. One login should open every door.

## Two different questions
- **Authentication**: who are you?
- **Authorization**: what may you do?

Without a common solution, every tool has its own passwords. If somebody leaves, somebody forgets to block them in tool 37.

## What we need
- Log in once, use all tools (**single sign-on**).
- A second factor.
- Rights by role and by individual document.
- Block somebody within minutes everywhere.
- A record of who was allowed to do what.
- Extremely reliable: if this fails, nobody can work.

## The design

```diagram
a (0,0) Ann
t (1,0) Tool
l (1,1) Login
r (2,0) Rights
k (2,1) Keys
a -> t
a -> l
t -> l
t -> r
t -> k
```

**Logging in**
1. Ann opens the wiki. She has no session, so she is redirected to the central login.
2. She logs in there with a passkey or a password and a second factor.
3. The login service sends her back with a short-lived **code**.
4. The wiki exchanges the code for tokens, directly from server to server. It never saw the password.
5. If she now opens the calendar, she is redirected as well, but the login service already knows her. She goes straight through.

This procedure is a standard: **OpenID Connect**.

**Working**
- The **access token** is signed and valid for 10 minutes. Each tool checks the signature itself with the public key. So it does not have to ask the login service each time.
- The **refresh token** is valid for longer and is only used to get new access tokens.

**Asking for rights**
The tool asks the permission service: "May Ann edit document 7?" It answers in a few milliseconds.


## The interface and the data

### The interface

```wrap
GET /authorize (code flow with PKCE)
POST /token
GET /.well-known/jwks.json
POST /check {subject, action, resource}
```

### Data tables

```wrap
users(id, org_id, status)
sessions(id, user_id, device, expires_at, revoked_at)
relations(object, relation, subject)
signing_keys(kid, public_key, not_after)
```

## Going deeper
**Fast and yet revocable.** A signed token cannot be called back, because nobody asks anybody. So it lives only briefly. If somebody is dismissed, we block the refresh token, and after at most 10 minutes it is over. For especially dangerous tools, ask directly each time.

**Changing refresh tokens.** Each one can be used only once, and you then get a new one. If an old one appears again, it was stolen: end the entire session.

**Rights as relationships.** Roles such as "admin" are enough for the rough things. But "Ann may edit because the folder is shared with her team" needs relationships: *document 7 is in folder 3*, *folder 3 may be edited by team sales*, *Ann is in sales*. The answer is a path through these facts.

**Changing the signing key.** First publish the new public key, wait until all tools have it, then sign with it, and later remove the old one.

## The permission service in detail
Our tools are also sold to other companies. So each question about rights has three parts: **who**, **what** and **in which company** (the tenant).

**Two models**

| | Roles (RBAC) | Relationships (ReBAC) |
|---|---|---|
| The rule | "Editors may edit all documents" | "Whoever may edit the folder may edit what is in it" |
| Good for | a few groups, the same everywhere | sharing single things, nested folders and teams |
| Becomes difficult when | each exception needs a new role | somebody asks "who can see this?" and the chain is long |
| Example | administrator, accountant | Google Drive |

Most products need both: roles for the company, relationships for the single document.

**A concrete rule.** Acme has a folder "Offers". The team Sales may edit it. Ann is in Sales. Ben from another company was invited to read one document. These are four facts:

```
acme/team:sales     member   user:ann
acme/folder:offers  editor   acme/team:sales
acme/doc:7          parent   acme/folder:offers
acme/doc:7          viewer   user:ben
```

**A check.** "May Ann edit document 7?"
1. Is Ann directly an editor of doc 7? No.
2. Does doc 7 have a parent? Yes, the folder Offers. Who may edit it? The team Sales.
3. Is Ann a member of Sales? **Yes.** Allowed.

The tenant is at the beginning of every fact and every question. A search that begins with `acme/` cannot reach the facts of another company, even if a program has an error.

**A change.** Somebody removes Ann from Sales. That is a single deleted fact, and she loses all documents of the folder at once. The service answers with a **version**, for example 5001. The tool stores it with the document. At the next check, it says: "Answer me with a state that is at least 5001."

Why? Imagine: at 12:00 you remove Ben, and at 12:01 you write something secret into the document. If a slow copy of the rights still has the state of 11:59, Ben sees the secret. The version prevents exactly this. Google calls this the "new enemy" problem and describes it in the paper about its system Zanzibar.

**An urgent block.** Answers are cached, for example for 10 seconds, otherwise 100 checks per page are too slow. So a removed right may still work for up to 10 seconds:

| Where | How old at most | What you do in an emergency |
|---|---|---|
| Cache in the tool | 10 s | message "forget Ann", in addition to the expiry |
| Cache in the service | 5 s | the check demands the newest version |
| Access token | 10 min | block list, checked for critical tools |

So the honest promise is: usually within seconds, at most 10 minutes, and at once for the critical tools. **Write down this number.** Somebody will ask for it after an incident.

**What the record must contain.** Not only "Ann was allowed". Rather: when, who, what, which company, the answer, the **path** that led to it (Ann, Sales, Offers, document 7), the version of the rights, and for changes also who made them and why. It can only be added to, and is stored separately from the service. Only then can you answer the question "who could see this document on 3 May?".

## When something fails
- **The login service fails**: whoever is logged in can continue for some time, because the tools check the tokens themselves. It runs in several regions. In addition, there is a sealed emergency access for administrators.
- **A token is stolen**: short lifetime, only in protected cookies, and unusual behaviour ends the session.

## Interview questions
**Somebody is dismissed at noon. How quickly are they out?** The personnel system reports it to the login service. The account is blocked, all refresh tokens deleted. Within 10 minutes the last access token expires. For critical tools, a block list is checked, so it is immediate. Do not forget: API keys, running connections and access to servers.

**Every tool asks for rights in a list of 100 documents. How does this stay fast?** One request for all 100 at once. Or the other way round: "Give me all the documents that Ann may see." Cache answers for a few seconds.

**How do other companies log in?** With SAML or OpenID Connect. Their own login confirms who the person is, and we never see their password.

**Why not one large token with all rights in it?** It would be too large, and rights would be outdated until it expires. The token says **who** you are, and rights are asked for separately.

## What is expected at each level

**Mid.** Login with OpenID Connect, tokens, roles, and passwords stored with a slow hash.

**Senior.** Explains token life, rotation of refresh tokens and keys, logout everywhere, and rights checked at each service.

**Architect.** Splits identity from permission, connects company directories, plans for the case that login is down, and keeps an audit of each decision.
