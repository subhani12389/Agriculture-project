import mongoose, { Schema, Document } from 'mongoose';

export interface IMessage extends Document {
  conversationId: string;
  sender: mongoose.Types.ObjectId;
  recipient: mongoose.Types.ObjectId;
  project?: mongoose.Types.ObjectId;
  vacancy?: mongoose.Types.ObjectId;
  text: string;
  attachments?: string[];
  isRead: boolean;
  createdAt: Date;
}

const MessageSchema: Schema = new Schema(
  {
    conversationId: { type: String, required: true, index: true },
    sender: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    project: { type: Schema.Types.ObjectId, ref: 'Project' },
    vacancy: { type: Schema.Types.ObjectId, ref: 'Vacancy' },
    text: { type: String, required: true },
    attachments: [{ type: String }],
    isRead: { type: Boolean, default: false }
  },
  { timestamps: true }
);

export default mongoose.models.Message || mongoose.model<IMessage>('Message', MessageSchema);
