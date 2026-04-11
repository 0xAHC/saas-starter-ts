import sharp from "sharp"
import type { FormatEnum } from "sharp"

import { getPublicUrl, uploadFile } from "#/lib/storage"

// Example variant preset. Replace or extend per your app's image types.
// `processImage` accepts any array matching this shape.
export const imageVariants = [
  { maxHeight: 1200, maxWidth: 1600, suffix: "full" },
  { maxHeight: 400, maxWidth: 400, suffix: "thumb" },
]

export const processImage = (
  data: ArrayBuffer | Uint8Array,
  keyPrefix: string,
  variants: {
    suffix: string
    maxWidth: number
    maxHeight: number
    quality?: number
  }[],
  options?: { format?: keyof FormatEnum; quality?: number }
) => {
  const format = options?.format ?? "webp"
  const defaultQuality = options?.quality ?? 70
  const pipeline = sharp(data)

  return Promise.all(
    variants.map(async (variant) => {
      const key = `${keyPrefix}/${variant.suffix}.${format}`
      const buffer = await pipeline
        .clone()
        .resize(variant.maxWidth, variant.maxHeight, {
          fit: "inside",
          withoutEnlargement: true,
        })
        .toFormat(format, { quality: variant.quality ?? defaultQuality })
        .toBuffer()

      const size = await uploadFile(key, buffer, `image/${format}`)
      return { key, size, suffix: variant.suffix, url: getPublicUrl(key) }
    })
  )
}
