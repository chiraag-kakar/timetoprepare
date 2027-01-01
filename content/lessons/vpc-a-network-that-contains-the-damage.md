---
sources: [["AWS: VPC endpoints", "https://docs.aws.amazon.com/vpc/latest/privatelink/vpc-endpoints.html"], ["AWS: security groups", "https://docs.aws.amazon.com/vpc/latest/userguide/vpc-security-groups.html"]]
---

A **VPC** is your own closed-off network in AWS. By default nothing gets in. Everything that is reachable is so because you decided it.

## The standard layout
Take the range `10.20.0.0/16` (65,536 addresses) and three zones. In each zone:

| Subnet | Size | What is in it | Way to the internet |
|---|---|---|---|
| public | /24, 256 addresses (AWS keeps 5 in every subnet) | only load balancers and NAT | direct |
| private | /19, 8,192 addresses | your programs | out through NAT, nobody in |
| data | /24 | databases | **none** |

A subnet is "public" only because its route table contains a way to the internet gateway. There is no other difference.

Choose the ranges so that they never overlap with other networks of your company. Two networks with the same addresses cannot be connected later. This is the mistake that is hardest to correct.

## Two kinds of doors
- A **security group** stands in front of each machine. It remembers connections: if a request may go out, the answer may come in. It knows only "allow". The best trick: name **groups** and not addresses. "The database accepts port 5432 from the group `orders-api`." This stays right however many machines there are.
- A **network ACL** stands in front of the subnet. It remembers nothing, so you need rules for both directions. Use it only for rough blocks.

## The ways out, and what they cost
A program in the private subnet wants to read from S3.

1. **Through NAT**: works, but costs a price per hour and per gigabyte.
2. **Through a gateway endpoint** for S3 and DynamoDB: a free entry in the route table. The data never leaves the AWS network.
3. **Through an interface endpoint** (PrivateLink) for other services: a private address in your subnet, with a price per hour and per gigabyte, usually cheaper than NAT for a lot of data.

**Worked example**: a job reads 100 TB per month from S3. With a NAT price of 0.045 dollars per GB (US East, check the current price), this is 4,500 dollars. With a gateway endpoint: 0. This is one line in the configuration, and the most common waste in AWS bills.

## Connecting several networks
- **Peering**: two VPCs directly. Not transitive: A to B and B to C does not give A to C. For 10 networks you would need 45 connections.
- **Transit Gateway**: a central hub. Good from about five networks.
- **PrivateLink**: offers **one service** and not the whole network. Best for other companies or strictly separated teams.

## When something fails
**"Connection timed out" or "refused"?** Timed out: a door swallows the packet, so look at security groups, routes and ACLs. Refused: the packet arrived, but no program listens there.

**A zone fails, and programs in the other two lose the internet.** All of them used the single NAT in the failed zone. One NAT per zone costs more, but keeps the zones independent.

**The function no longer gets an address.** The subnet was too small. Functions, containers and load balancers all need addresses. So make private subnets generous.

## Interview questions
**How do you make sure that the database can never be reached from outside?** Three independent layers: its subnet has no route to the internet, it has no public address, and its security group accepts only the group of the program. An SCP can also forbid public databases in general.

**How do developers reach a private machine?** Not with an open SSH port. With Session Manager: no open port, login through IAM, and every session is recorded.

**Security group or ACL?** Security groups for everything. ACLs only to block a certain range for an entire subnet, because groups cannot forbid anything.

**How do you prevent stolen data from being sent out?** Endpoints with a policy that only permits your own buckets, no NAT where none is needed, and a DNS filter. Then even a stolen key cannot copy data into a foreign bucket from here.
