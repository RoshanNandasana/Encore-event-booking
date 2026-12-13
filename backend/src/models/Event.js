import mongoose from 'mongoose';
import { CATEGORIES } from '../config/constants.js';

const eventSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    name: { type: String, required: true },
    venue: { type: String, required: true },
    city: { type: String, required: true },
    category: { type: String, enum: CATEGORIES, required: true },
    startsAt: { type: Date, required: true },
    pricePaise: { type: Number, required: true, min: 0 },
    capacity: { type: Number, required: true, min: 0 },
    availableSeats: { type: Number, required: true, min: 0 },
    description: { type: String, default: '' },
    imageUrl: { type: String, default: '' },
    searchText: { type: String, required: true },
    seatOperationKeys: { type: [String], default: [], select: false },
    revision: { type: Number, default: 0 },
    isDeleted: { type: Boolean, default: false }
  },
  { timestamps: true }
);

eventSchema.index({ isDeleted: 1, startsAt: 1 });
eventSchema.index({ isDeleted: 1, category: 1, pricePaise: 1 });

export const Event = mongoose.model('Event', eventSchema);
