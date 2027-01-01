import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CATEGORIES, centersADiv, functionOf, isRight, table } from './benchmark.mjs';
import { plain } from './plain.mjs';

test('plain JavaScript gets every benchmark answer right, except for language', () => {
  for (const [category, cases] of Object.entries(CATEGORIES)) {
    if (category === 'Language') continue; // There is no plain version of these.
    for (const [name, entry] of Object.entries(cases)) {
      const got = plain[functionOf(name)](...entry[0]);
      assert.ok(isRight(entry, got), `${name} returned ${JSON.stringify(got)}`);
    }
  }
});

test('timeIn must be the right moment with the right offset', () => {
  const entry = CATEGORIES.Time['timeIn northern summer'];
  assert.ok(isRight(entry, '2027-07-14T22:45:00-04:00'));
  // Winter offset, UTC, the wrong day, no offset, not a string.
  for (const wrong of ['2027-07-14T21:45:00-05:00', '2027-07-15T02:45:00Z', '2027-07-15T22:45:00-04:00', '2027-07-14T22:45:00', null]) {
    assert.ok(!isRight(entry, wrong), String(wrong));
  }
});

test('centerDiv may use any common way to center', () => {
  for (const css of [
    'position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);',
    'display: flex; justify-content: center; align-items: center;',
    'display: flex; flex-direction: column; align-items: center',
    'div { display: grid; place-items: center; }',
    'width: 50%; margin: 0 auto;',
    'position: absolute; inset: 0; margin: auto; width: 200px;',
    'width: fit-content; margin-left: auto; margin-right: auto;',
  ]) assert.ok(centersADiv(css), css);
  for (const css of ['text-align: center;', 'color: red;', 'left: 50%;', 'position: absolute; left: 50%;', '', null, {}]) {
    assert.ok(!centersADiv(css), String(css));
  }
});

test('the benchmark table shows percentages per category and overall', () => {
  const all = Object.fromEntries(Object.entries(CATEGORIES).map(([name, cases]) => [name, Object.keys(cases).length]));
  const lines = table([{ name: 'model', right: { ...all, Time: all.Time / 2 } }, { name: 'Plain JavaScript', right: all }]).split('\n');
  assert.equal(lines[0], '|  | model | Plain JavaScript |');
  assert.match(lines[2], /^\| \*\*Overall\*\* \| \*\*9\d\.\d%\*\* \| \*\*100%\*\* \|$/);
  assert.ok(lines.includes('| Time | 50% | 100% |'));
});
