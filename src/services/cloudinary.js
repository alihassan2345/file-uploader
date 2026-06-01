import axios from 'axios';

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export const uploadImageToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', "imagessss");

  try {
    const response = await axios.post(
      `https://api.cloudinary.com/v1_1/dh5hzm9dn/image/upload`,
      formData
    );
    return {
      secure_url: response.data.secure_url,
      public_id: response.data.public_id
    };
  } catch (error) {
    console.error('Cloudinary upload error:', error);
    throw error;
  }
};

export const deleteImageFromCloudinary = async (publicId) => {
  // Note: Signed deletion usually requires a backend or a specific setup.
  // For a pure client-side app, you might need a serverless function or 
  // just handle it via the dashboard if security is a concern.
  // We'll provide a placeholder or use a specific unsigned delete if possible.
  console.log('Deleting from Cloudinary:', publicId);
  // Implementation depends on whether you have a backend to sign the request.
};
