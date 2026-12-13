import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
    savedEvents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Event' }]
  },
  { timestamps: true }
);

export const User = mongoose.model('User', userSchema);
