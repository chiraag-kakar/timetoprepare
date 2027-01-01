## The problem

You are given an array of strings `strs`. Put all words that are anagrams of each other into the same group, and return the list of groups.

Two words are anagrams if they use exactly the same letters, each the same number of times, in any order. A word with no partner forms a group of its own.

The groups may be returned in any order, and so may the words inside each group.

## Examples

### Example 1

[[example 1]]

`eat`, `tea` and `ate` use the letters a, e, t. `tan` and `nat` use a, n, t. `bat` has no partner and stands alone.

### Example 2

[[example 2]]

The empty string has no letters. It is the only word, so there is one group with one empty string.

## Limits

- 1 ≤ strs.length ≤ 10,000
- 0 ≤ strs[i].length ≤ 100
- lowercase English letters only

[[try-first]]

## Understand it first

Comparing words with each other is the slow way of thinking. A better picture is sorting letters into pigeonholes: if you can compute a **label** for each word so that anagrams get the same label and other words get a different one, you simply drop each word into the hole with its label. The real question is what that label should be.

## The limit that decides

The words are short (100 letters), so sorting each word would also be fast enough.

## Start simple: brute force

[[cost O(n²·k) | O(n·k)]]

Keep a list of groups. For each new word, compare it with the first word of each group. If they are anagrams, add it there. If no group fits, start a new one. With n words there may be n groups to try for each word, so this is about n² comparisons, each costing up to k steps for words of length k.

```js
function groupAnagrams(strs) {
  const isAnagram = (a, b) => {
    if (a.length !== b.length) return false;
    const letters = [...b];
    for (const ch of a) {
      const at = letters.indexOf(ch);
      if (at < 0) return false;
      letters.splice(at, 1);
    }
    return true;
  };
  const groups = [];
  for (const word of strs) {
    const home = groups.find(g => isAnagram(g[0], word));
    if (home) home.push(word);
    else groups.push([word]);
  }
  return groups;
}
```

```py
def groupAnagrams(strs):
    def is_anagram(a, b):
        letters = list(b)
        for ch in a:
            if ch not in letters:
                return False
            letters.remove(ch)
        return not letters

    groups = []
    for word in strs:
        for group in groups:
            if is_anagram(group[0], word):
                group.append(word)
                break
        else:
            groups.append([word])
    return groups
```

```cpp
vector<vector<string>> groupAnagrams(vector<string>& strs) {
    vector<vector<string>> groups;
    for (string& word : strs) {
        bool placed = false;
        for (auto& group : groups)
            if (is_permutation(word.begin(), word.end(), group[0].begin(), group[0].end())) {
                group.push_back(word);
                placed = true;
                break;
            }
        if (!placed) groups.push_back({word});
    }
    return groups;
}
```

## A better way

[[cost O(n·k log k) | O(n·k)]]

Sort the letters of each word and use the result as the label. `eat`, `tea` and `ate` all become `aet`. Put the words into a map from label to list. This is a good answer and very short to write. Sorting a word of k letters costs O(k log k).

```js
function groupAnagrams(strs) {
  const groups = new Map();
  for (const word of strs) {
    const key = [...word].sort().join('');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}
```

```py
def groupAnagrams(strs):
    groups = {}
    for word in strs:
        key = "".join(sorted(word))
        groups.setdefault(key, []).append(word)
    return list(groups.values())
```

```cpp
vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> groups;
    for (string& word : strs) {
        string key = word;
        sort(key.begin(), key.end());
        groups[key].push_back(word);
    }
    vector<vector<string>> result;
    for (auto& [key, words] : groups) result.push_back(words);
    return result;
}
```

## The best way: the key idea

[[cost O(n·k) | O(n·k)]]

Anagrams have the same **letter counts**. So count how often each of the 26 letters appears and use that list of 26 numbers as the label. Counting reads each letter once and needs no sorting. Most languages cannot use a list as a map key, so turn it into text, for example `1,0,0,0,1,...`, or into a tuple in Python.

## The solution, step by step

1. Create an empty map from label to list of words.
1. For each word, make an array of 26 zeros, and add one for each letter.
1. Join the 26 numbers with commas to form the label.
1. If the label is new, start an empty list for it. Add the word to the list.
1. At the end, return all lists in the map.

## The full code

```js
function groupAnagrams(strs) {
  const groups = new Map();
  for (const word of strs) {
    const count = new Array(26).fill(0);
    for (const ch of word) count[ch.charCodeAt(0) - 97]++;
    const key = count.join(',');
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(word);
  }
  return [...groups.values()];
}
```

```py
from collections import defaultdict

def groupAnagrams(strs):
    groups = defaultdict(list)
    for word in strs:
        count = [0] * 26
        for ch in word:
            count[ord(ch) - ord('a')] += 1
        groups[tuple(count)].append(word)
    return list(groups.values())
```

```cpp
vector<vector<string>> groupAnagrams(vector<string>& strs) {
    unordered_map<string, vector<string>> groups;
    for (auto& word : strs) {
        int count[26] = {};
        for (char ch : word) count[ch - 'a']++;
        string key;
        for (int c : count) key += to_string(c) + ',';
        groups[key].push_back(word);
    }
    vector<vector<string>> out;
    for (auto& [key, group] : groups) out.push_back(group);
    return out;
}
```

## Walk through an example

Take `["eat", "tea", "tan"]`. Only the non-zero counts are shown.
1. `eat`: a 1, e 1, t 1. New label, so start a group: [eat].
1. `tea`: a 1, e 1, t 1. The same label, so the group becomes [eat, tea].
1. `tan`: a 1, n 1, t 1. A new label, so start a second group: [tan].
1. Return [[eat, tea], [tan]].

## Why it works, and what it costs

Every letter of every word is read once, so the time is O(n · k) for n words of length up to k. The label always has 26 numbers, a constant. The memory is O(n · k), because all words are stored in the map.

## What stays true at every step

Two words get the same key exactly if every letter appears equally often in both. This is just the definition of an anagram, so nothing is grouped wrongly and nothing is missed.

## Common mistakes

- Joining the counts without a separator. Counts 1 and 11 would look the same as 11 and 1. Always put a comma between them.
- Using an array directly as a key in a JavaScript Map. Two arrays with equal content count as different keys, so convert to text.

## An input that breaks a tempting shortcut

The words with 1 b and 11 c, or with 11 b and 1 c. If you write the counts next to each other **without** a separator, "0" + "1" + "11" and "0" + "11" + "1" both give "0111". They land in one group although they are different. Put a character such as # between the counts.

## What the interviewer asks next

- **Which key is faster?** Counts of 26 letters cost O(k), sorting costs O(k log k). For short words the difference is small.
- **A billion words?** Send each word to a machine by the hash of its key. Every group is then complete on one machine.

## Remember this

To group things, compute a label that is equal exactly when two things belong together.

## Similar problems to practise

- [Valid Anagram](/problems/valid-anagram) (easy). Only two words: compare one count table.
- [Find All Anagrams in a String](/problems/find-all-anagrams-in-a-string) (medium). The same counts, kept in a sliding window.
- [Group Shifted Strings](https://leetcode.com/problems/group-shifted-strings/) (medium). New key: the gaps between neighbouring letters.
- [Isomorphic Strings](https://leetcode.com/problems/isomorphic-strings/) (easy). The key is the pattern of first appearances.
- [Find Duplicate File in System](https://leetcode.com/problems/find-duplicate-file-in-system/) (medium). The key is the file content.
