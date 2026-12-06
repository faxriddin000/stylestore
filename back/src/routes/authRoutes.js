const express = require('express');
const router = express.Router();
const {
  register,
  login,
  googleAuth,
  sendOtp,
  verifyOtp,
  logout,
  getMe,
  refreshToken,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/register', register);
router.post('/login', login);
router.post('/google', googleAuth);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.post('/refresh', refreshToken);

module.exports = router;
