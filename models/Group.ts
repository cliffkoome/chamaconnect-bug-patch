import mongoose, { Schema, Document, models, Model } from 'mongoose';

export interface IMember {
  userId: mongoose.Types.ObjectId;
  role: 'admin' | 'member';
}

export interface IGroup extends Document {
  name: string;
  description: string;
  blockchainAddress: string;
  members: IMember[];
  settings: {
    destinationPaybill: number;
  };
}

const memberSchema = new Schema<IMember>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['admin', 'member'], default: 'member' },
});

const groupSchema = new Schema<IGroup>({
  name: { type: String, required: true },
  description: { type: String, required: true },
  blockchainAddress: { type: String, required: true },
  members: [memberSchema],
  settings: {
    destinationPaybill: { type: Number },
  },
}, { timestamps: true });

const Group: Model<IGroup> = models.Group || mongoose.model<IGroup>('Group', groupSchema);

export default Group;