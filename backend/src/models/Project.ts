import mongoose, { Schema, Document } from 'mongoose';

export interface IProject extends Document {
  createdBy: mongoose.Types.ObjectId;
  title: string;
  projectType: 'movie' | 'web_series' | 'short_film' | 'commercial' | 'theatre' | 'music_video';
  synopsis: string;
  posterUrl: string;
  bannerUrl?: string;
  location: string;
  status: 'casting' | 'in_production' | 'completed';
  budgetRange: string;
  featured: boolean;
  createdAt: Date;
}

const ProjectSchema: Schema = new Schema(
  {
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    projectType: { 
      type: String, 
      enum: ['movie', 'web_series', 'short_film', 'commercial', 'theatre', 'music_video'], 
      required: true 
    },
    synopsis: { type: String, required: true },
    posterUrl: { type: String, required: true },
    bannerUrl: { type: String, default: '' },
    location: { type: String, required: true },
    status: { 
      type: String, 
      enum: ['casting', 'in_production', 'completed'], 
      default: 'casting' 
    },
    budgetRange: { type: String, default: '₹10L - ₹50L' },
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.models.Project || mongoose.model<IProject>('Project', ProjectSchema);
