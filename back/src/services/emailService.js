const nodemailer = require('nodemailer');

const BRAND = {
  darkOlive: '#28301C',
  forestOlive: '#323D25',
  gold: '#9A7E3B',
  cream: '#D2CF9A',
};

let transporter = null;

const isEmailConfigured = () =>
  Boolean(process.env.EMAIL_USER && process.env.EMAIL_APP_PASSWORD);

/**
 * Lazily create a single pooled Gmail SMTP transporter.
 * Gmail requires an App Password (Google Account → Security → App passwords),
 * not the regular account password.
 */
const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      pool: true,
      auth: {
        user: process.env.EMAIL_USER,
        // App passwords are shown with spaces; Gmail accepts them without
        pass: String(process.env.EMAIL_APP_PASSWORD).replace(/\s+/g, ''),
      },
    });
  }
  return transporter;
};

const buildOtpHtml = (code, ttlMinutes) => {
  const digits = String(code)
    .split('')
    .map(
      (d) =>
        `<td style="padding:0 4px;"><div style="width:44px;height:56px;line-height:56px;background:${BRAND.darkOlive};border:1px solid ${BRAND.gold};color:${BRAND.cream};font-family:Georgia,'Times New Roman',serif;font-size:30px;font-weight:bold;text-align:center;">${d}</div></td>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<meta name="color-scheme" content="dark" />
<title>STYLESTORE verification code</title>
</head>
<body style="margin:0;padding:0;background:${BRAND.cream};">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:${BRAND.cream};padding:32px 12px;">
  <tr>
    <td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background:${BRAND.forestOlive};border:1px solid ${BRAND.darkOlive};">
        <tr>
          <td align="center" style="background:${BRAND.darkOlive};padding:32px 24px;border-bottom:2px solid ${BRAND.gold};">
            <div style="font-family:Georgia,'Times New Roman',serif;font-size:28px;letter-spacing:8px;color:${BRAND.cream};font-weight:bold;">STYLESTORE</div>
            <div style="font-family:Arial,Helvetica,sans-serif;font-size:10px;letter-spacing:4px;color:${BRAND.gold};text-transform:uppercase;margin-top:8px;">Atelier &amp; Flagships</div>
          </td>
        </tr>
        <tr>
          <td style="padding:36px 32px 12px;font-family:Arial,Helvetica,sans-serif;color:${BRAND.cream};text-align:center;">
            <div style="font-size:10px;letter-spacing:3px;text-transform:uppercase;color:${BRAND.gold};font-weight:bold;">Tasdiqlash kodi &middot; Код подтверждения &middot; Verification code</div>
            <p style="font-size:14px;line-height:22px;margin:16px 0 28px;color:${BRAND.cream};">
              STYLESTORE hisobingizga kirish uchun quyidagi kodni kiriting.<br />
              Введите этот код, чтобы войти в STYLESTORE.<br />
              Enter this code to sign in to STYLESTORE.
            </p>
            <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="margin:0 auto;">
              <tr>${digits}</tr>
            </table>
            <p style="font-size:12px;line-height:20px;margin:28px 0 0;color:${BRAND.gold};">
              Kod ${ttlMinutes} daqiqa amal qiladi &middot; Код действует ${ttlMinutes} минут &middot; Expires in ${ttlMinutes} minutes
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:24px 32px 32px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:18px;color:${BRAND.cream};opacity:0.8;text-align:center;">
            Agar siz bu kodni so'ramagan bo'lsangiz, ushbu xatni e'tiborsiz qoldiring.<br />
            Если вы не запрашивали код, просто проигнорируйте это письмо.<br />
            If you didn't request this code, you can safely ignore this email.
          </td>
        </tr>
        <tr>
          <td align="center" style="background:${BRAND.darkOlive};padding:20px 24px;border-top:1px solid ${BRAND.gold};font-family:Georgia,'Times New Roman',serif;font-size:12px;letter-spacing:2px;color:${BRAND.gold};">
            STYLESTORE &middot; Tashkent &middot; Samarqand
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
};

const buildOtpText = (code, ttlMinutes) =>
  [
    'STYLESTORE',
    '',
    `Tasdiqlash kodi / Код подтверждения / Verification code: ${code}`,
    '',
    `Kod ${ttlMinutes} daqiqa amal qiladi. / Код действует ${ttlMinutes} минут. / Expires in ${ttlMinutes} minutes.`,
    '',
    "If you didn't request this code, you can safely ignore this email.",
  ].join('\n');

/**
 * Send a 6-digit OTP email. Throws on failure so the caller can
 * roll back the stored code and report the error.
 */
const sendOtpEmail = async (to, code, ttlMinutes = 5) => {
  if (!isEmailConfigured()) {
    throw new Error('Email service is not configured (EMAIL_USER / EMAIL_APP_PASSWORD)');
  }

  return getTransporter().sendMail({
    from: `"STYLESTORE" <${process.env.EMAIL_USER}>`,
    to,
    subject: `${code} — STYLESTORE tasdiqlash kodi / verification code`,
    text: buildOtpText(code, ttlMinutes),
    html: buildOtpHtml(code, ttlMinutes),
  });
};

module.exports = {
  isEmailConfigured,
  sendOtpEmail,
};
