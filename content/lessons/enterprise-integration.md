---
tags: ["SSO", "SAML", "SCIM", "VPC", "CDC", "ETL", "audit log"]
sources: [["OWASP cheat sheet: authorization", "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html"]]
---

In large companies you almost never begin with an empty table. Your software has to work with systems that are 20 years old and that nobody fully understands any more. This is called **enterprise integration**.

## Getting the data
Begin with the simplest way that is fresh enough:

- **A nightly export (ETL)**: a file or a copy each night. Often enough for reports.
- **A read-only copy of the database**: fresher, without disturbing the original.
- **A stream of changes (CDC, change data capture)**: every change arrives within seconds. More effort.

Build a thin **translation layer** that turns their names and formats into yours. If their system changes, only this layer has to be repaired.

Check every delivery: how many rows are there compared with yesterday? Are there empty fields? Sudden jumps? Otherwise you notice mistakes only when a customer complains.

## Login and rights
Use the login of the company: **SAML** or **OIDC**. Take over the list of employees with **SCIM**, so that somebody who leaves loses access automatically. Never create a second list of passwords.

## Where does it run?
In your cloud, in the cloud of the customer, or on their own computers without internet. Each step makes updates and finding errors harder. Ask this on the **first day**. It changes the entire design.

## Trust
The security department will ask: who can see what? Is it logged? Is it encrypted? How long is data kept? Prepare a page with the answers, before they ask.

## What you hand over: the integration map
It shows for each system who owns the data, how you get it, and where the border is. The example continues the [discovery brief](/lessons/the-decomposition-interview) for the sales assistant of Nordwind GmbH.

| System | What we need | Owner of the data | Way and freshness | Who may see what | If it fails |
|---|---|---|---|---|---|
| CRM | contacts, notes | sales, Mr Okoye | interface, live | with the login of the person | page without notes, with a hint |
| ERP | open orders | back office, Ms Lind | copy each night at 2:00 | only their own region | yesterday's data, with its date |
| Shared drive | contracts | legal department, Mr Haas | list of changes, every 15 minutes | rights of the folder are taken over | link to the folder |
| Employee list | teams, regions | personnel, Ms Berger | SCIM, live | service account, read only | last state, alarm after 1 day |

**Borders**
- The assistant acts with the rights of the **person**, never with those of an administrator. The only service account can read the list of employees and nothing else.
- The text of the contracts stays in the customer's cloud. Only the question and the chosen passages go to the model.
- We write **nothing** into any of the four systems.

**Differences that we found**

| Contradiction | Rule | Decided by |
|---|---|---|
| Customer number with and without leading zeros | always 8 digits, filled with zeros | Ms Lind |
| Address in CRM and ERP differs for 6% | for deliveries, the ERP counts | Mr Okoye |
| Two contracts "final" | the one with the later signature | Mr Haas |

Go through this table with all owners in **one** meeting. Half of the later errors become visible in this hour.

## Interview questions
**The only data source is a nightly CSV file on an FTP server. What do you do?** Accept it and make it reliable. 1. Fetch the file automatically, and store the original unchanged. 2. Check the columns, the number of rows and the types. If something is wrong, stop, keep yesterday's data, and send an alarm. 3. Load it so that repeating it does no harm. 4. Show in the interface: "Data as of last night." 5. Then ask whether fresher data would change a decision. Only if so, propose a better way.

**Data must not leave their network. How do you offer an LLM feature?** Two ways: an open model on their own computers with GPUs, or a private access in their own cloud account, with a contract that nothing is stored or used for training. Choose a narrower task, because a smaller model has to do it, and use the same tests as elsewhere. Clarify how updates get in and how you learn about errors without seeing the data.

**Two systems contradict each other. Which one is right?** Ask who makes decisions with which number. Write down the rule, for example "for addresses, the billing system counts". Make the differences visible and do not hide them.
