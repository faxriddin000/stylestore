const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { sendTestNotification } = require('../services/telegramService');

// @desc    Send test Telegram Bot notification
// @route   POST /api/admin/test-telegram
// @access  Private (super_admin, branch_admin)
router.post(
  '/test-telegram',
  protect,
  authorize('super_admin', 'branch_admin'),
  async (req, res) => {
    try {
      const adminName = req.user
        ? req.user.fullName || `${req.user.firstName} ${req.user.lastName}`
        : 'Super Admin';

      const result = await sendTestNotification(adminName);

      if (!result.success) {
        return res.status(502).json({
          success: false,
          message: 'Telegram API ga xabar yuborishda xatolik yuz berdi',
          error: result.error,
        });
      }

      res.status(200).json({
        success: true,
        message: 'Telegram test xabarnomasi muvaffaqiyatli yuborildi',
        data: result.data,
      });
    } catch (err) {
      res.status(500).json({
        success: false,
        message: err.message,
      });
    }
  }
);

module.exports = router;
