// Profile pictures are cut to a square and made small in the browser, so a
// large phone photo becomes about 20 KB before it is sent. Redrawing the photo
// also drops hidden details such as the place where it was taken.
const SIDE = 320
const QUALITY = 0.85

export const PICTURE_TYPES = 'image/jpeg,image/png,image/webp'

const openImage = (file) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file)
  const img = new Image()
  img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('This file did not open as a picture. Choose a JPG, PNG or WebP file.')) }
  img.src = url
})

export const toProfilePicture = async (file) => {
  const img = await openImage(file)
  const side = Math.min(img.naturalWidth, img.naturalHeight)
  const canvas = document.createElement('canvas')
  canvas.width = SIDE
  canvas.height = SIDE
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#FFFFFF' // behind transparent PNGs, since JPEG has no transparency
  ctx.fillRect(0, 0, SIDE, SIDE)
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, SIDE, SIDE)
  return canvas.toDataURL('image/jpeg', QUALITY)
}
