// ── Cloudinary Config ─────────────────────────────────────────────────────────
// Replace these with your actual Cloudinary credentials
export const CLOUDINARY_CONFIG = {
  cloudName:    import.meta.env.VITE_CLOUDINARY_CLOUD_NAME    || 'your-cloud-name',
  uploadPreset: import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'quickrevise_unsigned',
  baseFolder:   'quickrevise',
}

// ── Upload Function ───────────────────────────────────────────────────────────
export async function uploadToCloudinary(file, folder = 'general', onProgress = () => {}) {
  const { cloudName, uploadPreset, baseFolder } = CLOUDINARY_CONFIG
  const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`

  const formData = new FormData()
  formData.append('file', file)
  formData.append('upload_preset', uploadPreset)
  formData.append('folder', `${baseFolder}/${folder}`)

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', url)

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.round((e.loaded / e.total) * 100))
      }
    }

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText)
        if (xhr.status === 200) resolve(res)
        else reject(new Error(res.error?.message || 'Upload failed'))
      } catch {
        reject(new Error('Invalid response from Cloudinary'))
      }
    }

    xhr.onerror = () => reject(new Error('Network error during upload'))
    xhr.send(formData)
  })
}

// ── Get Cloudinary URL with transformations ───────────────────────────────────
export function getCloudinaryUrl(publicId, options = {}) {
  const { width = 800, quality = 'auto', format = 'auto' } = options
  const { cloudName } = CLOUDINARY_CONFIG
  return `https://res.cloudinary.com/${cloudName}/image/upload/w_${width},q_${quality},f_${format}/${publicId}`
}
