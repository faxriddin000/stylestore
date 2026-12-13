const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const OtpVerification = require('../models/OtpVerification');
const { OTP_TTL_SECONDS, OTP_MAX_ATTEMPTS } = require('../models/OtpVerification');
const { isEmailConfigured, sendOtpEmail } = require('../services/emailService');

const OTP_RESEND_COOLDOWN_SECONDS = 60;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const normalizeEmail = (value) => String(value || '').toLowerCase().trim();
const isValidEmail = (email) => email.length <= 254 && EMAIL_REGEX.test(email);

// Keyed hash: a leaked DB dump can't be brute-forced offline without the server secret
const hashOtp = (email, code) =>
  crypto
    .createHmac('sha256', process.env.JWT_SECRET)
    .update(`${email}:${code}`)
    .digest('hex');

const safeEqualHex = (a, b) => {
  const bufA = Buffer.from(a, 'hex');
  const bufB = Buffer.from(b, 'hex');
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
};

// Generate access token
const generateAccessToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

// Generate refresh token
const generateRefreshToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRE || '90d',
  });
};

// Send token response with cookie
const sendTokenResponse = async (user, statusCode, res) => {
  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  const cookieExpireDays = Number(process.env.JWT_COOKIE_EXPIRE) || 30;

  const cookieOptions = {
    expires: new Date(
      Date.now() + cookieExpireDays * 24 * 60 * 60 * 1000
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  };

  // Save refresh token to user
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  // Remove sensitive fields from output
  const userObj = user.toObject();
  delete userObj.password;
  delete userObj.refreshToken;

  res
    .status(statusCode)
    .cookie('token', accessToken, cookieOptions)
    .json({
      success: true,
      token: accessToken,
      accessToken,
      refreshToken,
      user: userObj,
    });
};

// @desc    Register user
// @route   POST /api/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { firstName, lastName, email, phone, password, role } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists',
      });
    }

    // Only allow customer registration from public route
    const userRole = role && ['customer'].includes(role) ? role : 'customer';

    const user = await User.create({
      firstName,
      lastName,
      email,
      phone,
      password,
      role: userRole,
    });

    await sendTokenResponse(user, 201, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an email and password',
      });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Please contact support.',
      });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    await sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// @desc    Logout user / clear cookie
// @route   POST /api/auth/logout
// @access  Private
exports.logout = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { refreshToken: null });

    res.cookie('token', 'none', {
      expires: new Date(Date.now() + 10 * 1000),
      httpOnly: true,
    });

    res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate(
      'branchId',
      'name address'
    );

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Refresh access token
// @route   POST /api/auth/refresh
// @access  Public
exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token is required',
      });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    const user = await User.findById(decoded.id).select('+refreshToken');

    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated',
      });
    }

    await sendTokenResponse(user, 200, res);
  } catch (error) {
    if (
      error.name === 'JsonWebTokenError' ||
      error.name === 'TokenExpiredError'
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
      });
    }
    next(error);
  }
};

// @desc    Google OAuth Login / Register (Customer only)
// @route   POST /api/auth/google
// @access  Public
exports.googleAuth = async (req, res, next) => {
  try {
    const { credential, idToken, access_token, accessToken } = req.body;
    const rawIdToken = credential || idToken;
    const rawAccessToken = access_token || accessToken;

    if (!rawIdToken && !rawAccessToken) {
      return res.status(400).json({
        success: false,
        message: 'Google credential or access_token is required',
      });
    }

    let googlePayload = null;
    const expectedClientId = process.env.GOOGLE_CLIENT_ID;

    if (rawIdToken) {
      const verifyRes = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(rawIdToken)}`
      );
      if (!verifyRes.ok) {
        return res.status(401).json({
          success: false,
          message: 'Invalid Google ID token',
        });
      }
      const data = await verifyRes.json();
      if (
        expectedClientId &&
        data.aud !== expectedClientId &&
        data.azp !== expectedClientId
      ) {
        return res.status(401).json({
          success: false,
          message: 'Google token audience mismatch',
        });
      }
      if (data.email_verified === false || data.email_verified === 'false') {
        return res.status(401).json({
          success: false,
          message: 'Google email is not verified',
        });
      }
      googlePayload = {
        email: data.email,
        firstName: data.given_name,
        lastName: data.family_name,
        fullName: data.name,
        avatar: data.picture,
        googleId: data.sub,
      };
    } else if (rawAccessToken) {
      if (expectedClientId) {
        const tokenInfoRes = await fetch(
          `https://oauth2.googleapis.com/tokeninfo?access_token=${encodeURIComponent(rawAccessToken)}`
        );
        if (!tokenInfoRes.ok) {
          return res.status(401).json({
            success: false,
            message: 'Invalid Google access token',
          });
        }
        const tokenInfo = await tokenInfoRes.json();
        if (
          tokenInfo.aud &&
          tokenInfo.aud !== expectedClientId &&
          tokenInfo.azp !== expectedClientId
        ) {
          return res.status(401).json({
            success: false,
            message: 'Google access token audience mismatch',
          });
        }
      }

      const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${rawAccessToken}` },
      });
      if (!userInfoRes.ok) {
        return res.status(401).json({
          success: false,
          message: 'Failed to fetch Google user profile',
        });
      }
      const data = await userInfoRes.json();
      if (data.email_verified === false) {
        return res.status(401).json({
          success: false,
          message: 'Google email is not verified',
        });
      }
      googlePayload = {
        email: data.email,
        firstName: data.given_name,
        lastName: data.family_name,
        fullName: data.name,
        avatar: data.picture,
        googleId: data.sub,
      };
    }

    if (!googlePayload || !googlePayload.email) {
      return res.status(401).json({
        success: false,
        message: 'Could not retrieve email from Google account',
      });
    }

    const normalizedEmail = googlePayload.email.toLowerCase().trim();
    let user = await User.findOne({ email: normalizedEmail });

    if (user) {
      // Security: Never allow Google OAuth to bypass staff/admin authentication
      if (user.role !== 'customer') {
        return res.status(403).json({
          success: false,
          message: 'Admin and staff accounts must sign in using email and password.',
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Account is deactivated. Please contact support.',
        });
      }

      let modified = false;
      if (!user.googleId && googlePayload.googleId) {
        user.googleId = googlePayload.googleId;
        modified = true;
      }
      if (!user.avatar && googlePayload.avatar) {
        user.avatar = googlePayload.avatar;
        modified = true;
      }
      if (modified) {
        await user.save({ validateBeforeSave: false });
      }
    } else {
      const nameParts = (googlePayload.fullName || '').trim().split(/\s+/);
      const firstName =
        (googlePayload.firstName || nameParts[0] || normalizedEmail.split('@')[0] || 'Customer').slice(0, 50);
      const lastName =
        (googlePayload.lastName || nameParts.slice(1).join(' ') || '').slice(0, 50);

      user = await User.create({
        firstName,
        lastName,
        email: normalizedEmail,
        avatar: googlePayload.avatar || '',
        googleId: googlePayload.googleId || null,
        authProvider: 'google',
        role: 'customer',
        isActive: true,
      });
    }

    await sendTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

// Shared customer-only guard for the OTP flow. Returns an error response or null.
const rejectNonCustomer = (user, res) => {
  if (!user) return null;
  if (user.role !== 'customer') {
    return res.status(403).json({
      success: false,
      message: 'Admin and staff accounts must sign in through the staff portal.',
    });
  }
  if (!user.isActive) {
    return res.status(401).json({
      success: false,
      message: 'Account is deactivated. Please contact support.',
    });
  }
  return null;
};

// @desc    Send a 6-digit email verification code (Customer only)
// @route   POST /api/auth/send-otp
// @access  Public
exports.sendOtp = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const fullName = String(req.body.fullName || '').trim().slice(0, 100);

    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: 'Please provide a valid email address' });
    }

    if (!isEmailConfigured()) {
      console.error('[sendOtp] EMAIL_USER / EMAIL_APP_PASSWORD are not set');
      return res.status(503).json({
        success: false,
        message: 'Email verification is temporarily unavailable',
      });
    }

    const user = await User.findOne({ email });
    const rejected = rejectNonCustomer(user, res);
    if (rejected) return rejected;

    const now = new Date();
    const cooldownCutoff = new Date(now.getTime() - OTP_RESEND_COOLDOWN_SECONDS * 1000);
    const code = String(crypto.randomInt(100000, 1000000));

    // Atomic upsert: only replaces the code when the previous one is outside the
    // cooldown window, so parallel requests can't bypass the 60s limit.
    let record;
    try {
      record = await OtpVerification.findOneAndUpdate(
        { email, lastSentAt: { $lte: cooldownCutoff } },
        {
          $set: {
            codeHash: hashOtp(email, code),
            fullName,
            attempts: 0,
            lastSentAt: now,
            expiresAt: new Date(now.getTime() + OTP_TTL_SECONDS * 1000),
          },
        },
        { upsert: true, new: true }
      );
    } catch (err) {
      if (err.code !== 11000) throw err;
      record = null; // a record inside the cooldown window already exists
    }

    if (!record) {
      const existing = await OtpVerification.findOne({ email }).select('lastSentAt');
      const elapsed = existing ? (now - existing.lastSentAt) / 1000 : OTP_RESEND_COOLDOWN_SECONDS;
      const retryAfter = Math.max(1, Math.ceil(OTP_RESEND_COOLDOWN_SECONDS - elapsed));
      return res.status(429).json({
        success: false,
        message: `Please wait ${retryAfter} seconds before requesting a new code`,
        retryAfter,
      });
    }

    try {
      await sendOtpEmail(email, code, OTP_TTL_SECONDS / 60);
    } catch (err) {
      console.error('[sendOtp] Failed to send OTP email:', err.message);
      await OtpVerification.deleteOne({ _id: record._id });
      return res.status(502).json({
        success: false,
        message: 'Could not send the verification email. Please try again.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Verification code sent',
      isNewUser: !user,
      expiresIn: OTP_TTL_SECONDS,
      resendIn: OTP_RESEND_COOLDOWN_SECONDS,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Verify a 6-digit email code and sign in / register (Customer only)
// @route   POST /api/auth/verify-otp
// @access  Public
exports.verifyOtp = async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const code = String(req.body.code || '').trim();
    const fullName = String(req.body.fullName || '').trim().replace(/\s+/g, ' ').slice(0, 100);

    if (!isValidEmail(email) || !/^\d{6}$/.test(code)) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your email and the 6-digit code',
      });
    }

    let user = await User.findOne({ email });
    const rejected = rejectNonCustomer(user, res);
    if (rejected) return rejected;

    // Validate before spending an attempt so a missing name doesn't burn the code
    if (!user && fullName.length < 2) {
      return res.status(400).json({
        success: false,
        message: 'Please provide your full name',
      });
    }

    // Atomically count this attempt; fails if expired or already locked
    const record = await OtpVerification.findOneAndUpdate(
      { email, expiresAt: { $gt: new Date() }, attempts: { $lt: OTP_MAX_ATTEMPTS } },
      { $inc: { attempts: 1 } },
      { new: true }
    );

    if (!record) {
      const locked = await OtpVerification.exists({ email, attempts: { $gte: OTP_MAX_ATTEMPTS } });
      return res.status(locked ? 429 : 400).json({
        success: false,
        message: locked
          ? 'Too many incorrect attempts. Please request a new code.'
          : 'The code has expired or was not requested. Please request a new code.',
        locked: Boolean(locked),
      });
    }

    if (!safeEqualHex(record.codeHash, hashOtp(email, code))) {
      const attemptsLeft = Math.max(0, OTP_MAX_ATTEMPTS - record.attempts);
      return res.status(400).json({
        success: false,
        message:
          attemptsLeft > 0
            ? 'Incorrect code'
            : 'Too many incorrect attempts. Please request a new code.',
        attemptsLeft,
        locked: attemptsLeft === 0,
      });
    }

    // Consume the code exactly once (guards against concurrent replays)
    const consumed = await OtpVerification.findOneAndDelete({ _id: record._id, codeHash: record.codeHash });
    if (!consumed) {
      return res.status(400).json({
        success: false,
        message: 'The code has already been used. Please request a new code.',
      });
    }

    const isNewUser = !user;
    if (isNewUser) {
      const [first, ...rest] = fullName.split(' ');
      user = await User.create({
        firstName: first.slice(0, 50),
        lastName: rest.join(' ').slice(0, 50),
        email,
        authProvider: 'email_otp',
        role: 'customer',
        isActive: true,
      });
    }

    await sendTokenResponse(user, isNewUser ? 201 : 200, res);
  } catch (error) {
    next(error);
  }
};
