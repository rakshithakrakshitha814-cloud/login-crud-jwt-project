import express, { Request,Response } from 'express';
import Item from '../models/Item';
import authMiddleware from '../middleware/authMiddleware';

interface AuthenticatedRequest extends Request {
  user?: string; // userId will be set here by authMiddleware
}

const router = express.Router();

// Create Item
router.post('/', authMiddleware, async (req: AuthenticatedRequest, res) => {
  const { name, description } = req.body;
  const user = req.user;

  if (!user) return res.status(401).json({ message: 'Unauthorized: Missing userId' });

  try {
    const newItem = new Item({ name, description, user });
    await newItem.save();
    res.status(201).json({message: 'Item created successfully'});
  } catch (error) {
    console.error('Error creating item:',error);
    res.status(500).json({message: 'Something went wrong'});
  }
});

// Read All Items
router.get('/', authMiddleware, async (req: AuthenticatedRequest, res) => {
  const user = req.user;
  try {
    const items = await Item.find({ user: req.user});
    console.log('Fetched items:', items);
    res.status(200).json(items);
  } catch (error) {
    console.error('Error fetching items:',error);
    res.status(500).json({ message: 'Error fetching items'});
  }
});

// Update Item
router.put('/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
  const itemId = req.params.id;
  const { name, description } = req.body;
  const user = req.user;

  try {
    const item = await Item.findOneAndUpdate(
      { _id: itemId, user },
      { name, description },
      { new: true }
    );

    if (!item) {
      return res.status(404).json({ message: 'Item not found or not authorized' });
    }

    res.json(item);
  } catch (error) {
    res.status(500).json({ message: 'Error updating item', error });
  }
});

// Delete Item
router.delete('/:id', authMiddleware, async (req: AuthenticatedRequest, res) => {
  const itemId = req.params.id;
  const user = req.user;

  try {
    const item = await Item.findOneAndDelete({ _id: itemId, user });

    if (!item) {
      return res.status(404).json({ message: 'Item not found or not authorized' });
    }

    res.json({ message: 'Item deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting item', error });
  }
});

export default router;