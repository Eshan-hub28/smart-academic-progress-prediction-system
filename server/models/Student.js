import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema({
  // Allows pushing any field safely while retaining timestamps
}, { strict: false, timestamps: true });

export default mongoose.model('Student', studentSchema);
