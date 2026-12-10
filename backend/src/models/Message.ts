import mongoose, { type Model, Schema } from 'mongoose';
import type {
  IMessageDocument,
  IMessagePublic,
} from '../interfaces/message.interface';

const messageSchema = new Schema<IMessageDocument>(
  {
    sender: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    receiver: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['text', 'call'],
      default: 'text',
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    callInfo: {
      callType: {
        type: String,
        enum: ['audio', 'video'],
      },
      status: {
        type: String,
        enum: ['completed', 'missed', 'rejected'],
      },
      durationSeconds: {
        type: Number,
      },
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

messageSchema.index({ sender: 1, receiver: 1, createdAt: 1 });

messageSchema.methods.toPublicJSON = function (): IMessagePublic {
  return {
    id: String(this._id),
    senderId: String(this.sender),
    receiverId: String(this.receiver),
    type: this.type ?? 'text',
    content: this.content,
    ...(this.callInfo?.callType ? { callInfo: this.callInfo } : {}),
    read: this.read,
    createdAt: this.createdAt,
  };
};

export const Message: Model<IMessageDocument> =
  (mongoose.models.Message as Model<IMessageDocument>) ||
  mongoose.model<IMessageDocument>('Message', messageSchema);
