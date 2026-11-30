import dotenv from 'dotenv';

dotenv.config();

(async () => {
  // Load email util (will use SMTP settings from .env)
  const { sendOtpEmail } = await import('../src/utils/email.js');
  try {
    console.log('Sending test OTP email (this may be simulated if SMTP not configured)...');
    await sendOtpEmail('test-recipient@example.com', '123456', 'Test OTP Delivery');
    console.log('sendOtpEmail completed.');
  } catch (err) {
    console.error('Error sending test email:', err);
    process.exit(1);
  }
})();
