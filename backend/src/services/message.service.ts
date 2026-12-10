import { HTTP_STATUS } from '../constants/httpStatus';
import { MESSAGE_MESSAGES } from '../constants/messages';
import type {
  ICallInfo,
  IMessagePublic,
} from '../interfaces/message.interface';
import { AppError } from '../middleware/error.middleware';
import { Message } from '../models/Message';

export async function createMessage(
  senderId: string,
  receiverId: string,
  content: string
): Promise<IMessagePublic> {
  const trimmed = content?.trim();
  if (!trimmed) {
    throw new AppError(
      MESSAGE_MESSAGES.CONTENT_REQUIRED,
      HTTP_STATUS.BAD_REQUEST
    );
  }

  const message = await Message.create({
    sender: senderId,
    receiver: receiverId,
    type: 'text',
    content: trimmed,
  });

  return message.toPublicJSON();
}

export async function createCallLogMessage(
  callerId: string,
  receiverId: string,
  callInfo: ICallInfo
): Promise<IMessagePublic> {
  const label =
    callInfo.status === 'completed'
      ? `${callInfo.callType === 'video' ? 'Video' : 'Audio'} call`
      : callInfo.status === 'rejected'
        ? `Declined ${callInfo.callType} call`
        : `Missed ${callInfo.callType} call`;

  const message = await Message.create({
    sender: callerId,
    receiver: receiverId,
    type: 'call',
    content: label,
    callInfo,
  });

  return message.toPublicJSON();
}

export async function getMessageHistory(
  userId: string,
  otherUserId: string
): Promise<IMessagePublic[]> {
  const messages = await Message.find({
    $or: [
      { sender: userId, receiver: otherUserId },
      { sender: otherUserId, receiver: userId },
    ],
  })
    .sort({ createdAt: 1 })
    .limit(200);

  await Message.updateMany(
    { sender: otherUserId, receiver: userId, read: false },
    { $set: { read: true } }
  );

  return messages.map((msg) => msg.toPublicJSON());
}
