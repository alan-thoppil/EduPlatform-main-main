import express from 'express';
import { uploadUniversal } from '../config/cloudinary.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, uploadUniversal.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ message: 'No file uploaded' });
    }
    res.json({
        url: req.file.path,        // Cloudinary URL
        name: req.file.originalname,
        format: req.file.mimetype
    });
});

export default router;
