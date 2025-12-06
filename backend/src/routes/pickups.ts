import express, { Request, Response } from 'express';
import { 
  getPickupsByUserId, 
  getPickupById, 
  createPickup, 
  updatePickup 
} from '../services/pickupService';

const router = express.Router();

// Get pickups by user
router.get('/user/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    
    const pickups = await getPickupsByUserId(userId);
    
    res.json({ pickups });
  } catch (error) {
    console.error('Error fetching pickups:', error);
    res.status(500).json({ error: 'Failed to fetch pickups' });
  }
});

// Get a specific pickup
router.get('/:pickupId', async (req: Request, res: Response) => {
  try {
    const { pickupId } = req.params;
    
    const pickup = await getPickupById(pickupId);
    
    if (!pickup) {
      return res.status(404).json({ error: 'Pickup not found' });
    }
    
    res.json({ pickup });
  } catch (error) {
    console.error('Error fetching pickup:', error);
    res.status(500).json({ error: 'Failed to fetch pickup' });
  }
});

// Create a new pickup
router.post('/', async (req: Request, res: Response) => {
  try {
    const pickupData = req.body;
    
    // Validate required fields
    if (!pickupData.user_id || !pickupData.material_types || !pickupData.location) {
      return res.status(400).json({ error: 'user_id, material_types, and location are required' });
    }
    
    const pickup = await createPickup(pickupData);
    
    res.status(201).json({ pickup });
  } catch (error) {
    console.error('Error creating pickup:', error);
    res.status(500).json({ error: 'Failed to create pickup' });
  }
});

// Update a pickup
router.put('/:pickupId', async (req: Request, res: Response) => {
  try {
    const { pickupId } = req.params;
    const updateData = req.body;
    
    const pickup = await updatePickup(pickupId, updateData);
    
    if (!pickup) {
      return res.status(404).json({ error: 'Pickup not found' });
    }
    
    res.json({ pickup });
  } catch (error) {
    console.error('Error updating pickup:', error);
    res.status(500).json({ error: 'Failed to update pickup' });
  }
});

export default router;