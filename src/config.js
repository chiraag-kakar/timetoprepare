/** Everything about the site that is a choice and not logic. Page texts live in /content. */

export const SITE_NAME = 'Time to prepare';
export const REPOSITORY = 'https://github.com/timetoprepare/timetoprepare.github.io';

export const LANGUAGES = {
  js: { name: 'JavaScript', short: 'JS', indent: '  ' },
  py: { name: 'Python', short: 'Python', indent: '    ' },
  cpp: { name: 'C++', short: 'C++', indent: '    ' },
};

/** A mark on a page. The number is what is stored in the browser. */
export const STATUS = { notStarted: 0, inProgress: 1, needsRevision: 2, covered: 3 };
export const STATUS_NAMES = ['Not started', 'In progress', 'Needs revision', 'Covered'];

export const IMPORTANCE = { 1: 'Core', 2: 'Useful', 3: 'Deep dive' };
export const DIFFICULTY = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };
export const LEVELS = { mid: 'Mid', senior: 'Senior', architect: 'Architect' };
export const PROBLEM_LISTS = { 'blind-75': 'Blind 75', 'grind-75': 'Grind 75', 'neetcode-150': 'NeetCode 150' };

/** The two halves that can be planned on their own, with the units that are included at first. */
export const PLANS = {
  dsa: { title: 'DSA', units: [0, 1, 2, 3], amount: 3 },
  engineering: { title: 'System design, AI, FDE and behavioural', units: [0, 1], amount: 2 },
};
export const WEEK_HOURS = { initial: 5, min: 1, max: 40 };

/** Covered pages come back for review after this many days. */
export const REVIEW_DAYS = [3, 10, 30, 90];

/** Goal paths count this much of the reading time, which leaves room for a second round. */
export const SECOND_ROUND = 1.6;
export const CLOCKS = {
  india: { label: 'Indian time', description: 'Indian time', timeZone: 'Asia/Kolkata', tag: 'IST' },
  device: { label: 'This device', description: 'the time of this device' },
};
export const RECENT_LIMIT = 12;
