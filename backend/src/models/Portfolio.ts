import mongoose, { Schema, Document } from 'mongoose';

export interface IPortfolio extends Document {
  user: mongoose.Types.ObjectId;
  title: string;
  type: 'image' | 'video' | 'youtube' | 'pdf' | 'resume';
  url: string;
  thumbnailUrl?: string;
  description?: string;
  featured: boolean;
  createdAt: Date;
}

const PortfolioSchema: Schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    type: { 
      type: String, 
      enum: ['image', 'video', 'youtube', 'pdf', 'resume'], 
      required: true 
    },
    url: { type: String, required: true },
    thumbnailUrl: { type: String, default: '' },
    description: { type: String, default: '' },
    featured: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.models.Portfolio || mongoose.model<IPortfolio>('Portfolio', PortfolioSchema);
