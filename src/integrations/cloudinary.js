const cloudinary = require('../config/cloudinary');
const AppError = require('../utils/AppError');

/**
 * Upload a buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {object} opts { folder, resourceType: 'image'|'video', type: 'upload'|'private', publicId }
 * @returns {Promise<object>} Cloudinary upload result
 */
function uploadBuffer(buffer, opts) {
  const {
    folder = 'courses',
    resourceType = 'image',
    type = 'upload',
    publicId,
  } = opts || {};

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: resourceType,
        type,
        ...(publicId ? { public_id: publicId } : {}),
      },
      (err, result) => {
        if (err) return reject(err);
        resolve(result);
      }
    );
    stream.end(buffer);
  });
}

async function uploadPublicImage(buffer, folder) {
  const res = await uploadBuffer(buffer, {
    folder,
    resourceType: 'image',
    type: 'upload',
  });
  return { url: res.secure_url, publicId: res.public_id };
}

async function uploadPublicVideo(buffer, folder) {
  const res = await uploadBuffer(buffer, {
    folder,
    resourceType: 'video',
    type: 'upload',
  });
  return { url: res.secure_url, publicId: res.public_id };
}

async function uploadPrivateVideo(buffer, folder) {
  const res = await uploadBuffer(buffer, {
    folder,
    resourceType: 'video',
    type: 'private',
  });
  return { url: res.secure_url, publicId: res.public_id };
}

function destroyAsset(publicId, resourceType = 'video', type = 'upload') {
  if (!publicId) return Promise.resolve();
  return cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    type,
  });
}

function generateSignedVideoUrl(publicId, expirySeconds = 20 * 60) {
  if (!publicId) throw new AppError('Missing full video publicId', 500);
  const expiresAt = Math.floor(Date.now() / 1000) + expirySeconds;
  return cloudinary.url(publicId, {
    type: 'private',
    resource_type: 'video',
    sign_url: true,
    expires_at: expiresAt,
    secure: true,
  });
}

module.exports = {
  uploadPublicImage,
  uploadPublicVideo,
  uploadPrivateVideo,
  destroyAsset,
  generateSignedVideoUrl,
};