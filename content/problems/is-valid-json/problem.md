## The problem

JSON is the most common format for data on the web. Write a function that checks whether a text is **exactly one valid JSON value**. Do not use a finished parser.

These are the rules:

- A value is an object, a list, a text, a number, `true`, `false` or `null`.
- An **object** has curly brackets and contains pairs of a text, a colon and a value, separated by commas. A **list** has square brackets and contains values, separated by commas. Both may be empty. There must be no comma after the last entry.
- A **text** is in double quotation marks. After a backslash only `" \ / b f n r t` may follow, or `u` with four hexadecimal digits. Control characters are not allowed.
- A **number** may begin with a minus, but not with a plus. It must not have a zero at the front, except for 0 itself. After the point and after `e` or `E` there must be at least one digit. After the e, a sign is allowed.
- Spaces, tabs and line ends are allowed around each part.

## Examples

### Example 1

[[example 1]]

Everything follows the rules.

### Example 2

[[example 2]]

There is a comma after the last entry.

## Limits

- 0 ≤ length ≤ 10000
- nesting up to 500 deep

[[try-first]]

## Understand it first

JSON is built like Russian dolls: a list can contain an object, and this can contain a list again. The definition refers to itself, so the program may do so too. Write **one small function for each rule**. The function for a value calls the function for a list, and this calls the function for a value again.

## The limit that decides

Up to 500 levels deep: recursion is fine, but say that you have checked this.

## Start simple: brute force

[[cost not possible with a pattern]]

A regular expression, a search pattern, cannot do this. It cannot count how many brackets are open when the nesting may be of any depth.

## The best way: the key idea

[[cost O(n) | O(depth)]]

**Recursive descent**: a position i moves through the text, only forward. The function `value()` looks at the next character and then knows which rule must follow: `{` an object, `[` a list, `"` a text, otherwise a word or a number. Each function moves i behind the part it has read, and returns whether it was valid.

## The solution, step by step

1. Write the small helpers: skip spaces, "eat" a particular character if it is there, read digits.
1. string(): check the quotation marks, the backslashes and the control characters.
1. number(): optional minus, then a 0 or digits, then an optional fraction, then an optional exponent.
1. list(end, element): after the opening bracket either the end, or elements separated by commas, and then the end.
1. value(): skip spaces, choose the rule, skip spaces.
1. At the end, value() must be true **and** i must be at the end of the text.

## The full code

```js
function isValidJson(text) {
  let i = 0;
  const space = () => { while (' \n\r\t'.includes(text[i] ?? 'x')) i++; };
  const eat = c => text[i] === c && ++i > 0;
  const word = w => text.startsWith(w, i) && (i += w.length) > 0;
  const digits = () => { const from = i; while (text[i] >= '0' && text[i] <= '9') i++; return i > from; };
  const string = () => {
    if (!eat('"')) return false;
    while (i < text.length) {
      const c = text[i++];
      if (c === '"') return true;
      if (c < ' ') return false;
      if (c === '\\') {
        const e = text[i++];
        if (e === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(text.slice(i, i + 4))) return false;
          i += 4;
        } else if (!e || !'"\\/bfnrt'.includes(e)) return false;
      }
    }
    return false; // never closed
  };
  const number = () => {
    eat('-');
    if (!eat('0') && !digits()) return false;
    if (eat('.') && !digits()) return false;
    if (eat('e') || eat('E')) {
      if (!eat('+')) eat('-');
      if (!digits()) return false;
    }
    return true;
  };
  const list = (close, item) => { // after the opening bracket
    space();
    if (eat(close)) return true;
    do { if (!item()) return false; } while (eat(','));
    return eat(close);
  };
  const pair = () => { space(); if (!string()) return false; space(); return eat(':') && value(); };
  const value = () => {
    space();
    const ok = eat('{') ? list('}', pair) : eat('[') ? list(']', value) : text[i] === '"' ? string()
      : word('true') || word('false') || word('null') || number();
    space();
    return ok;
  };
  return value() && i === text.length;
}
```

```py
def isValidJson(text):
    i, n = 0, len(text)

    def space():
        nonlocal i
        while i < n and text[i] in ' \n\r\t': i += 1

    def eat(c):
        nonlocal i
        if text.startswith(c, i):
            i += len(c)
            return True
        return False

    def digits():
        nonlocal i
        start = i
        while i < n and '0' <= text[i] <= '9': i += 1
        return i > start

    def string():
        nonlocal i
        if not eat('"'): return False
        while i < n:
            c = text[i]; i += 1
            if c == '"': return True
            if c < ' ': return False
            if c == '\\':
                e = text[i:i + 1]; i += 1
                if e == 'u':
                    h = text[i:i + 4]; i += 4
                    if len(h) < 4 or any(x not in '0123456789abcdefABCDEF' for x in h): return False
                elif not e or e not in '"\\/bfnrt': return False
        return False                                  # never closed

    def number():
        eat('-')
        if not eat('0') and not digits(): return False
        if eat('.') and not digits(): return False
        if eat('e') or eat('E'):
            if not eat('+'): eat('-')
            if not digits(): return False
        return True

    def items(close, item):                           # after the opening bracket
        space()
        if eat(close): return True
        while True:
            if not item(): return False
            if not eat(','): return eat(close)

    def pair():
        space()
        if not string(): return False
        space()
        return eat(':') and value()

    def value():
        space()
        if eat('{'): ok = items('}', pair)
        elif eat('['): ok = items(']', value)
        elif text[i:i + 1] == '"': ok = string()
        else: ok = eat('true') or eat('false') or eat('null') or number()
        space()
        return ok

    return value() and i == n
```

```cpp
struct JsonCheck {
    const string& t;
    size_t i = 0;

    void space() { while (i < t.size() && strchr(" \n\r\t", t[i])) i++; }
    bool eat(const string& w) {
        if (t.compare(i, w.size(), w) != 0) return false;
        i += w.size();
        return true;
    }
    bool digits() {
        size_t from = i;
        while (i < t.size() && isdigit((unsigned char)t[i])) i++;
        return i > from;
    }
    bool str() {
        if (!eat("\"")) return false;
        while (i < t.size()) {
            char c = t[i++];
            if (c == '"') return true;
            if ((unsigned char)c < ' ') return false;
            if (c != '\\') continue;
            if (i >= t.size()) return false;
            char e = t[i++];
            if (e == 'u') {
                for (int k = 0; k < 4; k++, i++)
                    if (i >= t.size() || !isxdigit((unsigned char)t[i])) return false;
            } else if (!strchr("\"\\/bfnrt", e)) return false;
        }
        return false;                                    // never closed
    }
    bool number() {
        eat("-");
        if (!eat("0") && !digits()) return false;
        if (eat(".") && !digits()) return false;
        if (eat("e") || eat("E")) {
            if (!eat("+")) eat("-");
            if (!digits()) return false;
        }
        return true;
    }
    bool items(const string& close, bool object) {       // after the opening bracket
        space();
        if (eat(close)) return true;
        do {
            if (object) {
                space();
                if (!str()) return false;
                space();
                if (!eat(":")) return false;
            }
            if (!value()) return false;
        } while (eat(","));
        return eat(close);
    }
    bool value() {
        space();
        bool ok = eat("{") ? items("}", true) : eat("[") ? items("]", false)
                : i < t.size() && t[i] == '"' ? str()
                : eat("true") || eat("false") || eat("null") || number();
        space();
        return ok;
    }
};

bool isValidJson(string text) {
    JsonCheck check{text};
    return check.value() && check.i == text.size();
}
```

## Walk through an example

Take the text `[1, 2,]`.
1. value sees `[` and calls list. The next character is not `]`.
1. The value 1 is read, then a comma, then the value 2, then a comma.
1. Now another value must follow. But there is `]`, which begins no value. Return false.

## Why it works, and what it costs

The position only moves forward: O(n) time. The recursion is as deep as the nesting: O(depth) memory.

## What stays true at every step

Every function begins at the first character of its part and ends directly **behind** it. So nobody has to know who called it. At the end, the position must be exactly at the end of the text. Otherwise there is something left over.

## Common mistakes

- Forgetting to check whether anything is left at the end, as in `1 2`.
- Accepting numbers such as 01, .5, 5. or +1.
- Allowing keys without quotation marks or single quotation marks.

## An input that breaks a tempting shortcut

The texts `[1,]`, `01`, `"a` and `1 2`. All of them pass a simple check that only counts brackets, and all of them are wrong: a comma without a successor, a zero in front, an open text, and two values. The right answer for `[1,]` is **false**.

## What the interviewer asks next

- **A file of 50 GB?** Read it as a stream, with a stack only for the open brackets.
- **Why is 01 not valid?** The rules of JSON do not allow a zero in front of other digits.

## Remember this

One function for each rule, one position that only moves forward.
