// Turning what people write into something code can use.
import { answer, classify, extract, parseDate, redact, sameThing, searchFor, translate } from 'just-ai';

const email = `hi, marta from Blue Fox Bakery here. we need 40 croissants and 12 baguettes
next saturday at 7 in the morning. last order came 2 hours late btw!! call me on 091 555 0142`;

// The shape decides the type: items is { name: string | null; quantity: number | null }[].
const order = await extract(email, {
  company: 'string',
  phone: 'string',
  delivery: 'string, when it should arrive, as written',
  items: [{ name: 'string', quantity: 'number' }],
});
console.log(order);

// A real Date, or undefined if there is none. It counts from today, in the time zone of this machine.
if (order.delivery) console.log(await parseDate(order.delivery));

// The result has the type 'order' | 'complaint' | 'question', so a switch over it is checked.
console.log(await classify('my bread was stale again', ['order', 'complaint', 'question']));

// Search by meaning. None of these words appear in the products.
const products = [
  { name: 'Trail shoes', price: 45 },
  { name: 'Marathon shoes, carbon plate', price: 280 },
  { name: 'Leather office shoes', price: 90 },
];
console.log(await searchFor(products, 'something cheap for jogging in the woods'));

// Find duplicates that differ on paper only.
console.log(await sameThing('Blue Fox Bakery Ltd.', 'bluefox bakery'));

console.log(await answer('Was anything wrong with the last order?', email));
console.log(await translate('Your order is on its way, {name}.', 'Croatian'));

// Before it goes into a log. It can miss things, so do not rely on it to protect anyone's privacy.
console.log(await redact(email));
