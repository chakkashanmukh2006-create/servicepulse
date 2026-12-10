import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    url: {
      type: String,
      required: true,
      trim: true,
    },
    method: {
      type: String,
      enum: ['GET', 'HEAD'],
      default: 'GET',
    },
    expectedStatus: {
      type: Number,
      default: 200,
      min: 100,
      max: 599,
    },
    timeoutMs: {
      type: Number,
      default: 3000,
      min: 500,
      max: 10000,
    },
    status: {
      type: String,
      enum: ['PENDING', 'UP', 'DEGRADED', 'DOWN'],
      default: 'PENDING',
    },
    lastStatusCode: {
      type: Number,
      default: null,
    },
    lastLatencyMs: {
      type: Number,
      default: null,
    },
    lastError: {
      type: String,
      default: null,
    },
    lastCheckedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export const Service = mongoose.model('Service', serviceSchema);
