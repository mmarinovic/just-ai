// Text an app needs all the time, written for the exact situation.
import { areYouSure, emojiFor, loadingMessage, nameThis, tldr } from 'just-ai';

const note = 'Lisbon in May with Ana. Book the flights before Friday. Find a flat near the river, not the centre.';

// A title instead of "Untitled". These do not depend on each other, so ask at the same time.
const [title, emoji, summary] = await Promise.all([nameThis(note), emojiFor(note), tldr(note)]);
console.log(`${emoji} ${title}\n${summary}`);

// Something to read while the real work happens.
console.log(await loadingMessage('uploading holiday photos'));

// The text of a confirm dialog.
console.log(await areYouSure(`delete the note "${title}"`));
