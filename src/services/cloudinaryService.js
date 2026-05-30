import { config } from '../config';

export const uploadImage = (file, onProgress = () => {}) => {
  if (!config.cloudinaryCloudName || !config.cloudinaryUploadPreset) {
    return Promise.reject(new Error('Cloudinary is not configured.'));
  }

  const form = new FormData();
  form.append('file', file);
  form.append('upload_preset', config.cloudinaryUploadPreset);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `https://api.cloudinary.com/v1_1/${config.cloudinaryCloudName}/image/upload`);

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    });

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText).secure_url);
      } else {
        reject(new Error(`Cloudinary upload failed: ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload.'));
    xhr.send(form);
  });
};
