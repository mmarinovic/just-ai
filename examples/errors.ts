// Three ways to explain the same error, each for a different reader.
import { excuse, sorry, why } from 'just-ai';

async function saveNote(text: string): Promise<void> {
  const response = await fetch('https://notes.example/api/notes', { method: 'POST', body: text });
  if (!response.ok) throw new Error(`Saving failed with status ${response.status}`);
}

try {
  await saveNote('Buy figs for Ana');
} catch (error) {
  // For the person using the app: what did not work and what to do now, without technical details.
  console.log('User:', await sorry(error));

  // For you: the likely cause and what to check first.
  console.log('Developer:', await why(error));

  // For nobody: a confident, made-up reason.
  console.log('Status page:', await excuse(error));
}
