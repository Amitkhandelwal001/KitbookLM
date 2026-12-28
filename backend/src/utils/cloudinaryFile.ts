import cloudinary from '../config/cloudinary.config';

// https://res.cloudinary.com/<cloud>/<resource type>/upload/v123/<public id>.<format>
const parseUrl = (url: string) => {
  const match = new URL(url).pathname.match(/^\/[^/]+\/(image|video|raw)\/upload\/(?:v\d+\/)?(.+)$/);
  if (!match) throw new Error('Not a Cloudinary file URL');

  const [, resourceType, file] = match;
  const path = decodeURIComponent(file);
  const dot = path.lastIndexOf('.');
  // Raw files keep their extension as part of the public id
  return resourceType === 'raw' || dot === -1
    ? { resourceType, publicId: path, format: '' }
    : { resourceType, publicId: path.slice(0, dot), format: path.slice(dot + 1) };
};

// Cloudinary's free plan blocks opening PDFs by their normal URL, but allows signed links
export const getSignedFileUrl = (url: string) => {
  const { resourceType, publicId, format } = parseUrl(url);
  return cloudinary.utils.private_download_url(publicId, format, {
    resource_type: resourceType,
    type: 'upload',
    expires_at: Math.floor(Date.now() / 1000) + 5 * 60,
  });
};

export const deleteCloudinaryFile = async (url: string) => {
  const { resourceType, publicId } = parseUrl(url);
  await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
};
