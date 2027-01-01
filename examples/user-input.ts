// Judging what people type, in ways a regular expression cannot.
import { calmDown, isSarcastic, looksLike, vibeCheck } from 'just-ai';

// Describe what belongs in a field. This is a hint for honest mistakes, not a security check.
if (!(await looksLike('asdf asdf', 'a real full name'))) {
  console.log('Please enter your full name.');
}

// Offer a calmer version before the comment is sent.
const comment = 'Oh wonderful, the plan changed AGAIN. Can someone please just decide?!';
const { mood, score } = await vibeCheck(comment); // The score runs from 0, terrible, to 100, immaculate.
if (score < 40 || (await isSarcastic(comment))) {
  console.log(`This sounds ${mood}. How about: ${await calmDown(comment)}`);
}
