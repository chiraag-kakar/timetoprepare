"""Runs a Python solution inside Brython, a Python for the browser. `_host` is the worker."""
from typing import *
from collections import *
import collections, heapq, bisect, math, functools, itertools, random, string, re, operator
from heapq import *
from bisect import *
from functools import *
from itertools import *
from math import inf, gcd, sqrt, ceil, floor, log, log2
from browser import self as _host

READ_LIMIT = 100000
MANY_READS = 2000


class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right


class Node:
    def __init__(self, val=0, next=None, random=None, neighbors=None):
        self.val, self.next, self.random, self.neighbors = val, next, random, neighbors or []


def mkL(values):
    head = last = ListNode()
    for value in values:
        last.next = ListNode(value)
        last = last.next
    return head.next


def mkT(values):
    """From level order, with None for a missing child."""
    if not values:
        return None
    root = TreeNode(values[0])
    queue = [root]
    i = 1
    for node in queue:
        if i < len(values) and values[i] is not None:
            node.left = TreeNode(values[i])
            queue.append(node.left)
        if i + 1 < len(values) and values[i + 1] is not None:
            node.right = TreeNode(values[i + 1])
            queue.append(node.right)
        i += 2
    return root


def find(root, value):
    if not root or root.val == value:
        return root
    return find(root.left, value) or find(root.right, value)


def dl(node):
    values = []
    while node and len(values) < READ_LIMIT:
        values.append(node.val)
        node = node.next
    return values


def dt(root):
    values = []
    queue = [root]
    for node in queue:
        if len(values) >= READ_LIMIT:
            break
        values.append(node.val if node else None)
        if node:
            queue += [node.left, node.right]
    while values and values[-1] is None:
        values.pop()
    return values


def _to_json(value):
    if value is None:
        return 'null'
    if value is True:
        return 'true'
    if value is False:
        return 'false'
    if isinstance(value, (int, float)):
        return 'null' if value != value or value in (inf, -inf) else repr(value)
    if isinstance(value, str):
        return _host.JSON.stringify(value)
    if hasattr(value, '__iter__'):
        return '[' + ','.join(_to_json(item) for item in value) + ']'
    return _host.JSON.stringify('<' + type(value).__name__ + '>')


class _CountedList(list):
    """Counts how many items the code reads."""
    reads = 0

    def __getitem__(self, key):
        _CountedList.reads += len(range(*key.indices(len(self)))) if isinstance(key, slice) else 1
        return list.__getitem__(self, key)

    def __iter__(self):
        _CountedList.reads += len(self)
        return list.__iter__(self)

    def __contains__(self, value):
        _CountedList.reads += len(self)
        return list.__contains__(self, value)

    def index(self, *args):
        _CountedList.reads += len(self)
        return list.index(self, *args)

    def __add__(self, other):
        _CountedList.reads += len(self)
        return list(list.__iter__(self)) + list(other)


def _argument(value, kind, first):
    if kind == 'ListNode*':
        return mkL(value)
    if kind == 'TreeNode*':
        return find(first, value) if isinstance(value, int) else mkT(value)
    if kind == 'vector<ListNode*>':
        return [mkL(item) for item in value]
    return value


def _result(value, kind, mode):
    if mode == 'node-value':
        return value.val if value else None
    if kind == 'ListNode*':
        return dl(value)
    if kind == 'TreeNode*':
        return dt(value)
    return value


def _find_solution(names, name, is_class):
    if name in names and (is_class or 'Solution' not in names):
        return names[name]
    if 'Solution' in names and not is_class:
        return lambda *args: getattr(names['Solution'](), name)(*args)
    raise NameError('There is no ' + ('class' if is_class else 'function') + ' called ' + name)


def _play(solution, test, spec, is_counted):
    if spec['mode'] == 'class':
        methods, args = test
        target = solution(*args[0])
        return [None] + [getattr(target, method)(*values) for method, values in zip(methods[1:], args[1:])]
    types = spec['types']
    args = []
    for value, kind in zip(test, types):
        args.append(_argument(value, kind, args[0] if args else None))
    for i in range(spec['counted_reads'] if is_counted else 0):
        args[i] = _CountedList(args[i])
    result = solution(*args)
    if spec['mode'] == 'in-place':
        return _result(args[0], types[0], '')
    return _result(result, spec['returns'], spec['mode'])


def _run(names, spec, tests):
    solution = _find_solution(names, spec['function'], spec['mode'] == 'class')
    if spec['script']:
        answers = []
        exec(spec['script'], dict(names, R=answers, F=solution))
        for i, value in enumerate(answers):
            _host.report(i, _to_json(value), 0)
        return
    for i, test in enumerate(tests):
        _host.begin(i)
        start = _host.performance.now()
        value = _play(solution, test, spec, i == 0)
        if _CountedList.reads > MANY_READS and i == 0:
            _host.reportReads(_CountedList.reads)
        _host.report(i, _to_json(value), _host.performance.now() - start)


_names = dict(globals())
_names['__name__'] = 'solution'
_host.reportReady()
exec(compile(_host.code, 'solution.py', 'exec'), _names)
_host.hasStarted = True
_run(_names, _host.getSpec(), _host.getTests())
