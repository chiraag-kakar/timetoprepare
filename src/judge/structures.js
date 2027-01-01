/* Lists, trees and graphs for the tests. A classic script: workers load it with importScripts. */
class ListNode {
  constructor(val = 0, next = null) {
    this.val = val;
    this.next = next;
  }
}

class TreeNode {
  constructor(val = 0, left = null, right = null) {
    this.val = val;
    this.left = left;
    this.right = right;
  }
}

/** Used for lists with a second pointer and for graphs: the second argument is `next` or the neighbours. */
class Node {
  constructor(val = 0, link = null) {
    this.val = val;
    this.next = Array.isArray(link) ? null : link;
    this.random = null;
    this.neighbors = Array.isArray(link) ? link : [];
  }
}

/** A wrong answer can contain a circle, so reading stops here. */
const READ_LIMIT = 1e5;

const build = {
  list(values) {
    const head = new ListNode();
    let last = head;
    for (const value of values) last = last.next = new ListNode(value);
    return head.next;
  },

  /** From level order, with null for a missing child. */
  tree(values) {
    if (!values.length) return null;
    const root = new TreeNode(values[0]);
    const queue = [root];
    for (let i = 1, parent = 0; i < values.length; i += 2, parent++) {
      const node = queue[parent];
      if (values[i] != null) queue.push((node.left = new TreeNode(values[i])));
      if (values[i + 1] != null) queue.push((node.right = new TreeNode(values[i + 1])));
    }
    return root;
  },

  nodeWith: (root, value) =>
    !root ? null : root.val === value ? root : build.nodeWith(root.left, value) || build.nodeWith(root.right, value),
};

const readBack = {
  list(node) {
    const values = [];
    for (; node && values.length < READ_LIMIT; node = node.next) values.push(node.val);
    return values;
  },

  tree(root) {
    const values = [];
    const queue = [root];
    for (let i = 0; i < queue.length && values.length < READ_LIMIT; i++) {
      const node = queue[i];
      values.push(node ? node.val : null);
      if (node) queue.push(node.left, node.right);
    }
    while (values.length && values.at(-1) === null) values.pop();
    return values;
  },
};
