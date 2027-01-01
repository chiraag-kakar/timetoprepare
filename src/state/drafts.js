/** Code that the reader wrote, by file name: { 'two-sum.py': '…', 'never-ordered.sql': '…' } */
import { stored } from '../lib/storage.js';

const drafts = stored('drafts', {});

export const draftOf = name => drafts.value[name];
export const removeDraft = name => drafts.remove(name);
export const draftCount = () => Object.keys(drafts.value).length;

/** A draft that equals the starting code is not worth keeping. */
export const saveDraft = (name, code, start = '') => (code === start ? removeDraft(name) : drafts.update({ [name]: code }));

export const snapshotDrafts = () => drafts.value;
export const replaceDrafts = value => (drafts.value = value);
