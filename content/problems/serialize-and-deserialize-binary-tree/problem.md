## The problem

**Serializing** means turning a data structure into a text, so that it can be stored in a file or sent over a network. **Deserializing** means rebuilding the original structure from this text.

Design both for a binary tree:

- `serialize(root)` turns the tree into a string.
- `deserialize(data)` turns this string back into a tree with the same shape and the same values.

You may choose the format of the string yourself. Values may be repeated and may be negative, and the tree may be empty.

## Examples

### Example 1

The tree 1 with the children 2 and 3, where 3 has the children 4 and 5, could be written as `1,2,#,#,3,4,#,#,5,#,#`. The sign `#` stands for "no node here".

### Example 2

An empty tree could be written as `#`.

## Limits

- 0 ≤ number of nodes ≤ 10,000
- -1000 ≤ Node.val ≤ 1000

[[try-first]]

## Understand it first

If you write only the values, for example `1,2`, nobody knows whether 2 is the left or the right child. The text must also contain the **gaps**. As soon as every missing child has its own sign, one simple order is enough to describe the tree without any doubt.

## The limit that decides

You choose the format, so choose the one that is easiest to read back.

## Start simple: brute force

[[cost O(n²) | O(n)]]

Write the preorder and the inorder list, and rebuild the tree from both, as in the problem "Construct Binary Tree". It only works when all values are different, which is not guaranteed here.

```js
class Codec {
  serialize(root) {
    const pre = [], ino = [];
    const walk = node => {
      if (!node) return;
      pre.push(node.val);
      walk(node.left);
      ino.push(node.val);
      walk(node.right);
    };
    walk(root);
    return JSON.stringify([pre, ino]);
  }
  deserialize(data) {
    const build = (pre, ino) => {
      if (!pre.length) return null;
      const at = ino.indexOf(pre[0]);
      return new TreeNode(pre[0], build(pre.slice(1, at + 1), ino.slice(0, at)),
        build(pre.slice(at + 1), ino.slice(at + 1)));
    };
    return build(...JSON.parse(data));
  }
}
```

## A better way

[[cost O(n) | O(n)]]

Write the tree level by level, with a sign for missing children. When you read it back, use a queue: each node in turn takes the next two entries as its children. It takes O(n) time and memory.

```js
class Codec {
  serialize(root) {
    const out = [], queue = [root];
    for (const node of queue) { // the loop also visits items added on the way
      out.push(node ? node.val : '#');
      if (node) queue.push(node.left, node.right);
    }
    return out.join(',');
  }
  deserialize(data) {
    const items = data.split(',').map(x => (x === '#' ? null : new TreeNode(Number(x))));
    let next = 1;
    for (const node of items) {
      if (!node) continue;
      node.left = items[next++];
      node.right = items[next++];
    }
    return items[0];
  }
}
```

## The best way: the key idea

[[cost O(n) | O(n)]]

Use preorder: node, left, right, with `#` for each missing node. When you read it, use the **same order** again. Take the next entry. If it is `#`, there is no node. Otherwise create a node, then let the recursion build the left subtree, then the right one. The recursion stops by itself at each `#`, so you never have to search for the end of a subtree.

## The solution, step by step

1. serialize: write `#` for an empty node. Otherwise write the value, then the left subtree, then the right subtree. Separate the entries with commas.
1. deserialize: split the text at the commas, and set next = 0.
1. build: read the entry at next and raise next.
1. If it is `#`, return null.
1. Otherwise create a node, set its left child = build(), then its right child = build(), and return it.

## The full code

```js
class Codec {
  serialize(root) {
    const out = [];
    const walk = node => {
      if (!node) {
        out.push('#');
        return;
      }
      out.push(node.val);
      walk(node.left);
      walk(node.right);
    };
    walk(root);
    return out.join(',');
  }
  deserialize(data) {
    const items = data.split(',');
    let next = 0;
    const build = () => {
      const item = items[next++];
      if (item === '#') return null;
      const node = new TreeNode(Number(item));
      node.left = build();
      node.right = build();
      return node;
    };
    return build();
  }
}
```

```py
class Codec:
    def serialize(self, root):
        out = []

        def walk(node):
            if not node:
                out.append('#')
                return
            out.append(str(node.val))
            walk(node.left)
            walk(node.right)

        walk(root)
        return ','.join(out)

    def deserialize(self, data):
        items = iter(data.split(','))

        def build():
            item = next(items)
            if item == '#':
                return None
            node = TreeNode(int(item))
            node.left = build()
            node.right = build()
            return node

        return build()
```

```cpp
class Codec {
    void write(TreeNode* node, ostringstream& out) {
        if (!node) {
            out << "# ";
            return;
        }
        out << node->val << ' ';
        write(node->left, out);
        write(node->right, out);
    }
    TreeNode* read(istringstream& in) {
        string item;
        in >> item;
        if (item == "#") return nullptr;
        TreeNode* node = new TreeNode(stoi(item));
        node->left = read(in);
        node->right = read(in);
        return node;
    }
public:
    string serialize(TreeNode* root) {
        ostringstream out;
        write(root, out);
        return out.str();
    }
    TreeNode* deserialize(string data) {
        istringstream in(data);
        return read(in);
    }
};
```

## Walk through an example

Read back `1,2,#,#,3,#,#`.
1. Read 1: create the node 1. Now build its left side.
1. Read 2: create the node 2. Its left side is `#`, its right side is `#`. Done with 2.
1. Back at 1: build the right side. Read 3. Both its sides are `#`.
1. The entries are used up, and the tree is 1 with the children 2 and 3.

## Why it works, and what it costs

Both functions visit each node and each gap once. A tree with n nodes has n + 1 gaps, so the time and memory are O(n).

## What stays true at every step

When reading back, the call for a node uses up exactly the items that writing this subtree had produced, no more and no fewer. This is why the left side can be read without knowing its length: afterwards, the position is exactly at the beginning of the right side.

## Common mistakes

- Leaving out the commas. 1 and 2 would look like 12.
- Starting the counter again at each call. It must be shared by all the calls.
- Reading in a different order from the one you wrote.

## An input that breaks a tempting shortcut

The trees `[1,2]` (2 on the left) and `[1,null,2]` (2 on the right) both give "1,2" in preorder without marks for empty places. They cannot be told apart. With marks you get `1,2,#,#,#` and `1,#,2,#,#`. Also use a separator: without it, 1 and 12 cannot be told from 11 and 2.

## What the interviewer asks next

- **A search tree?** Preorder alone is enough, without marks for empty places.
- **Smaller?** Write numbers in binary form and one bit for “empty”.

## Remember this

Write the gaps too. Then reading is the same recursion as writing.

## Similar problems to practise

- [Serialize and Deserialize BST](https://leetcode.com/problems/serialize-and-deserialize-bst/) (medium). Ordering makes the null markers unnecessary.
- [Find Duplicate Subtrees](https://leetcode.com/problems/find-duplicate-subtrees/) (medium). Serialise every subtree and count repeats.
- [Subtree of Another Tree](/problems/subtree-of-another-tree) (easy). Compare serialised text, or recurse directly.
- [Encode and Decode Strings](/problems/encode-and-decode-strings) (medium). Same lesson about separators: write the length first.
- [Serialize and Deserialize N-ary Tree](https://leetcode.com/problems/serialize-and-deserialize-n-ary-tree/) (hard). Write the number of children too.
