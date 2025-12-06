import express, { Request, Response } from 'express';
import { generateOTP, verifyOTP, createUser, authenticateUser } from '../services/authService';
import { createProfile } from '../services/userService';

const router = express.Router();

// Send OTP to phone number
router.post('/otp', async (req: Request, res: Response) => {
  try {
    const { phone } = req.body;
    
    if (!phone) {
      return res.status(400).json({ error: 'Phone number is required' });
    }

    // In a real app, we would send the OTP to the actual phone number
    // Here we'll return the OTP for testing purposes
    const otp = await generateOTP(phone);
    
    console.log(`OTP for ${phone}: ${otp}`); // For development only
    
    res.json({ success: true, message: 'OTP sent successfully' });
  } catch (error) {
    console.error('Error sending OTP:', error);
    res.status(500).json({ error: 'Failed to send OTP' });
  }
});

// Verify OTP and create session
router.post('/verify', async (req: Request, res: Response) => {
  try {
    const { phone, otp } = req.body;
    
    if (!phone || !otp) {
      return res.status(400).json({ error: 'Phone number and OTP are required' });
    }

    const isValid = await verifyOTP(phone, otp);
    
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid OTP' });
    }

    // Find or create user
    let user = await authenticateUser(phone);
    
    if (!user) {
      // Create new user
      user = await createUser(phone);
      
      // Create profile for new user
      await createProfile(user.id, { phone, role: 'household' });
    }

    // In a real app, we would generate JWT tokens
    // For simplicity, we'll return user data directly
    res.json({ 
      success: true, 
      user: { 
        id: user.id, 
        phone: user.phone,
        created_at: user.created_at 
      },
      message: 'Authentication successful'
    });
  } catch (error) {
    console.error('Error verifying OTP:', error);
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
});

export default router;