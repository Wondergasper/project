import express, { Request, Response } from 'express';
import { getProfileByUserId, createProfile, updateProfile } from '../services/userService';
import { authenticateUser } from '../services/authService';

const router = express.Router();

// Get user profile
router.get('/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    
    // Check if user exists
    const user = await authenticateUser(userId); // We'll pass phone number here
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const profile = await getProfileByUserId(userId);
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    res.json({ profile });
  } catch (error) {
    console.error('Error fetching profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// Create user profile
router.post('/', async (req: Request, res: Response) => {
  try {
    const profileData = req.body;
    
    // Validate required fields
    if (!profileData.user_id || !profileData.role) {
      return res.status(400).json({ error: 'user_id and role are required' });
    }
    
    const profile = await createProfile(profileData.user_id, {
      ...profileData,
      kyc_status: profileData.kyc_status || 'pending',
      kyc_documents: profileData.kyc_documents || [],
      is_active: profileData.is_active !== undefined ? profileData.is_active : true,
      language_preference: profileData.language_preference || 'en'
    });
    
    res.status(201).json({ profile });
  } catch (error) {
    console.error('Error creating profile:', error);
    res.status(500).json({ error: 'Failed to create profile' });
  }
});

// Update user profile
router.put('/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const updateData = req.body;
    
    const profile = await updateProfile(userId, updateData);
    
    if (!profile) {
      return res.status(404).json({ error: 'Profile not found' });
    }
    
    res.json({ profile });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;