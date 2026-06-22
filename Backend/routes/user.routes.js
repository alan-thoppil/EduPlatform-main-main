import express from 'express';
import { updateUserProfile, blockUser } from '../controllers/user.controller.js';
import { upload } from '../config/cloudinary.js';
import { protect } from '../middleware/authMiddleware.js';
import Course from '../models/Course.js';

const router = express.Router();

// Update profile route
router.put('/profile/:id', protect, upload.single('avatar'), updateUserProfile);

// Block / unblock a user (mentor or admin can block a student)
router.put('/:userId/block', protect, blockUser);

// Unenroll a student from all mentor's courses
router.post('/courses/unenroll', protect, async (req, res) => {
    try {
        const { mentorId, studentId } = req.body;
        await Course.updateMany(
            { mentor: mentorId },
            { $pull: { enrolledStudents: studentId } }
        );
        res.json({ message: 'Student removed from all your courses.' });
    } catch (e) {
        res.status(500).json({ message: e.message });
    }
});

export default router;
