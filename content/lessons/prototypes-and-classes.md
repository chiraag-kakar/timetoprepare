---
tags: ["prototype chain", "new", "own property", "class syntax"]
sources: [["MDN: the prototype chain", "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain"], ["OWASP cheat sheet: prototype pollution", "https://cheatsheetseries.owasp.org/cheatsheets/Prototype_Pollution_Prevention_Cheat_Sheet.html"]]
---

JavaScript has a special way of sharing functions between objects: each object has a hidden link to another object, its **prototype**. Classes are based on this too.

## The prototype chain
You write `[1, 2].map(...)`. The array itself has no function `map`. The engine looks for it in the prototype of the array, `Array.prototype`, and finds it there. If it were not there, it would continue with the prototype of the prototype, until it finds something or the chain ends with `null`.

So `map` exists only once, and all arrays use it.

**Reading** goes up the chain. **Writing** does not: `rex.name = "Max"` creates or changes the property on `rex` itself.

## Two names that cause confusion
- `Dog.prototype` is an object that belongs to the **function** Dog. All dogs share it.
- `rex.__proto__` is the hidden link of the **object** rex. It points to `Dog.prototype`. Better read it with `Object.getPrototypeOf(rex)`.

## Reading goes up, writing stays down
```
const base = { colour: 'red', tags: [] };
const a = Object.create(base), b = Object.create(base);
a.colour = 'blue';     // creates an own entry in a
a.tags.push('new');    // changes the list in base!
console.log(b.colour); // red
console.log(b.tags);   // ['new']
```
The first line **writes** to `a`. The second one only **reads** `a.tags`, finds it further up, and changes the list there. So lists and objects belong in the constructor (`this.tags = []`) and not in the prototype.

**The attack with it.** A function copies settings from a request deep into an object:
```
merge({}, JSON.parse('{"__proto__": {"isAdmin": true}}'));
({}).isAdmin   // true, for EVERY object in the program
```
This is called **prototype pollution** and has affected well-known libraries. Protection: refuse the keys `__proto__`, `constructor` and `prototype`, use a `Map` or `Object.create(null)` for foreign keys, and check rights with `Object.hasOwn(user, 'isAdmin')`.

**Methods**: with 10,000 objects, a method in the prototype exists once. Written as an arrow function in the class body (`run = () => {...}`), it exists 10,000 times. This is only worth it if you really pass it on without its object.

## Interview questions
**What happens step by step with new Dog("Rex")?**

1. A new, empty object is created.
2. Its hidden link is set to `Dog.prototype`.
3. The function `Dog` runs, with the new object as `this`.
4. The object is returned, unless `Dog` itself returns another object.

**Write your own version of new.** The code does exactly these four steps:

```
function create(F, ...args) {
  const obj = Object.create(F.prototype);
  const out = F.apply(obj, args);
  return (typeof out === 'object' && out !== null) || typeof out === 'function' ? out : obj;
}
function Dog(name) { this.name = name; }
Dog.prototype.bark = function () { return this.name + '!'; };

const rex = create(Dog, 'Rex');
rex.bark();                       // "Rex!"
Object.hasOwn(rex, 'bark');       // false: found on the prototype
```

**What is the difference between __proto__ and prototype?** `prototype` is a property of functions, and it is the pattern for objects created with `new`. `__proto__` is the link that each object has to its pattern.

**What do classes do?** `class` is mainly a clearer way of writing. Methods go onto the prototype, and `extends` connects two prototypes. New are private fields with `#`, and that a class cannot be called without `new`.

**A list is on the prototype. What goes wrong?** All objects share this one list. If one calls `push`, all others see the change, because `push` changes the list and does not assign anything. Create lists in the constructor.

**What does Object.create(null) give you?** An object without a prototype, so an empty dictionary. Not even `toString` is in it. A `Map` is usually better.

**Why should you not change the prototype of an existing object?** Engines remember where they found properties. A change makes this knowledge worthless and slows everything down.
