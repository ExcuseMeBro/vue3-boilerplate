import assert from 'node:assert/strict'
import test from 'node:test'
import en from '../src/core/languages/en.json' with { type: 'json' }
import ru from '../src/core/languages/ru.json' with { type: 'json' }
import uz from '../src/core/languages/uz.json' with { type: 'json' }

function messageShape(messages) {
  return Object.fromEntries(
    Object.entries(messages).map(([key, value]) => {
      if (typeof value !== 'string') return [key, messageShape(value)]
      assert.ok(value.trim(), `Missing text: ${key}`)
      return [key, [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()]
    }),
  )
}

for (const [locale, messages] of Object.entries({ ru, uz })) {
  test(`${locale} matches the English keys and interpolation parameters`, () => {
    assert.deepEqual(messageShape(messages), messageShape(en))
  })
}
