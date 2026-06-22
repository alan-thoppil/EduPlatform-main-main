import express from 'express';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import {
    getDashboardStats,
    getAllUsers,
    toggleBanUser,
    verifyUser,
    deleteUser,
    getAllCourses,
    approveCourse,
    rejectCourse,
    deleteCourse,
    getTransactions,
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    broadcastMessage
} from '../controllers/admin.controller.js';

const router = express.Router();

// All admin routes require authentication + admin role
router.use(protect, adminOnly);

// Dashboard
router.get('/stats', getDashboardStats);

// Users
router.get('/users', getAllUsers);
router.post('/broadcast', broadcastMessage);
router.put('/users/:userId/ban', toggleBanUser);
router.put('/users/:userId/verify', verifyUser);
router.delete('/users/:userId', deleteUser);

// Courses
router.get('/courses', getAllCourses);
router.put('/courses/:courseId/approve', approveCourse);
router.put('/courses/:courseId/reject', rejectCourse);
router.delete('/courses/:courseId', deleteCourse);

// Transactions
router.get('/transactions', getTransactions);

// Categories
router.get('/categories', getCategories);
router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

export default router;
