const mongoose = require('mongoose');

const OTP_TTL_SECONDS = 5 * 60;
const OTP_MAX_ATTEMPTS = 5;

/**
 * One pending email OTP per address. A new send replaces the previous code.
 * MongoDB's TTL monitor removes the document once `expiresAt` passes
 * (it runs about once a minute, so expiry is also checked in code).
 */
const otpVerificationSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    codeHash: {
      type: String,
      required: true,
    },
    fullName: {
      type: String,
      trim: true,
      maxlength: 100,
      default: '',
    },
    attempts: {
      type: Number,
      default: 0,
    },
    lastSentAt: {
      type: Date,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

otpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const OtpVerification = mongoose.model('OtpVerification', otpVerificationSchema);

module.exports = OtpVerification;
module.exports.OTP_TTL_SECONDS = OTP_TTL_SECONDS;
module.exports.OTP_MAX_ATTEMPTS = OTP_MAX_ATTEMPTS;
