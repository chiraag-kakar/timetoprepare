---
sources: [["AWS: multi-account strategy", "https://docs.aws.amazon.com/whitepapers/latest/organizing-your-aws-environment/organizing-your-aws-environment.html"]]
---

An AWS **account** is the hardest wall that AWS offers. Limits, bills and permissions end there. So use many of them: this costs nothing extra.

## The layout

| Account | Content | Who gets in |
|---|---|---|
| Management | only the organisation and the bill | two people |
| Log archive | all logs, cannot be changed | security, read only |
| Security | alarms, scans, access in an emergency | security team |
| Network | Transit Gateway, DNS, central exits | network team |
| Shop production | | releases by the pipeline, people read only |
| Shop test | | the team |
| Playground | with a budget and automatic deletion | everybody |

A useful rule: one account per **product and environment**. If somebody makes a mistake in "Shop test", nothing can happen to production, because no path leads there.

## Three kinds of guardrails
1. **Prevent** (SCP): "Nobody may switch off CloudTrail", "only Frankfurt and Mumbai", "no public databases".
2. **Detect** (Config, Security Hub, GuardDuty): "This bucket has been public for 5 minutes."
3. **Repair** automatically: the bucket is closed again and the team is informed.

Prevent only what is **never** right. Everything else you detect. Otherwise the platform team becomes a bottleneck, and teams look for ways around it.

## Worked example: a stolen key
1. 09:12 A key of the test account appears in a public repository.
2. 09:14 GuardDuty reports: calls from an unusual country.
3. 09:15 An automatic step attaches a policy that forbids everything to this user.
4. 09:30 What did it do? CloudTrail in the **log archive** shows every call. The attacker could not delete it, because it lies in another account.
5. Damage: 14 machines in the test account, stopped by the budget. Production: not affected.

With a single account, the same key could have reached the customer data.

## Backups that survive
Copies go to **another account** with a different administrator and a lock that nobody can remove before the date (Vault Lock or Object Lock, both in **compliance** mode; in governance mode, people with a special right can). Whoever takes over production then still cannot delete the backups. Attackers try exactly this first.

## Interview questions
**How does a new team get an account?** By filling in a form, and 30 minutes later it is there: created by code, with network, logs, roles, budget and tags. If it takes two weeks, teams share accounts, and the walls are gone.

**How do people log in?** Once, through IAM Identity Center with the company login and MFA. Then they choose account and role, and get keys for some hours. No users with passwords in the individual accounts.

**What does the change to many accounts cost?** Networks have to be connected, common tools need roles across accounts, and somebody has to look after the platform. For a company with five developers, three accounts are enough: production, test, and logs with backups.

**How do you prevent the platform team from being asked about everything?** Good defaults as code that everybody can use, few hard prohibitions, and a dashboard on which each team sees its own open points.
