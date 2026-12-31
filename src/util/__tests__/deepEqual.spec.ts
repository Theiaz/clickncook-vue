import { expect, it } from 'vitest'
import { deepEqual } from '../deepEqual'

it('detects an unsaved replacement with the same filename and size', () => {
  const original = new File(['old'], 'dish.jpg')
  const replacement = new File(['new'], 'dish.jpg')
  const recipe = { images: [original] }

  expect(deepEqual(recipe, { images: [original] })).toBe(true)
  expect(deepEqual(recipe, { images: [replacement] })).toBe(false)
})
