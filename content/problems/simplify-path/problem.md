## The problem

You get an absolute path, as on Linux. `.` means this folder, `..` means one folder up, and several slashes count as one. Everything else is a name, even `...`.

Return the shortest form: it begins with one slash, has one slash between names, and none at the end. Above the top folder there is only the top folder.

## Examples

### Example 1

[[example 1]]

The slash at the end goes.

### Example 2

[[example 2]]

`user` is left again with `..`.

## Limits

- 1 ≤ path.length ≤ 3,000
- It begins with a slash

[[try-first]]

## Understand it first

Walk through the path as you would click through folders. “Back” always leaves the folder that you entered last.

## The limit that decides

The path is absolute. For a relative path, `..` at the beginning would have to stay.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Search the text for a name followed by `/..`, cut both out, and begin again.

```py
def simplifyPath(path):
    import posixpath
    return "/" + posixpath.normpath(path).lstrip("/")
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Split the text at the slashes. Keep the names of the folders in which you are on a stack.

## The solution, step by step

1. Split at `/`.
1. Skip empty parts and `.`.
1. `..`: remove the last folder, if there is one.
1. Any other part: add it.
1. Join with slashes and put one in front.

## The full code

```js
function simplifyPath(path) {
  const folders = [];
  for (const part of path.split('/')) {
    if (part === '..') folders.pop();
    else if (part && part !== '.') folders.push(part);
  }
  return '/' + folders.join('/');
}
```

```py
def simplifyPath(path):
    folders = []
    for part in path.split("/"):
        if part == "..":
            if folders:
                folders.pop()
        elif part and part != ".":
            folders.append(part)
    return "/" + "/".join(folders)
```

```cpp
string simplifyPath(string path) {
    vector<string> folders;
    stringstream in(path);
    for (string part; getline(in, part, '/'); ) {
        if (part == "..") { if (!folders.empty()) folders.pop_back(); }
        else if (!part.empty() && part != ".") folders.push_back(part);
    }
    string out;
    for (auto& f : folders) out += "/" + f;
    return out.empty() ? "/" : out;
}
```

## Walk through an example

Take `/.../a/../b/c/../d/./`.
1. `...` is a name: add. `a`: add. `..`: remove a.
1. `b`, `c`: add. `..`: remove c. `d`: add. `.`: skip.
1. The result is `/.../b/d`.

## Why it works, and what it costs

Each part is added and removed at most once: O(n).

## What stays true at every step

The stack is the shortest path to the folder in which you are now.

## Common mistakes

- Treating `...` as “up”.
- An error when `..` comes at the top folder.
- Returning an empty text. It must be `/`.

## An input that breaks a tempting shortcut

`"/../"`. If you take from an empty stack, the program fails or returns an empty text. The right answer is **/**.

## What the interviewer asks next

- **Why is this a security question?** A server that joins a user text to a folder can be led out of it with `../../etc/passwd`. Simplify first, then check that the result is still inside your folder.
- **And links between folders?** Then text alone is not enough. Ask the file system for the real path.

## Remember this

Enter a folder: push. Go up: pop.

## Similar problems to practise

- [Valid Parentheses](/problems/valid-parentheses) (easy). The simplest use of a stack.
- [Design File System](https://leetcode.com/problems/design-file-system/) (medium). Paths as keys.
