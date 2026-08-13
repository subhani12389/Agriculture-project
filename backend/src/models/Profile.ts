import mongoose, { Schema, Document } from 'mongoose';

export interface IProfile extends Document {
  user: mongoose.Types.ObjectId;
  roles: string[];
  bio: string;
  skills: string[];
  experienceLevel: string;
  location: string;
  languages: string[];
  socialLinks: {
    imdb?: string;
    instagram?: string;
    youtube?: string;
    linkedin?: string;
  };
  contactPhone?: string;
  contactEmail?: string;
  isPhonePrivate: boolean;
  isEmailPrivate: boolean;
  verificationStatus: 'unverified' | 'verified' | 'featured';
  featured: boolean;
  qrCodeUrl?: string;
  createdAt: Date;
}

const ProfileSchema: Schema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    roles: [{ type: String, required: true }],
    bio: { type: String, default: '' },
    skills: [{ type: String }],
    experienceLevel: { type: String, default: '1-3 Years' },
    location: { type: String, default: 'Mumbai, MH' },
    languages: [{ type: String }],
    socialLinks: {
      imdb: { type: String, default: '' },
      instagram: { type: String, default: '' },
      youtube: { type: String, default: '' },
      linkedin: { type: String, default: '' }
    },
    contactPhone: { type: String, default: '' },
    contactEmail: { type: String, default: '' },
    isPhonePrivate: { type: Boolean, default: true },
    isEmailPrivate: { type: Boolean, default: false },
    verificationStatus: { 
      type: String, 
      enum: ['unverified', 'verified', 'featured'], 
      default: 'unverified' 
    },
    featured: { type: Boolean, default: false },
    qrCodeUrl: { type: String, default: '' }
  },
  { timestamps: true }
);

export default mongoose.models.Profile || mongoose.model<IProfile>('Profile', ProfileSchema);
