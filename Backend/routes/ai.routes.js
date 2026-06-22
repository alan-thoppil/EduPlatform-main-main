import express from 'express';
import { generateResume, generateQuiz } from '../controllers/ai.controller.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/generate-resume', protect, generateResume);
router.post('/generate-quiz', protect, generateQuiz);

export default router;
