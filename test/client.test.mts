import test from 'node:test'
import assert from 'node:assert/strict'
import { createTestContext, loadClientBundle } from '@miorin/dsh-plugin-test-kit'

const bundle = loadClientBundle(new URL('../client.js', import.meta.url), {
  expectedId: '@miorin/dsh-ios-top-clearance',
})

/**
 * Install minimal fake `document` and `navigator` globals without `jsdom`.
 * @param {object} options - `standalone` mirrors iOS's `navigator.standalone`.
 * @returns The appended style elements and a descriptor restorer.
 */
function installPageGlobals({ standalone }) {
  const styles = []
  const prevDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
  const prevNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator')
  Object.defineProperty(globalThis, 'document', {
    value: {
      createElement() {
        const element = {
          dataset: {},
          textContent: '',
          remove() {
            const at = styles.indexOf(element)
            if (at >= 0) styles.splice(at, 1)
          },
        }
        return element
      },
      head: {
        appendChild(element) {
          styles.push(element)
        },
      },
    },
    configurable: true,
    writable: true,
  })
  Object.defineProperty(globalThis, 'navigator', {
    value: { standalone },
    configurable: true,
    writable: true,
  })
  return {
    styles,
    restore() {
      if (prevDocument !== undefined) Object.defineProperty(globalThis, 'document', prevDocument)
      else Reflect.deleteProperty(globalThis, 'document')
      if (prevNavigator !== undefined) Object.defineProperty(globalThis, 'navigator', prevNavigator)
      else Reflect.deleteProperty(globalThis, 'navigator')
    },
  }
}

function setup(t, { standalone }) {
  const page = installPageGlobals({ standalone })
  const ctx = createTestContext()
  t.after(async () => {
    try {
      await ctx.dispose()
    } finally {
      page.restore()
    }
  })
  bundle.plugin.apply(ctx)
  return { styles: page.styles, ctx }
}

test('iOS Home Screen app insets the frame root out of the blur band', async (t) => {
  const { styles, ctx } = setup(t, { standalone: true })
  assert.equal(bundle.id, '@miorin/dsh-ios-top-clearance')
  assert.equal(styles.length, 1)
  const css = styles[0].textContent
  assert.match(css, /#root\s*\{/)
  assert.match(css, /padding-top: 16px/)
  assert.match(css, /box-sizing: border-box/)
  assert.match(css, /max-width: 767px/)
  assert.equal(ctx.activeEffectCount, 1)

  await ctx.dispose()
  ctx.assertClean()
  assert.equal(styles.length, 0, 'unloading removes the style')
})

test('browser tab leaves the frame alone', async (t) => {
  const { styles, ctx } = setup(t, { standalone: false })
  assert.equal(styles.length, 0)
  assert.equal(ctx.activeEffectCount, 0)
  await ctx.dispose()
  ctx.assertClean()
})

test('missing standalone flag leaves the frame alone', async (t) => {
  const { styles, ctx } = setup(t, { standalone: undefined })
  assert.equal(styles.length, 0)
  assert.equal(ctx.activeEffectCount, 0)
  await ctx.dispose()
  ctx.assertClean()
})
