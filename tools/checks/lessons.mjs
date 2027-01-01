/** Every lesson: long enough, with questions, sources, and something to calculate or look at. */
import { loadLesson } from '../../src/content.js';
import { splitQuestions } from '../../src/components/questions.js';

const MIN_WORDS = 250;
const MIN_WORDS_CORE = 600;
const wordsIn = text => text.split(/\s+/).length;
const isConcrete = text => /```|^\||^\[\[/m.test(text) || (text.match(/\d[\d,.]*/g) ?? []).length >= 4;

export async function checkLessons({ catalog }, { need, count }) {
  for (const lesson of catalog.lessons) {
    const where = `lesson ${lesson.slug}`;
    const { data, body } = await loadLesson(lesson.slug);
    const isCoreDesign = lesson.importance === 1 && lesson.title.startsWith('Design ');

    need(
      wordsIn(body) >= (lesson.importance === 1 ? MIN_WORDS_CORE : MIN_WORDS),
      where,
      `is too short for its importance (${wordsIn(body)} words)`,
    );
    need(splitQuestions(body).questions.filter(entry => entry.question).length >= 3, where, 'has fewer than 3 interview questions');
    need(data.sources?.length && data.sources.every(([title, url]) => title && url.startsWith('https://')), where, 'has no source');
    need(lesson.question && lesson.keywords, where, 'has no question at the top or no keywords');
    need(isConcrete(body), where, 'has no calculation, table or code');
    need((body.match(/^```/gm) ?? []).length % 2 === 0, where, 'has a code block that is not closed');
    if (isCoreDesign) {
      need(body.includes('```diagram'), where, 'has no diagram');
      need(body.includes('## What is expected at each level'), where, 'does not say what each level expects');
      need(body.includes('## Common wrong answers'), where, 'has no common wrong answers');
    }
  }
  count(catalog.lessons.length, 'lessons');
}
