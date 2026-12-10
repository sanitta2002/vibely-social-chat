export type MessageType = 'text' | 'call';
export type CallLogStatus = 'completed' | 'missed' | 'rejected';

export interface CallInfo {
  callType: 'audio' | 'video';
  status: CallLogStatus;
  durationSeconds?: number;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  receiverId: string;
  type?: MessageType;
  content: string;
  callInfo?: CallInfo;
  read: boolean;
  createdAt: string;
}
