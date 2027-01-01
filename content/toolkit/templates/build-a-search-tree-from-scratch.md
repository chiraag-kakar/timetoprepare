---
title: "Build a search tree from scratch"
---

Removing is the tricky part. With two children, copy the next larger value up, then remove that one below.

```js
class BST {
  constructor() {
    this.root = null;
  }
  insert(value) {
    const add = node => {
      if (!node) return { value, left: null, right: null };
      if (value < node.value) node.left = add(node.left);
      else if (value > node.value) node.right = add(node.right);
      return node;
    };
    this.root = add(this.root);
  }
  has(value) {
    let node = this.root;
    while (node && node.value !== value) node = value < node.value ? node.left : node.right;
    return !!node;
  }
  remove(value) {
    const cut = (node, target) => {
      if (!node) return null;
      if (target < node.value) node.left = cut(node.left, target);
      else if (target > node.value) node.right = cut(node.right, target);
      else {
        if (!node.left) return node.right;
        if (!node.right) return node.left;
        let next = node.right; // the next larger value
        while (next.left) next = next.left;
        node.value = next.value;
        node.right = cut(node.right, next.value);
      }
      return node;
    };
    this.root = cut(this.root, value);
  }
  sorted() {
    const walk = node => (node ? [...walk(node.left), node.value, ...walk(node.right)] : []);
    return walk(this.root);
  }
}
```

```py
class Branch:
    def __init__(self, value):
        self.value, self.left, self.right = value, None, None

class BST:
    def __init__(self):
        self.root = None

    def insert(self, value):
        def add(node):
            if not node:
                return Branch(value)
            if value < node.value:
                node.left = add(node.left)
            elif value > node.value:
                node.right = add(node.right)
            return node

        self.root = add(self.root)

    def has(self, value):
        node = self.root
        while node and node.value != value:
            node = node.left if value < node.value else node.right
        return node is not None

    def remove(self, value):
        def cut(node, target):
            if not node:
                return None
            if target < node.value:
                node.left = cut(node.left, target)
            elif target > node.value:
                node.right = cut(node.right, target)
            elif not node.left:
                return node.right
            elif not node.right:
                return node.left
            else:
                nxt = node.right  # the next larger value
                while nxt.left:
                    nxt = nxt.left
                node.value = nxt.value
                node.right = cut(node.right, nxt.value)
            return node

        self.root = cut(self.root, value)

    def sorted(self):
        def walk(node):
            return walk(node.left) + [node.value] + walk(node.right) if node else []

        return walk(self.root)
```

```cpp
class BST {
    struct Branch { int value; Branch *left = nullptr, *right = nullptr; };
    Branch* root = nullptr;
    Branch* add(Branch* node, int value) {
        if (!node) return new Branch{value};
        if (value < node->value) node->left = add(node->left, value);
        else if (value > node->value) node->right = add(node->right, value);
        return node;
    }
    Branch* cut(Branch* node, int value) {
        if (!node) return nullptr;
        if (value < node->value) node->left = cut(node->left, value);
        else if (value > node->value) node->right = cut(node->right, value);
        else {
            if (!node->left) return node->right;
            if (!node->right) return node->left;
            Branch* next = node->right; // the next larger value
            while (next->left) next = next->left;
            node->value = next->value;
            node->right = cut(node->right, next->value);
        }
        return node;
    }
    void walk(Branch* node, vector<int>& out) {
        if (!node) return;
        walk(node->left, out);
        out.push_back(node->value);
        walk(node->right, out);
    }
public:
    void insert(int value) { root = add(root, value); }
    void remove(int value) { root = cut(root, value); }
    bool has(int value) {
        Branch* node = root;
        while (node && node->value != value) node = value < node->value ? node->left : node->right;
        return node != nullptr;
    }
    vector<int> sorted() {
        vector<int> out;
        walk(root, out);
        return out;
    }
};
```
