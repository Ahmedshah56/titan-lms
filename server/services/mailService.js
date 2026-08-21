import nodemailer from "nodemailer";

function transporter() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: true,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

export async function sendOtpEmail(to, name, otp) {
  const t = transporter();
  if (!t) {
    console.log(`\n[TITAN LMS DEV OTP] ${to}: ${otp}\n`);
    return;
  }
  await t.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Your Titan LMS verification code",
    html: `<div style="font-family:Arial,sans-serif;padding:28px"><h2>Verify your Titan LMS account</h2><p>Hello ${name},</p><p>Your verification code is:</p><div style="font-size:34px;font-weight:700;letter-spacing:8px">${otp}</div><p>This code expires in 10 minutes.</p></div>`
  });
}

export async function sendPasswordResetEmail(to, name, url) {
  const t = transporter();
  if (!t) { console.log(`[TITAN LMS DEV RESET] ${to}: ${url}`); return; }
  await t.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to, subject: "Reset your Titan LMS password", html: `<div style="font-family:Arial;padding:28px"><h2>Password reset</h2><p>Hello ${name},</p><p>Use the button below to choose a new password. This link expires in 15 minutes.</p><p><a href="${url}" style="background:#5b51ed;color:white;padding:12px 18px;border-radius:8px;text-decoration:none">Reset Password</a></p></div>` });
}
