import mongoose from 'mongoose';

const staffSchema = new mongoose.Schema({
  // flexible
}, { strict: false, timestamps: true });

export default mongoose.model('Staff', staffSchema);
