import mongoose from 'mongoose';

const dealSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Deal title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Deal description is required'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['cloud', 'marketing', 'analytics', 'productivity', 'design', 'development', 'other'],
      index: true,
    },
    partnerName: {
      type: String,
      required: [true, 'Partner name is required'],
    },
    partnerLogo: {
      type: String,
      default: null,
    },
    partnerInfo: {
      type: String,
      default: '',
    },
    isLocked: {
      type: Boolean,
      default: false,
      index: true,
    },
    eligibilityConditions: {
      type: String,
      default: '',
    },
    discountValue: {
      type: String,
      default: '',
    },
    validUntil: {
      type: Date,
      default: null,
    },
    claimCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

dealSchema.index({ category: 1, isLocked: 1 });

export default mongoose.model('Deal', dealSchema);
