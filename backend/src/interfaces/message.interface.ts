import type { Document, Types } from 'mongoose';

export type MessageType = 'text' | 'call';
export type CallLogStatus = 'completed' | 'missed' | 'rejected';

export interface ICallInfo {
  callType: 'audio' | 'video';
  status: CallLogStatus;
  durationSeconds?: number;
}

export interface IMessagePublic {
  id: string;
  senderId: string;
  receiverId: string;
  type: MessageType;
  content: string;
  callInfo?: ICallInfo;
  read: boolean;
  createdAt: Date;
}

export interface IMessageDocument extends Document {
  sender: Types.ObjectId;
  receiver: Types.ObjectId;
  type: MessageType;
  content: string;
  callInfo?: ICallInfo;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
  toPublicJSON(): IMessagePublic;
}
