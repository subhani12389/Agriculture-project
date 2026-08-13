import mongoose, { Schema, Document } from 'mongoose';

export interface IApplication extends Document {
  vacancy: mongoose.Types.ObjectId;
  project: mongoose.Types.ObjectId;
  talentUser: mongoose.Types.ObjectId;
  coverMessage: string;
  auditionVideoUrl?: string;
  portfolioHighlights?: string[];
  status: 'pending' | 'shortlisted' | 'rejected' | 'selected';
  appliedAt: Date;
}

const ApplicationSchema: Schema = new Schema(
  {
    vacancy: { type: Schema.Types.ObjectId, ref: 'Vacancy', required: true },
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    talentUser: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    coverMessage: { type: String, required: true },
    auditionVideoUrl: { type: String, default: '' },
    portfolioHighlights: [{ type: String }],
    status: { 
      type: String, 
      enum: ['pending', 'shortlisted', 'rejected', 'selected'], 
      default: 'pending' 
    },
    appliedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

// Prevent duplicate applications
ApplicationSchema.index({ vacancy: 1, talentUser: 1 }, { unique: true });

export default mongoose.models.Application || mongoose.model<IApplication>('Application', ApplicationSchema);
