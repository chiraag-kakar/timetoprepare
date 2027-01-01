/** Collects mistakes and numbers, and ends the program with the right exit code. */
export function createReport() {
  const mistakes = [];
  const counts = [];
  return {
    need: (isRight, where, what) => isRight || mistakes.push(`${where}: ${what}`),
    count: (number, name) => counts.push(`${number} ${name}`),
    finish() {
      console.log(counts.join(', '));
      if (mistakes.length) console.error(`\n${mistakes.length} found. Nothing is published.\n- ${mistakes.join('\n- ')}`);
      else console.log('Everything is in order.');
      process.exit(mistakes.length ? 1 : 0);
    },
  };
}
