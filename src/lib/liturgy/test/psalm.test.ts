import test from 'node:test';
import assert from 'node:assert/strict';
import { formatResponsorialPsalm, isBiblicalCanticle, extractCitationSegments } from '../psalm-formatter';

test('formatResponsorialPsalm splits stanzas cleanly by double newline', () => {
  const citationRef = 'Psalm 37:3-4, 5-6, 27-28, 39-40';
  const text = `Trust in the Lord, and do good: and dwell in the land, and thou shalt be fed with its riches.
Delight in the Lord, and he will give thee the requests of thy heart.

Commit thy way to the Lord, and trust in him: and he will do it.
And he will bring forth thy justice as the light, and thy judgment as the noonday.

Decline from evil, and do good, and dwell for ever and ever.
For the Lord loveth judgment, and will not forsake his saints.

But the salvation of the just is from the Lord: and he is their protector in the time of trouble.
And the Lord will help them and deliver them: and he will rescue them from the wicked.`;

  const response = 'The salvation of the just is from the Lord.';
  const formatted = formatResponsorialPsalm(citationRef, text, response);

  assert.equal(formatted.stanzas.length, 4);
  assert.equal(formatted.response, 'The salvation of the just is from the Lord.');
  assert.equal(formatted.isCanticle, false);
  assert.equal(formatted.stanzas[0].label, '3-4');
  assert.equal(formatted.stanzas[1].label, '5-6');
  assert.equal(formatted.stanzas[2].label, '27-28');
  assert.equal(formatted.stanzas[3].label, '39-40');
});

test('formatResponsorialPsalm handles missing response without fabricating refrains', () => {
  const citationRef = 'Psalm 23:1-3, 4, 5, 6';
  const text = `The Lord is my shepherd: I shall not want.
He hath set me in a place of pasture.

He hath brought me up, on the water of refreshment: he hath converted my soul.

Though I should walk in the midst of the shadow of death, I will fear no evils: for thou art with me.

Thou hast prepared a table before me against them that afflict me.`;

  const formatted = formatResponsorialPsalm(citationRef, text, null);

  assert.equal(formatted.stanzas.length, 4);
  assert.equal(formatted.response, null);
});

test('formatResponsorialPsalm handles biblical canticles without flattening', () => {
  const citationRef = 'Isaiah 12:2-3, 4bcd, 5-6';
  assert.equal(isBiblicalCanticle(citationRef), true);
  const segments = extractCitationSegments(citationRef);
  assert.deepEqual(segments, ['2-3', '4bcd', '5-6']);

  const text = `Behold, God is my saviour, I will deal confidently, and will not fear:
Because the Lord is my strength, and my praise, and he is become my salvation.

Praise ye the Lord, and call upon his name:
Make his works known among the people: remember that his name is high.

Sing ye to the Lord, for he hath done great things:
Show this forth in all the earth. Rejoice, and praise, O thou dwelling of Sion.`;

  const formatted = formatResponsorialPsalm(citationRef, text, 'You will draw water joyfully from the springs of salvation.');
  assert.equal(formatted.isCanticle, true);
  assert.equal(formatted.stanzas.length, 3);
  assert.equal(formatted.stanzas[0].label, '2-3');
  assert.equal(formatted.stanzas[1].label, '4bcd');
  assert.equal(formatted.stanzas[2].label, '5-6');
});
