---
sources: [["TypeScript handbook: narrowing", "https://www.typescriptlang.org/docs/handbook/2/narrowing.html"]]
---

TypeScript checks your code **before** it runs. At runtime, the types are gone. This sentence explains both its value and its limits.

## 1. Make wrong states impossible
```
type Payment = {                    // weak: 8 combinations, most of them nonsense
  loading: boolean; error?: string; receipt?: string;
};

type Payment =                      // strong: exactly three
  | { status: 'loading' }
  | { status: 'failed'; reason: string }
  | { status: 'paid'; receipt: string };
```
Now `p.receipt` is only permitted after you have checked `p.status === 'paid'`. This is called a **discriminated union**, and it is the most useful tool of the language.

## 2. The compiler finds the forgotten case
```
function text(p: Payment): string {
  switch (p.status) {
    case 'loading': return 'Please wait';
    case 'failed':  return p.reason;
    case 'paid':    return 'Receipt ' + p.receipt;
    default: { const never_: never = p; return never_; }
  }
}
```
If somebody adds `'refunded'` tomorrow, this line becomes an error, in **every** place that has to handle it. Without it, you would find out from a customer.

## 3. At the border: `unknown`, not `any`
```
const data = await res.json() as Order;    // a promise nobody checks
const data = Order.parse(await res.json()); // checked at runtime (for example with Zod)
```
`any` switches off the checking, and it spreads: everything that touches it also becomes `any`. `unknown` says: "I do not know, so check first." Everything that comes from outside (network, storage, address, forms) has to be **checked at runtime**.

## 4. Do not mix up two numbers
```
type UserId  = string & { readonly _: 'UserId' };
type OrderId = string & { readonly _: 'OrderId' };
function cancel(order: OrderId, by: UserId) { ... }
cancel(userId, orderId);   // error at compile time
```
For the computer, both are simple texts. For you, it is the difference between cancelling an order and an incident.

## 5. Generics: connect input and output
```
function pick<T, K extends keyof T>(x: T, keys: K[]): Pick<T, K> { ... }
pick(user, ['name', 'emial']);   // error: "emial" does not exist
```
A generic is worth it when the type of the **result** depends on the type of the **input**. If the letter T appears only once, you do not need it.

## When something fails
**"It compiled, and still: cannot read properties of undefined."** Usual reasons: `as` was used, the server sent something else, or `list[5]` was read: TypeScript says `T`, although there may be nothing there. `noUncheckedIndexedAccess` makes this visible.

**A type that nobody understands.** Four levels of conditions, and the error message has 40 lines. Types are also code that somebody has to read. Write a simple version, perhaps with a little repetition.

## What TypeScript cannot do
- It does not exist at runtime. An answer from the network can be anything.
- `as Order` is a claim and not a check. Count them in your project: each is a place at which the compiler was silenced.
- Array access: `list[5]` has the type of an element, although it may be `undefined`. Switch on `noUncheckedIndexedAccess`.

**When less is better:** if a type is harder to read than the code it protects, simplify it. Types are for people, too.

## Interview questions
**interface or type?** For objects, almost the same. `type` can also do unions. `interface` can be extended later from several places, which is useful for libraries and surprising elsewhere. Choose one as the standard.

**How do you bring TypeScript into a large old project?** Permit both, new files in TypeScript, then the most frequently used modules first. Switch on `strict` for new files immediately, and count the remaining `any` so that the number falls every week.

**What is structural typing?** What counts is the **form** and not the name. Every object with `name: string` fits. This is practical, but it is also why `UserId` and `OrderId` need the trick above.

**Does it replace tests?** It replaces those that check whether a field exists. Not those that check whether 10% discount on 100 is 90.
