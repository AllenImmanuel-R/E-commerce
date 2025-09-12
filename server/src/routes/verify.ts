import { Router } from 'express';
import { generateOtp, verifyOtp } from '../utils/otp';
import { sendOtpEmail } from '../utils/email';

const router = Router();

/**
 * Request an OTP for email verification
 * POST /verify/request-otp
 */
router.post('/request-otp', async (req, res) => {
  const { email } = req.body as { email: string };
  
  if (!email) {
    return res.status(400).json({ message: 'Email is required' });
  }
  
  // Generate a new OTP
  const otp = generateOtp(email);
  
  // Send the OTP via email
  const sent = await sendOtpEmail(email, otp);
  
  if (sent) {
    res.status(200).json({ message: 'Verification code sent to your email' });
  } else {
    res.status(500).json({ message: 'Failed to send verification code' });
  }
});

/**
 * Verify an OTP
 * POST /verify/verify-otp
 */
router.post('/verify-otp', (req, res) => {
  const { email, otp } = req.body as { email: string; otp: string };
  
  if (!email || !otp) {
    return res.status(400).json({ message: 'Email and OTP are required' });
  }
  
  // Verify the OTP
  const isValid = verifyOtp(email, otp);
  
  if (isValid) {
    res.status(200).json({ verified: true, message: 'Email verified successfully' });
  } else {
    res.status(400).json({ verified: false, message: 'Invalid or expired verification code' });
  }
});

export default router;