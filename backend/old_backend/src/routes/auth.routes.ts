import { Router } from 'express';
import { registerUser, loginUser, verifyOtp, resendOtp, requestPasswordReset, resetPassword } from '../controllers/auth.controller.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/verify', verifyOtp);
router.post('/resend', resendOtp);
router.post('/forgot-password', requestPasswordReset);
router.post('/reset-password', resetPassword);

export default router;
