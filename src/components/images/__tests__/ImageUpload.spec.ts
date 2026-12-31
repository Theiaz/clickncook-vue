import { compressImages } from '@/api/image-compression/api'
import { config } from '@/config'
import { flushPromises, mount } from '@vue/test-utils'
import { expect, it, vi } from 'vitest'
import ImageUpload from '../ImageUpload.vue'

vi.mock('@/api/image-compression/api', () => ({ compressImages: vi.fn() }))
vi.mock('@/config', () => ({ config: { enableImageCompression: false } }))

it.each([false, true])('keeps one file per storage name with compression %s', async (enabled) => {
  config.enableImageCompression = enabled
  const original = new File(['original'], 'dish.jpg')
  const side = new File(['side'], 'side.jpg')
  const existing = [original, side]
  const wrapper = mount(ImageUpload, {
    props: { modelValue: existing },
    global: { stubs: { ImageCarousel: { template: '<div><slot name="actions" /></div>' } } }
  })

  const replacement = new File(['replacement'], 'dish.jpg')
  const first = new File(['first'], 'new.jpg')
  const last = new File(['last'], 'new.jpg')
  const compressed = new File(['compressed'], 'dish.jpg')
  vi.mocked(compressImages).mockResolvedValue([compressed, first, last])

  const input = wrapper.get('[data-test="image-upload"]')
  Object.defineProperty(input.element, 'files', { value: [replacement, first, last] })
  await input.trigger('change')
  await flushPromises()

  const [images] = wrapper.emitted<[File[]]>('update:modelValue')![0]
  expect(images.map((file) => file.name)).toEqual(['dish.jpg', 'side.jpg', 'new.jpg'])
  expect(images[0]).toBe(enabled ? compressed : replacement)
  expect(images[1]).toBe(side)
  expect(images[2]).toBe(last)
  expect(existing).toHaveLength(2)
  expect(existing[0]).toBe(original)
})
