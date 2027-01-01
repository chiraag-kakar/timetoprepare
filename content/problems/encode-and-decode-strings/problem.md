## The problem

Design a way to turn a list of strings into **one** string, so that it can be sent over a network, and then turn it back into exactly the same list.

Implement two functions:

- `encode(strs)` receives a list of strings and returns one string.
- `decode(s)` receives a string made by `encode` and returns the original list.

The strings may contain **any** character, including commas, spaces, digits, and any symbol you may want to use as a separator. A string may also be empty, and the list may be empty. `decode(encode(strs))` must always give back the original list.

## Examples

### Example 1

Input: `["lint", "code", "love"]`. `encode` could return `4#lint4#code4#love`, and `decode` turns this back into `["lint", "code", "love"]`.

### Example 2

Input: `["co#de", ""]`. `encode` returns `5#co#de0#`. The `#` inside the text and the empty string at the end cause no problem.

## Limits

- 0 ≤ strs.length ≤ 200
- 0 ≤ strs[i].length ≤ 200
- any of the 256 ASCII characters

[[try-first]]

## Understand it first

The obvious idea is to join the strings with a comma. But if one string contains a comma, the reader cannot tell a real separator from a normal letter. Every separator you choose has this problem, because every character is allowed. So the reader needs to know **where each piece ends** without looking at what is inside it.

## The limit that decides

Any character may appear, so no separator is safe on its own.

## Start simple: brute force

[[cost O(n) | O(n)]]

Choose a separator and mark it with a special character, and mark that special character itself when it appears in the text. This is called escaping. It works and many real formats use it, but the reader must inspect every character, and it is easy to get one case wrong.

```js
class Codec {
  encode(strs) {
    return strs.map(s => s.replaceAll('/', '//') + '/:').join('');
  }
  decode(text) {
    const out = [];
    let piece = '';
    for (let i = 0; i < text.length; i++) {
      if (text[i] !== '/') piece += text[i];
      else if (text[++i] === '/') piece += '/';
      else {
        out.push(piece);
        piece = '';
      }
    }
    return out;
  }
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Write the **length** in front of each string, followed by a `#`. The string `code` becomes `4#code`. The reader first reads the number up to the `#`, then takes exactly that many characters, whatever they are. A `#` inside the text does no harm, because the reader is counting and not searching. Parcels work the same way: the label on the outside says how much is inside.

## The solution, step by step

1. Encode: for each string, write its length, then `#`, then the string. Join everything.
1. Decode: start with `i = 0`.
1. Find the next `#` starting at `i`. The text between `i` and the `#` is the length.
1. Take exactly that many characters after the `#` and add them to the result.
1. Move `i` to just after the piece, and repeat until the text ends.

## The full code

```js
class Codec {
  encode(strs) {
    return strs.map(s => s.length + '#' + s).join('');
  }
  decode(text) {
    const out = [];
    let i = 0;
    while (i < text.length) {
      const hash = text.indexOf('#', i);
      const size = Number(text.slice(i, hash));
      out.push(text.slice(hash + 1, hash + 1 + size));
      i = hash + 1 + size;
    }
    return out;
  }
}
```

```py
class Codec:
    def encode(self, strs):
        return ''.join(f'{len(s)}#{s}' for s in strs)

    def decode(self, text):
        out, i = [], 0
        while i < len(text):
            mark = text.index('#', i)
            size = int(text[i:mark])
            out.append(text[mark + 1:mark + 1 + size])
            i = mark + 1 + size
        return out
```

```cpp
class Codec {
public:
    string encode(vector<string>& strs) {
        string text;
        for (auto& s : strs) text += to_string(s.size()) + "#" + s;
        return text;
    }
    vector<string> decode(string text) {
        vector<string> out;
        size_t i = 0;
        while (i < text.size()) {
            size_t mark = text.find('#', i);
            int size = stoi(text.substr(i, mark - i));
            out.push_back(text.substr(mark + 1, size));
            i = mark + 1 + size;
        }
        return out;
    }
};
```

## Walk through an example

Encode `["a#b", "", "hi"]` and decode it.
1. `a#b` has length 3, the empty string has length 0, and `hi` has length 2. The result is `3#a#b0#2#hi`.
1. Decode at 0: the length is 3. Take 3 characters: `a#b`. The `#` inside was never looked at.
1. Next: the length is 0. Take 0 characters: the empty string.
1. Next: the length is 2. Take `hi`. The text ends. The list is the same as before.

## Why it works, and what it costs

Encoding and decoding each touch every character once, so both are O(n) for n characters in total. The result string needs O(n) memory. The first `#` after position `i` always belongs to the length, because the length consists of digits only.

## What stays true at every step

Reading always stands at the beginning of a length. You read up to the **first** #, and then exactly that many characters without looking at them. So it does not matter which characters the text contains.

## Common mistakes

- Splitting the text at every `#`. This breaks as soon as a string contains one.
- Forgetting empty strings. They must come back as `""`, and the length 0 handles them.
- Assuming the length has one digit. A string with 12 characters gives `12#`, so read all digits up to the `#`.

## An input that breaks a tempting shortcut

The list `["a,b", "c"]`. If you join with a comma, you get back three texts. A rarer separator only makes the error rarer. The list with one empty text and the empty list must also stay different: "0#" and "".

## What the interviewer asks next

- **Why is the length in front better than escaping?** You jump directly to the next text and never look at the content.
- **What about a cut-off message?** Check that enough characters are left, and add a checksum if it travels over a network.

## Remember this

When any character is allowed, do not separate the pieces: say how long each one is.

## Similar problems to practise

- [Serialize and Deserialize Binary Tree](/problems/serialize-and-deserialize-binary-tree) (hard). The same care, for a tree.
- [String Compression](https://leetcode.com/problems/string-compression/) (medium). Write a count with each letter.
- [Encode and Decode TinyURL](https://leetcode.com/problems/encode-and-decode-tinyurl/) (medium). A map from a short code to the text.
- [Decode String](/problems/decode-string) (medium). Counts and brackets in the text.
