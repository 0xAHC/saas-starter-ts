const storage = new Bun.S3Client({
  accessKeyId: String(process.env.R2_ACCESS_KEY_ID ?? ""),
  bucket: String(process.env.R2_BUCKET ?? ""),
  endpoint: String(process.env.R2_ENDPOINT ?? ""),
  secretAccessKey: String(process.env.R2_SECRET_ACCESS_KEY ?? ""),
})

const publicUrl = String(process.env.R2_PUBLIC_URL ?? "")

export const uploadFile = (
  key: string,
  data: Blob | ArrayBuffer | Uint8Array,
  type: string
) => storage.write(key, data, { type })

export const deleteFile = (key: string) => storage.delete(key)

export const getPublicUrl = (key: string) => `${publicUrl}/${key}`

export const getFile = (key: string) => storage.file(key)
