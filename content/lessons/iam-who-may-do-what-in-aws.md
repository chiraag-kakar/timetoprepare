---
sources: [["AWS: policy evaluation logic", "https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html"], ["AWS: access for third parties and the external ID", "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_common-scenarios_third-party.html"]]
---

Every call to AWS, whether you click or a program sends it, passes through **IAM**. It answers one question: may **this identity** carry out **this action** on **this resource** under **these conditions**?

## The rule in three sentences
1. At the beginning, everything is forbidden.
2. An **Allow** that fits opens the door.
3. An explicit **Deny** anywhere closes it again, whatever else is allowed.

## Who can grant, and who can only limit

| Kind of rule | Attached to | Can grant | Can limit |
|---|---|---|---|
| Identity policy | role or user | yes | yes |
| Resource policy | bucket, queue, key | yes | yes |
| Permissions boundary | role or user | no | yes |
| Service control policy (SCP) | account or organisation | **no** | yes |
| Resource control policy (RCP) | account or organisation | **no** | yes |
| Session policy | one temporary login | no | yes |

It is like a building. Your badge (identity policy) opens doors. The rules of the house (SCP) say which doors **nobody** may open, but they do not give you a badge.

## Worked example
The role `report-job` should read one folder:

```
{ "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::acme-sales/reports/*",
  "Condition": { "StringEquals": { "aws:PrincipalOrgID": "o-abc123" } } }
```
It gets AccessDenied. Look in this order:

1. **Who am I really?** `aws sts get-caller-identity`. Often the program uses a different role from the one you think.
2. **Is there a Deny?** In the SCP, the bucket policy, the boundary.
3. **Is the Allow right?** For `ListBucket`, the resource is the bucket itself (`acme-sales`), without `/*`. This is the most common mistake.
4. **Is the file encrypted with KMS?** Then the role also needs `kms:Decrypt` for the key.
5. **Is the bucket in another account?** Then **both** sides must allow it: the identity policy here and the bucket policy there.

## Roles instead of keys
A person or a program does not get a permanent key. It **takes on a role** (`sts:AssumeRole`) and gets keys that expire, usually after an hour. A server or a function gets a role automatically. Build systems such as GitHub Actions identify themselves with OIDC. So there is no secret that somebody could copy into a repository.

## When something fails
**The confused deputy.** You allow a monitoring company to take on a role in your account. Another customer of this company enters **your** role number there. Now the company reads your data for them. Solution: an **external ID** in the condition of the role. The monitoring company creates a different one for each customer and sends it with every call. AWS does not treat it as a secret. What counts is that it is unique, cannot be guessed, and is not chosen by the customer.

**The star.** `"Action": "*"` was "only for the test". Let IAM Access Analyzer suggest a policy from what the role really used in the last weeks.

## Interview questions
**What is the difference between an SCP and an identity policy?** An SCP never grants anything. It is the upper limit for an entire account. An action must be allowed by the SCP **and** by a policy that grants it.

**How do you give 30 teams freedom without danger?** Each team gets its own account. SCPs forbid the dangerous things: switching off logs, leaving the permitted regions, creating permanent keys. Teams may create roles themselves, but only with a permissions boundary, so that nobody can give themselves more than they have.

**How does a function in account A write to a queue in account B?** The role in A needs `sqs:SendMessage` for the queue, and the policy of the queue in B must name this role. If the queue is encrypted, the policy of the key as well.

**RBAC or ABAC in AWS?** With tags, one rule is enough for many teams: "you may only touch resources whose tag `team` is the same as yours". This scales well, as long as nobody can change the tags without permission.
