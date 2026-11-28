const QUALITY = 0.65;

const toBlob = (canvas: HTMLCanvasElement, type: string) =>
  new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, QUALITY));

/**
 * A smaller copy of a photo: at most `maxSide` px on its long side, WebP (JPEG on Safari, which
 * can't encode WebP), without EXIF data such as the location. Gives back the original file when
 * the copy is not smaller or the browser can't read the image.
 */
export async function compressImage(file: File, maxSide: number): Promise<File> {
  try {
    // turned the right way up by its EXIF orientation
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext('2d');
    if (!context) return file;
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

    let blob = await toBlob(canvas, 'image/webp');
    // Safari gives a PNG instead; JPEG has no transparency, so a white background goes under the image
    if (blob?.type !== 'image/webp') {
      context.globalCompositeOperation = 'destination-over';
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      blob = await toBlob(canvas, 'image/jpeg');
    }
    bitmap.close();
    if (!blob || blob.size >= file.size) return file;
    const name =
      file.name.replace(/\.[^.]*$/, '') + (blob.type === 'image/webp' ? '.webp' : '.jpg');
    return new File([blob], name, { type: blob.type });
  } catch {
    return file;
  }
}
