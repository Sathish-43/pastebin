import mongoose from 'mongoose';

const PasteSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,
  },
  ttl_seconds: {
    type: Number,
    default: null,
  },
  max_views: {
    type: Number,
    default: null,
  },
  view_count: {
    type: Number,
    default: 0,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  expires_at: {
    type: Date,
    default: null,
  },
});

// Add TTL index for automatic deletion
PasteSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0, sparse: true });

export default mongoose.models.Paste || mongoose.model('Paste', PasteSchema);
