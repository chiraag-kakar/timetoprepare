/**
 * The quality gate: `npm run check`. GitHub Actions runs it before every release.
 * It checks what can be counted. Whether a text is good still needs a person.
 */
import { createReport } from './lib/report.mjs';
import { loadSite } from './lib/site.mjs';
import { checkCurriculum } from './checks/curriculum.mjs';
import { checkLessons } from './checks/lessons.mjs';
import { checkPractice } from './checks/practice.mjs';
import { checkProblems } from './checks/problems.mjs';
import { checkShell } from './checks/shell.mjs';

const report = createReport();
const site = await loadSite();

for (const check of [checkShell, checkLessons, checkCurriculum, checkPractice, checkProblems]) await check(site, report);
report.finish();
