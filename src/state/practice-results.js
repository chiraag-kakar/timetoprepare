/** Results of module tests, mock interviews and SQL problems. */
import { stored } from '../lib/storage.js';
import { today } from '../lib/dates.js';

/** { moduleId: { best, takenOn, round } } */
const moduleTests = stored('module-tests', {});
export const testResult = moduleId => moduleTests.value[moduleId];
export const saveTestResult = (moduleId, points, round) =>
  moduleTests.update({ [moduleId]: { best: Math.max(points, testResult(moduleId)?.best ?? 0), takenOn: today(), round } });

/** { interviewId: { 0: 3, 1: 4 } } */
const mockGrades = stored('mock-grades', {});
export const gradesOf = interviewId => mockGrades.value[interviewId] ?? {};
export const saveGrade = (interviewId, line, points) => mockGrades.update({ [interviewId]: { ...gradesOf(interviewId), [line]: points } });

/** { sqlProblemId: day } */
const solvedSql = stored('solved-sql', {});
export const isSqlSolved = id => id in solvedSql.value;
export const markSqlSolved = id => solvedSql.update({ [id]: today() });
