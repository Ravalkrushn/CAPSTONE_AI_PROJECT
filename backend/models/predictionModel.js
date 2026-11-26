import mongoose from 'mongoose';

const predictionSchema = new mongoose.Schema(
  {
    prediction_id: {
      type: String,
      unique: true,
      index: true
    },
    prediction_type: {
      type: String,
      enum: ['WATERLOGGING', 'NLP_TRIAGE', 'ANOMALY_DETECTION'],
      default: 'WATERLOGGING',
      index: true
    },
    zone_id: {
      type: String,
      index: true
    },
    zone_name: {
      type: String,
      index: true
    },
    input_features: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    result: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    },
    risk_level: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL', 'NONE'],
      default: 'LOW',
      index: true
    },
    risk_score: {
      type: Number,
      default: 0
    },
    recommendation: {
      type: String,
      default: ''
    },
    source: {
      type: String,
      enum: ['ml_service', 'heuristic_fallback'],
      default: 'heuristic_fallback',
      index: true
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'RESOLVED', 'ARCHIVED'],
      default: 'ACTIVE'
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
    versionKey: false
  }
);

// Synchronous pre-save hook for generating prediction_id
predictionSchema.pre('save', function () {
  if (!this.prediction_id) {
    const timestamp = Date.now().toString().slice(-6);
    const random = Math.floor(1000 + Math.random() * 9000);
    this.prediction_id = `PRD-${timestamp}-${random}`;
  }
});

export const Prediction = mongoose.models.Prediction || mongoose.model('Prediction', predictionSchema);
export default Prediction;
