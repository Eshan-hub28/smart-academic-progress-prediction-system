import express from 'express';
import Student from '../models/Student.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// Get all students (accessible by staff/admin)
router.get('/', protect, async (req, res) => {
  try {
    const students = await Student.find({});
    res.json(students);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching students' });
  }
});

// Create student (Admin only example, or staff depending on requirements)
router.post('/', protect, async (req, res) => {
  try {
    const student = await Student.create(req.body);
    
    // Broadcast the updated list via socket.io
    const io = req.app.get('socketio');
    io.emit('students_change');

    res.status(201).json(student);
  } catch (error) {
    res.status(400).json({ message: 'Error creating student' });
  }
});

// Update student
router.put('/:id', protect, async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, { new: true });
    
    const io = req.app.get('socketio');
    io.emit('students_change');

    res.json(student);
  } catch (error) {
    res.status(400).json({ message: 'Error updating student' });
  }
});

// Delete student
router.delete('/:id', protect, async (req, res) => {
  // optionally restrict delete to admin: protect, admin
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized to delete' });
  }
  
  try {
    await Student.findByIdAndDelete(req.params.id);

    const io = req.app.get('socketio');
    io.emit('students_change');

    res.json({ message: 'Student removed' });
  } catch (error) {
    res.status(400).json({ message: 'Error deleting student' });
  }
});

// Seed students handler
router.post('/seed', protect, admin, async (req, res) => {
  try {
    await Student.insertMany(req.body);
    const io = req.app.get('socketio');
    io.emit('students_change');
    res.status(201).json({ message: 'Seeded successfully' });
  } catch (error) {
    res.status(400).json({ message: 'Seeding failed', error });
  }
});

export default router;
