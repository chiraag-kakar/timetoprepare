---
tags: ["Ignition", "TurboFan", "hidden class", "inline cache", "deoptimization"]
sources: [["V8: fast properties", "https://v8.dev/blog/fast-properties"], ["V8: kinds of elements", "https://v8.dev/blog/elements-kinds"]]
---

**V8** is the engine that runs JavaScript in Chrome and in Node.js. It makes a language without fixed types surprisingly fast. The trick: it **watches** your code while it runs, and builds a faster version for the parts that are used often.

## From text to machine code
1. The text is read and turned into a tree.
2. The tree becomes **bytecode**, a simple intermediate language. The interpreter **Ignition** runs it immediately. This starts fast.
3. While it runs, V8 notes which types it sees: "This addition has always had integers."
4. Functions that run often are translated into real machine code, in several levels: **Sparkplug**, **Maglev** and **TurboFan**. The higher the level, the more time is spent on optimizing, and the faster the result.

## Hidden classes
How does V8 find `p.x` quickly when each object can have any properties? It gives objects with the same properties **in the same order** a common plan, the **hidden class** (or shape). The plan says: x is at place 0, y is at place 1. If a line of code always sees the same plan, it can access the place directly.

```
// same shape: same names, in the same order
const a = { x: 1, y: 2 };
const b = { x: 3, y: 4 };

// another shape
const c = { y: 2 };
c.x = 1;

const sum = p => p.x + p.y;   // one shape seen: fast; many: slow
```

`a` and `b` have the same plan. `c` got its properties in a different order, so it has another plan. If `sum` sees only one plan, it is fastest. With many different ones, it has to search each time.

## One property, ten times slower
```
function area(s) { return s.w * s.h; }
```
In the program, the function always gets `{w, h}`. V8 notices the shape and reads from a fixed place: practically free. Then somebody builds a few objects as `{h, w}` and some with an additional `name`.

| Different shapes at this place | How V8 looks it up | Effort |
|---|---|---|
| 1 | directly | 1 |
| 2 to 4 | compares one after the other | about 1.5 to 3 |
| more than 4 | general table | about 5 to 10 |

You only notice it in places that run millions of times.

**`delete` is a special trap**: `delete user.password` often turns the object into a slow dictionary. Better, build a new one without this field: `const { password, ...rest } = user`.

**Lists too have kinds**: only whole numbers, then decimal numbers, then anything, and each of them with or without gaps. It only ever goes in the direction of "slower". `list[1000] = 1` on an empty list creates gaps.

**How do you prove it?** Never by guessing, and do not measure 100 runs, because then you only measure the interpreter:
```
node --cpu-prof app.js        # open the file in the browser's developer tools
node --trace-deopt app.js     # why was optimised code thrown away?
```

## Interview questions
**Why can a different order of properties make code slower?** It creates different hidden classes. A function that sees many of them loses its direct access. So create similar objects in the same way, with all fields in the constructor.

**What is a deoptimization, and what causes it?** The fast version is a bet: "Only integers will come here." If a text comes, the bet is lost. V8 throws the fast version away, goes back to the bytecode, and collects experience again. Typical causes: a function gets different types, or objects change their shape.

**Is JavaScript interpreted or compiled?** Both. First bytecode is interpreted, then the frequent parts are compiled into machine code during execution. This is called **just-in-time compilation** (JIT).

**Is delete bad?** For objects used often, it can be. The object may be changed into a slower form. Set the field to `undefined`, or use a `Map` if keys come and go.

**What follows for measurements?** The first runs are slow. Warm the code up first, and use the result, otherwise the optimizer may remove the entire work. And: write clear code first, and optimize only what you have measured.
