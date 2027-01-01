---
tags: ["SOLID", "strategy", "state", "observer", "decorator", "factory"]
sources: [["Java design patterns, with code", "https://github.com/iluwatar/java-design-patterns"]]
---

**Design patterns** are proven solutions to problems that appear again and again in code. Each has a name, so that you can talk about it. You need about eight. More important than the names is one question: **what will change next month?** Put exactly this behind an interface.

## SOLID: five rules for healthy classes
**S: Single responsibility.** A class has only one reason to change. An `Invoice` calculates the total. It does not also print and send itself.

**O: Open/closed.** New behaviour comes through **new** classes and not by changing old ones. Example: discounts. Instead of adding another `if` to `total()`, you write a new class `ThreeForTwo`.

**L: Liskov substitution.** Wherever the parent type works, each child type must work too. If `Penguin` inherits from `Bird` and throws an error at `fly()`, the inheritance is wrong.

**I: Interface segregation.** Several small interfaces are better than one large one. A simple printer should not have to implement `fax()`.

**D: Dependency inversion.** Depend on interfaces and not on concrete classes. `OrderService` knows `PaymentMethod` and not `StripeClient`. In a test, you simply insert a dummy.

## The eight patterns
- **Strategy**: exchangeable calculation. Price per hour or per day.
- **State**: an object behaves differently depending on its state. A vending machine with or without money.
- **Observer**: when something happens, everybody interested is informed.
- **Factory**: one place that creates the right object.
- **Decorator**: wraps an object and adds something, for example "repeat on failure" around every channel.
- **Composite**: a single thing and a group are treated in the same way. File and folder.
- **Command**: an action as an object, so that you can undo it.
- **Singleton**: only one object exists. Use it rarely.

## A refactoring in three steps
```
function price(order) {
  if (order.type === 'student') return order.sum * 0.8;
  if (order.type === 'member')  return order.sum * 0.9 - 5;
  if (order.type === 'sale')    return order.sum * 0.5;
  return order.sum;
}
```
It becomes a problem at the fourth place in which the same `if` appears: the invoice, the email, the export. If a type is added, you will forget one.

1. **Each rule becomes a thing of its own** (strategy): `const rules = { student: o => o.sum * 0.8, member: o => o.sum * 0.9 - 5 }`.
2. **One place chooses** (factory): `const rule = rules[order.type] ?? (o => o.sum)`.
3. **All others only ask** `rule(order)`.

A new type is now one line, and a test for it is one line, too.

**The opposite mistake is just as frequent.** An interface with only one implementation, a factory for one class, five files for ten lines. The rule of thumb: build the pattern when the **second** or third case is there, and not for one that might come.

And look at the member with a sum of 3 euros: 3 · 0.9 - 5 = -2.30. No pattern finds this error. A test with a small number does.

## Interview questions
**Explain the open/closed principle with an example from your own work.** Structure your answer like this: "We had a function for shipping costs with an `if` for each supplier. With each new supplier, we changed this function, and once we broke an old one. We made an interface `Shipping` with `cost(parcel)`, and one class for each supplier. The seventh supplier was then a new file, and nobody touched the six others." Take a real example, with the damage before and the benefit after.

**Strategy or state: what is the difference?** They look the same: an object passes the work on to an exchangeable one. The difference is **who** exchanges it. A strategy is chosen from outside and usually stays. A state changes **by itself** during operation: after a coin has been inserted, "waiting" becomes "has money".

**Composition or inheritance?** Prefer **composition** ("has a") to inheritance ("is a"). An order **has** a price rule. If you made it a child class, you would need `OrderWithDiscountAndExpressAndGift` for each combination. Inheritance is good if the child really is a kind of the parent, and can replace it everywhere.

**How do you find the classes?** Underline the nouns in the task. Remove those that are only a single value, such as "colour". The verbs become methods, in the class that owns the data concerned.

**What do you watch out for with several threads?** For places where you first **check** something and then **change** it. "Is the seat free?" and "book the seat" must happen within the same lock. Keep the lock short, and never call another service while you are holding it.
