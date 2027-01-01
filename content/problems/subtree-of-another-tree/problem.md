## The problem

You are given the root nodes of two binary trees, `root` and `subRoot`.

Return `true` if the tree `root` contains a **subtree** that is identical to `subRoot`, in shape and in values. A subtree consists of a node **and everything below it**. A tree also counts as a subtree of itself.

## Examples

### Example 1

[[example 1]]

The node 4 together with its children 1 and 2 is exactly the second tree.

### Example 2

[[example 2]]

Here the node 2 has one more child, 0. The subtree at 4 contains this node too, so it is not identical.

## Limits

- 1 ≤ nodes in root ≤ 2000
- 1 ≤ nodes in subRoot ≤ 1000

[[try-first]]

## Understand it first

You already know how to check whether two trees are the same. Now you do not know **where** in the large tree to begin. So the simplest idea is to try each node of the large tree as a possible beginning.

## The limit that decides

2,000 and 1,000 nodes: even m · n is only 2 million.

## Start simple: brute force

[[cost O(m·n) | O(h)]]

At each node of the large tree, run the "same tree" check with the small one. If it succeeds anywhere, return true. With m and n nodes, this takes O(m · n) in the worst case. With at most 2,000 nodes it is fast enough, it is easy to explain, and in an interview it is a good solution to write first.

```js
function isSubtree(root, subRoot) {
  const same = (a, b) => (!a && !b) || (!!a && !!b && a.val === b.val && same(a.left, b.left) && same(a.right, b.right));
  const search = node => !!node && (same(node, subRoot) || search(node.left) || search(node.right));
  return search(root);
}
```

## The best way: the key idea

[[cost O(m + n) | O(m + n)]]

Turn both trees into a sequence: root, left, right, with the sign `#` for each empty place. With these signs, the sequence describes the tree completely. And the sequence of a subtree stands as **one connected piece** inside the sequence of the large tree. So the question becomes: does this list contain that list? The KMP method answers it in linear time, because it never goes back in the text.

## The solution, step by step

1. Write both trees as lists in the order root, left, right, with `#` for empty nodes.
1. Build the KMP table for the small list. For each position it says how many elements at the beginning are repeated there.
1. Go through the large list. If the elements match, count one more match. If not, use the table to fall back to a shorter match.
1. If the number of matches reaches the length of the small list, return true.

## The full code

```js
function isSubtree(root, subRoot) {
  const write = (node, out) => {
    if (!node) out.push('#');
    else {
      out.push(String(node.val));
      write(node.left, out);
      write(node.right, out);
    }
    return out;
  };
  const text = write(root, []), want = write(subRoot, []);
  const table = [0]; // KMP table, on whole values instead of letters
  for (let i = 1, k = 0; i < want.length; i++) {
    while (k > 0 && want[i] !== want[k]) k = table[k - 1];
    if (want[i] === want[k]) k++;
    table[i] = k;
  }
  for (let i = 0, k = 0; i < text.length; i++) {
    while (k > 0 && text[i] !== want[k]) k = table[k - 1];
    if (text[i] === want[k]) k++;
    if (k === want.length) return true;
  }
  return false;
}
```

```py
def isSubtree(root, subRoot):
    def write(node, out):
        if not node:
            out.append('#')
        else:
            out.append(str(node.val))
            write(node.left, out)
            write(node.right, out)
        return out

    text, want = write(root, []), write(subRoot, [])
    table, k = [0] * len(want), 0  # KMP table, on whole values
    for i in range(1, len(want)):
        while k and want[i] != want[k]:
            k = table[k - 1]
        if want[i] == want[k]:
            k += 1
        table[i] = k
    k = 0
    for item in text:
        while k and item != want[k]:
            k = table[k - 1]
        if item == want[k]:
            k += 1
        if k == len(want):
            return True
    return False
```

```cpp
void write(TreeNode* node, vector<string>& out) {
    if (!node) {
        out.push_back("#");
        return;
    }
    out.push_back(to_string(node->val));
    write(node->left, out);
    write(node->right, out);
}

bool isSubtree(TreeNode* root, TreeNode* subRoot) {
    vector<string> text, want;
    write(root, text);
    write(subRoot, want);
    vector<int> table(want.size(), 0); // KMP table, on whole values
    for (int i = 1, k = 0; i < (int)want.size(); i++) {
        while (k > 0 && want[i] != want[k]) k = table[k - 1];
        if (want[i] == want[k]) k++;
        table[i] = k;
    }
    int k = 0;
    for (auto& item : text) {
        while (k > 0 && item != want[k]) k = table[k - 1];
        if (item == want[k]) k++;
        if (k == (int)want.size()) return true;
    }
    return false;
}
```

## Walk through an example

Large tree: 3 with the children 4 (with 1, 2) and 5. Small tree: 4 with 1 and 2.
1. The large list is 3 4 1 # # 2 # # 5 # #.
1. The small list is 4 1 # # 2 # #.
1. From the second place on, the seven elements match. Return true.
1. In example 2, the list of the large tree has "2 0 # # #" after the 1, so the match breaks at the 0.

## Why it works, and what it costs

Writing the lists and searching takes O(m + n) time and memory. The simple solution needs only O(h) memory, so the better choice depends on the size.

## What stays true at every step

If the text contains a mark for each empty place and one before each value, the shape can be read back from it. So equal pieces of text mean equal subtrees, and searching for a tree becomes searching for a word.

## Common mistakes

- Leaving out the `#` signs. Different trees would then have the same sequence.
- Joining the values to a text without separators. Then 2 is found inside 12.
- Accepting a match that does not go down to the leaves. A subtree includes everything below the node.

## An input that breaks a tempting shortcut

`root = [12]`, `subRoot = [2]`. Without a separator, "2" is contained in "12", and the answer is yes. The right answer is **false**. Without marks for empty places, a subtree could also end too early.

## What the interviewer asks next

- **How does it get to O(m + n)?** Write both trees as texts with marks for empty places, and search one in the other.
- **Why the marks?** Without them, different trees give the same text, and 2 is found inside 12.

## Remember this

Start with "try the same-tree check at every node". Mention the sequence idea as the faster way.

## Similar problems to practise

- [Same Tree](/problems/same-tree) (easy). The building block.
- [Find Duplicate Subtrees](https://leetcode.com/problems/find-duplicate-subtrees/) (medium). Write out every subtree and count.
- [Linked List in Binary Tree](https://leetcode.com/problems/linked-list-in-binary-tree/) (medium). Match a list down a path.
- [Find the Index of the First Occurrence in a String](/problems/find-the-index-of-the-first-occurrence-in-a-string) (easy). The search that makes it linear.
