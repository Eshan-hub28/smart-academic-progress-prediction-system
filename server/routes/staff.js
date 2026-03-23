import express from 'express';
import Staff from '../models/Staff.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Get all staff
router.get('/', protect, async (req, res) => {
  try {
    const staff = await Staff.find({});
    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching staff' });
  }
});

// Create staff
router.post('/', protect, async (req, res) => {
  try {
    const staff = await Staff.create(req.body);
    
    const io = req.app.get('socketio');
    io.emit('staff_change');

    res.status(201).json(staff);
  } catch (error) {
    res.status(400).json({ message: 'Error creating staff' });
  }
});

// Update staff
router.put('/:id', protect, async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(req.params.id, req.body, { new: true });
    
    const io = req.app.get('socketio');
    io.emit('staff_change');

    res.json(staff);
  } catch (error) {
    res.status(400).json({ message: 'Error updating staff' });
  }
});

// Delete staff (Admin only)
router.delete('/:id', protect, admin, async (req, res) => {
  try {
    await Staff.findByIdAndDelete(req.params.id);

    const io = req.app.get('socketio');
    io.emit('staff_change');

    res.json({ message: 'Staff removed' });
  } catch (error) {
    res.status(400).json({ message: 'Error deleting staff' });
  }
});

// Seed staff handler
router.post('/seed', protect, admin, async (req, res) => {
  try {
    await Staff.insertMany(req.body);
    const io = req.app.get('socketio');
    io.emit('staff_change');
    res.status(201).json({ message: 'Seeded successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Seeding failed', error });
  }
});

export default router;
