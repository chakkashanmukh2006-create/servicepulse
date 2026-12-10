import mongoose from 'mongoose';

const checkLogSchema = new mongoose.Schema(
  {
    serviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
      index: true,
    },
    status: {
      type: String,
      enum: ['UP', 'DEGRADED', 'DOWN'],
      required: true,
    },
    statusCode: {
      type: Number,
      default: null,
    },
    latencyMs: {
      type: Number,
      required: true,
    },
    errorMessage: {
      type: String,
      default: null,
    },
    checkedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

checkLogSchema.index({ serviceId: 1, checkedAt: -1 });

export const CheckLog = mongoose.model('CheckLog', checkLogSchema);
