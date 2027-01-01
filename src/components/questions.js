/** Finds the interview questions at the end of a lesson. Lessons, module tests and the quality gate use it. */
const QUESTIONS = '\n## Interview questions\n';
const QUESTION = /^\*\*([^*\n]+)\*\*\s*([\s\S]+)$/;

/** Splits a lesson into the text before, the questions as { question, answer, text }, and the text after. */
export function splitQuestions(source) {
  const start = source.indexOf(QUESTIONS);
  if (start < 0) return { before: source, questions: [], after: '' };
  const rest = source.slice(start + QUESTIONS.length);
  const end = rest.search(/^## /m);
  const questions = (end < 0 ? rest : rest.slice(0, end))
    .split(/\n(?=\*\*[^*\n]+\*\*)/)
    .map(text => text.trim())
    .filter(Boolean)
    .map(text => ({ text, question: text.match(QUESTION)?.[1], answer: text.match(QUESTION)?.[2] }));
  return { before: source.slice(0, start), questions, after: end < 0 ? '' : rest.slice(end) };
}
