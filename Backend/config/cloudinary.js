import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// For profile images (jpg/png only)
const imageStorage = new CloudinaryStorage({
    cloudinary,
    params: {
        folder: 'ed-platform-users',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    },
});

// For study materials (any file type: pdf, video, docs)
const universalStorage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
        // Keep the original extension so Cloudinary knows exactly how to serve it
        const ext = file.originalname.split('.').pop();
        const baseName = file.originalname.split('.')[0];
        return {
            folder: 'ed-platform-materials',
            resource_type: 'auto',
            public_id: `${Date.now()}-${baseName}.${ext}`,
        };
    },
});

export const upload = multer({ storage: imageStorage });
export const uploadUniversal = multer({ storage: universalStorage });
export { cloudinary };
