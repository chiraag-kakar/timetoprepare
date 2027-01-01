---
sources: [["OpenTofu: state", "https://opentofu.org/docs/language/state/"]]
---

## Describe the goal, not the way
A script says: "Create a bucket." If you run it twice, there is an error or a second bucket. **Declarative** code says: "There is a bucket with this name." Run it a hundred times, and there is one.

```
resource "aws_s3_bucket" "invoices" {
  bucket = "acme-invoices-prod"
}
resource "aws_s3_bucket_versioning" "invoices" {
  bucket = aws_s3_bucket.invoices.id
  versioning_configuration { status = "Enabled" }
}
```
The second one refers to the first one. From this, the tool builds a graph and knows the order. What does not depend on each other is created at the same time.

## Three things are compared

| | What it is |
|---|---|
| **Code** | how it should be |
| **State** | a file: what I created last time, with its real numbers |
| **Reality** | what the cloud says now |

`plan` reads all three and shows the difference: `+` create, `~` change, `-` destroy, `-/+` **destroy and create again**.

The last one is the dangerous one. Somebody changes the name of a database in the code. The name cannot be changed afterwards, so: `-/+`. The database is deleted and created again, empty. This is why a person reads the plan, and why important things get `lifecycle { prevent_destroy = true }`.

## The state is the most sensitive file
- **It contains secrets**, often passwords in plain text. So: encrypted, in a protected store, never in Git.
- **It must exist only once.** Two people start at the same time, both read the old state, both create a network. The second one overwrites the first state, and one network becomes an orphan that nobody knows. So the store needs a **lock**.
- **If it is lost**, everything still exists, but the tool knows nothing about it and wants to create everything again. So: versions, and a way back.

## Drift: somebody clicked
At night, during a failure, Ben opens a port by hand. The next morning, the plan shows `~ close port`. If somebody applies it without reading, the failure is back.

Three rules: nobody has permanent write access by hand. A nightly `plan` reports deviations. And after each emergency, the change is put into the code on the next day.

## Dividing it up
One state for everything means: each change of a button takes 10 minutes and can destroy everything. A useful division:

```
network/        changes twice a year, few people
data/           databases, extra careful
service-shop/   the team itself, several times a day
```
And each of them per environment. **Modules** are functions: `module "service" { name = "shop", cpu = 512 }`. Fix their version, otherwise a change in the module hits everybody at once.

## The way into production
1. A change is proposed. The build carries out `plan` and writes the result under it.
2. Automatic rules check it: no public bucket, no `*` in rights, no `destroy` for databases.
3. A colleague reads the **plan** and not only the code.
4. After merging, exactly **this** plan is applied.

## Interview questions
**Somebody already built everything by hand. How do you begin?** With one small, harmless part: write the code, `import` it, until the plan shows **no changes**. Then the next one. Never everything at once.

**Terraform or the tools of the cloud provider?** With one cloud, CloudFormation or CDK also work well, and the provider looks after the state. Terraform (or OpenTofu, its open branch) if you want one language for several providers, also for DNS, monitoring and GitHub.

**And what about Kubernetes?** The same idea, but with one difference: a controller compares **all the time** and not only when you call it. With GitOps (Argo CD, Flux), it fetches the goal from Git by itself. So drift is corrected within minutes.

**How do you test infrastructure?** Check the plan with rules, build a copy in a separate account, run some requests against it, and destroy it again. The last step is a test, too: whatever cannot be destroyed cleanly was not described completely.
