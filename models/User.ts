import mongoose, { Schema, Document, models, Model } from 'mongoose';

export interface IOtpMessage {
  token: string;
  messageType: 'login' | 'withdrawal' | 'password_reset';
  isExpired: boolean;
}

export interface IUser extends Document {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  blockchainAddress?: string;
  otpMessages?: IOtpMessage[];
  groupMembers?: mongoose.Types.ObjectId[];
}

const otpMessageSchema = new Schema<IOtpMessage>({
  token: { type: String, required: true },
  messageType: { type: String, enum: ['login', 'withdrawal', 'password_reset'], required: true },
  isExpired: { type: Boolean, default: false },
});

const userSchema = new Schema<IUser>({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  blockchainAddress: { type: String, select: false },
  otpMessages: { type: [otpMessageSchema], select: false },
  groupMembers: [{
    type: Schema.Types.ObjectId,
    ref: 'Group'
  }],
}, { timestamps: true });

const User: Model<IUser> = models.User || mongoose.model<IUser>('User', userSchema);

export default User;