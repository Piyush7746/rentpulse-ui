const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

/**
 * Converts a HEIC/HEIF file to JPEG using the server-side sharp API.
 * This is needed because browser-side HEIC libraries don't support modern iPhone HEIC formats.
 * @param {File} file - The HEIC file.
 * @returns {Promise<File>} - A JPEG File object.
 */
const convertHeicOnServer = async (file) => {
    const formData = new FormData();
    formData.append('image', file);

    const response = await fetch(`${API_URL}/api/properties/convert-heic`, {
        method: 'POST',
        body: formData
    });

    if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'HEIC conversion failed on server');
    }

    const blob = await response.blob();
    return new File([blob], file.name.replace(/\.(heic|heif)$/i, '.jpg'), {
        type: 'image/jpeg',
        lastModified: Date.now()
    });
};

/**
 * Compresses an image file on the client side using the Canvas API.
 * Automatically converts HEIC/HEIF files to JPEG via the server before compression.
 * @param {File} file - The original image file.
 * @param {number} maxWidth - Max width of the resulting image.
 * @param {number} maxHeight - Max height of the resulting image.
 * @param {number} quality - Compression quality (0 to 1).
 * @returns {Promise<File>} - The compressed File object.
 */
export const compressImage = async (file, maxWidth = 1280, maxHeight = 1280, quality = 0.8) => {
    let processedFile = file;

    // Convert HEIC/HEIF to JPEG using server-side sharp (handles all modern iPhone formats)
    if (
        file.type === 'image/heic' ||
        file.type === 'image/heif' ||
        file.name.toLowerCase().endsWith('.heic') ||
        file.name.toLowerCase().endsWith('.heif')
    ) {
        processedFile = await convertHeicOnServer(file);
    }

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(processedFile);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                // Maintain aspect ratio
                if (width > height) {
                    if (width > maxWidth) { height *= maxWidth / width; width = maxWidth; }
                } else {
                    if (height > maxHeight) { width *= maxHeight / height; height = maxHeight; }
                }

                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                canvas.toBlob((blob) => {
                    if (!blob) { reject(new Error('Canvas to Blob failed')); return; }
                    resolve(new File([blob], processedFile.name, {
                        type: 'image/jpeg',
                        lastModified: Date.now()
                    }));
                }, 'image/jpeg', quality);
            };
            img.onerror = () => reject(new Error('Failed to process image'));
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
    });
};
