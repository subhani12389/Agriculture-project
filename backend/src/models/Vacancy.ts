import mongoose, { Schema, Document } from 'mongoose';

export interface IVacancy extends Document {
  project: mongoose.Types.ObjectId;
  roleName: string;
  requiredSkills: string[];
  experienceLevel: string;
  location: string;
  budget: string;
  auditionDetails: string;
  deadline: string;
  status: 'open' | 'closed';
  createdAt: Date;
}

const VacancySchema: Schema = new Schema(
  {
    project: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    roleName: { type: String, required: true },
    requiredSkills: [{ type: String }],
    experienceLevel: { type: String, default: 'Intermediate' },
    location: { type: String, default: 'Mumbai' },
    budget: { type: String, default: 'Competitive' },
    auditionDetails: { type: String, default: '' },
    deadline: { type: String, required: true },
    status: { type: String, enum: ['open', 'closed'], default: 'open' }
  },
  { timestamps: true }
);

export default mongoose.models.Vacancy || mongoose.model<IVacancy>('Vacancy', VacancySchema);
