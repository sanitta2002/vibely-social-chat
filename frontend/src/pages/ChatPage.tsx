import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CallRoom,
  WibeChatProvider,
  useCallToken,
} from '@wibechat/react';
import {
  MessageCircle,
  Phone,
  PhoneCall,
  PhoneMissed,
  PhoneOff,
  Search,
  Send,
  Video,
} from 'lucide-react';
import { io, type Socket } from 'socket.io-client';
import { Navbar } from '../components/Navbar';
import { Avatar } from '../components/ui/Avatar';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getMessageHistory } from '../services/message.service';
import * as userService from '../services/user.service';
import type { ChatMessage } from '../types/message.types';
import type { UserProfile } from '../types/user.types';
import { getStoredTokens } from '../utils/token';

type CallType = 'audio' | 'video';

interface IncomingCall {
  callerId: string;
  room: string;
  callType: CallType;
  caller: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
}

interface OutgoingCall {
  receiverId: string;
  receiverName: string;
  receiverAvatar?: string;
  room: string;
  callType: CallType;
}

interface ActiveCallSession {
  peerId: string;
  room: string;
  callType: CallType;
  token: string;
}

const RAW_SOCKET_URL =
  import.meta.env.VITE_SOCKET_URL ||
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000';
const SOCKET_URL = RAW_SOCKET_URL.replace(/\/api\/?$/, '');

function WibeCallConnector({
  room,
  identity,
  callType,
  onReady,
  onError,
}: {
  room: string;
  identity: string;
  callType: CallType;
  onReady: (token: string, callType: CallType) => void;
  onError: (msg: string) => void;
}) {
  const { generateToken } = useCallToken();

  useEffect(() => {
    let cancelled = false;
    generateToken({ room, identity })
      .then((token) => {
        if (!cancelled) {
          onReady(token, callType);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          onError(
            err instanceof Error ? err.message : 'Failed to connect call.'
          );
        }
      });

    return () => {
      cancelled = true;
    };
  }, [room, identity, callType]);

  return null;
}

export function ChatPage() {
  const { user } = useAuth();
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const targetUsername = searchParams.get('to');

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [text, setText] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const [incomingCall, setIncomingCall] = useState<IncomingCall | null>(null);
  const [outgoingCall, setOutgoingCall] = useState<OutgoingCall | null>(null);
  const [pendingJoin, setPendingJoin] = useState<{
    peerId: string;
    room: string;
    callType: CallType;
  } | null>(null);
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);

  const socketRef = useRef<Socket | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const wibeApiKey = import.meta.env.VITE_WIBECHAT_API_KEY?.trim();
  const hasWibeKey = Boolean(
    wibeApiKey && wibeApiKey !== 'wb_chat_your_api_key_here'
  );

  useEffect(() => {
    userService
      .discoverUsers({})
      .then((list) => {
        setUsers(list);
        if (targetUsername) {
          const match = list.find((u) => u.username === targetUsername);
          if (match) {
            setSelectedUser(match);
            return;
          }
        }
        if (list.length > 0 && !selectedUser) {
          setSelectedUser(list[0] ?? null);
        }
      })
      .catch((err) => {
        toast.error(
          err instanceof Error ? err.message : 'Failed to load contacts.'
        );
      });
  }, [targetUsername]);

  useEffect(() => {
    const { accessToken } = getStoredTokens();
    if (!accessToken) return;

    const socket = io(SOCKET_URL, {
  auth: { token: accessToken },
  transports: ['websocket'],
});
    socketRef.current = socket;

    socket.on(
      'user:status',
      (payload: { userId: string; isOnline: boolean; lastSeen?: string }) => {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === payload.userId
              ? {
                  ...u,
                  isOnline: payload.isOnline,
                  lastSeen: payload.lastSeen ?? u.lastSeen,
                }
              : u
          )
        );
        setSelectedUser((prev) =>
          prev && prev.id === payload.userId
            ? { ...prev, isOnline: payload.isOnline }
            : prev
        );
      }
    );

    socket.on('message:receive', (msg: ChatMessage) => {
      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev;
        return [...prev, msg];
      });
    });

    socket.on('typing:start', (payload: { userId: string }) => {
      setSelectedUser((current) => {
        if (current && current.id === payload.userId) setIsTyping(true);
        return current;
      });
    });

    socket.on('typing:stop', (payload: { userId: string }) => {
      setSelectedUser((current) => {
        if (current && current.id === payload.userId) setIsTyping(false);
        return current;
      });
    });

    socket.on('call:incoming', (payload: IncomingCall) => {
      setIncomingCall(payload);
    });

    socket.on(
      'call:accepted',
      (payload: { room: string; callType: CallType }) => {
        setOutgoingCall((current) => {
          if (current) {
            setPendingJoin({
              peerId: current.receiverId,
              room: payload.room,
              callType: payload.callType,
            });
          }
          return null;
        });
      }
    );

    socket.on('call:rejected', () => {
      setOutgoingCall(null);
      toast.info('Call was declined.');
    });

    socket.on('call:ended', () => {
      setIncomingCall(null);
      setOutgoingCall(null);
      setPendingJoin(null);
      setActiveCall(null);
      toast.info('Call ended.');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!selectedUser) return;
    setLoadingMessages(true);
    setIsTyping(false);

    getMessageHistory(selectedUser.id)
      .then((history) => setMessages(history))
      .catch(() => toast.error('Failed to load message history.'))
      .finally(() => setLoadingMessages(false));
  }, [selectedUser?.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const filteredUsers = useMemo(() => {
    if (!search.trim()) return users;
    const q = search.toLowerCase();
    return users.filter(
      (u) =>
        u.displayName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q)
    );
  }, [users, search]);

  const visibleMessages = useMemo(() => {
    if (!selectedUser || !user) return [];
    return messages.filter(
      (m) =>
        (m.senderId === user.id && m.receiverId === selectedUser.id) ||
        (m.senderId === selectedUser.id && m.receiverId === user.id)
    );
  }, [messages, selectedUser, user]);

  const callRoomName = useMemo(() => {
    if (!selectedUser || !user?.username) return 'general';
    return `dm-${[user.username, selectedUser.username].sort().join('-')}`;
  }, [selectedUser, user?.username]);

  function handleTyping(value: string) {
    setText(value);
    if (!socketRef.current || !selectedUser) return;

    socketRef.current.emit('typing:start', { receiverId: selectedUser.id });
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socketRef.current?.emit('typing:stop', { receiverId: selectedUser.id });
    }, 1000);
  }

  function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() || !selectedUser || !socketRef.current) return;

    socketRef.current.emit('message:send', {
      receiverId: selectedUser.id,
      content: text.trim(),
    });
    socketRef.current.emit('typing:stop', { receiverId: selectedUser.id });
    setText('');
  }

  function startCall(callType: CallType) {
    if (!selectedUser || !user || !socketRef.current) return;
    if (!hasWibeKey) {
      toast.error('Add VITE_WIBECHAT_API_KEY in frontend/.env to place calls.');
      return;
    }

    socketRef.current.emit('call:initiate', {
      receiverId: selectedUser.id,
      room: callRoomName,
      callType,
      caller: {
        id: user.id,
        username: user.username,
        displayName: user.displayName,
        avatar: user.avatar,
      },
    });

    setOutgoingCall({
      receiverId: selectedUser.id,
      receiverName: selectedUser.displayName,
      receiverAvatar: selectedUser.avatar,
      room: callRoomName,
      callType,
    });
  }

  function cancelOutgoingCall() {
    if (outgoingCall && socketRef.current) {
      socketRef.current.emit('call:end', { peerId: outgoingCall.receiverId });
    }
    setOutgoingCall(null);
  }

  function acceptIncomingCall() {
    if (!incomingCall || !socketRef.current) return;

    socketRef.current.emit('call:accept', {
      callerId: incomingCall.callerId,
      room: incomingCall.room,
      callType: incomingCall.callType,
    });

    setPendingJoin({
      peerId: incomingCall.callerId,
      room: incomingCall.room,
      callType: incomingCall.callType,
    });
    setIncomingCall(null);
  }

  function rejectIncomingCall() {
    if (incomingCall && socketRef.current) {
      socketRef.current.emit('call:reject', {
        callerId: incomingCall.callerId,
      });
    }
    setIncomingCall(null);
  }

  function handleEndCall() {
    if (activeCall && socketRef.current) {
      socketRef.current.emit('call:end', { peerId: activeCall.peerId });
    }
    setActiveCall(null);
    setPendingJoin(null);
  }

  return (
    <div className="flex h-screen flex-col bg-slate-950 text-slate-100">
      <Navbar />

      {pendingJoin && hasWibeKey && user && (
        <WibeChatProvider
          apiKey={wibeApiKey!}
          colorScheme="dark"
          theme={{ colorPrimary: '#7c3aed' }}
        >
          <WibeCallConnector
            room={pendingJoin.room}
            identity={user.username}
            callType={pendingJoin.callType}
            onReady={(token, callType) => {
              setActiveCall({
                peerId: pendingJoin.peerId,
                room: pendingJoin.room,
                callType,
                token,
              });
              setPendingJoin(null);
            }}
            onError={(msg) => {
              toast.error(msg);
              setPendingJoin(null);
            }}
          />
        </WibeChatProvider>
      )}

      {incomingCall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-slate-800 bg-slate-900 p-6 text-center shadow-2xl">
            <div className="mx-auto mb-3 flex justify-center">
              <Avatar
                src={incomingCall.caller.avatar}
                alt={incomingCall.caller.displayName}
                size="lg"
                isOnline
              />
            </div>
            <h3 className="text-lg font-semibold text-white">
              {incomingCall.caller.displayName}
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Incoming {incomingCall.callType} call...
            </p>

            <div className="mt-6 flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={rejectIncomingCall}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
              >
                <PhoneOff className="h-4 w-4" />
                Reject
              </button>
              <button
                type="button"
                onClick={acceptIncomingCall}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
              >
                <PhoneCall className="h-4 w-4" />
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {outgoingCall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-3xl border border-slate-800 bg-slate-900 p-6 text-center shadow-2xl">
            <div className="mx-auto mb-3 flex justify-center">
              <Avatar
                src={outgoingCall.receiverAvatar}
                alt={outgoingCall.receiverName}
                size="lg"
                isOnline
              />
            </div>
            <h3 className="text-lg font-semibold text-white">
              {outgoingCall.receiverName}
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Calling ({outgoingCall.callType})...
            </p>

            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={cancelOutgoingCall}
                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
              >
                <PhoneOff className="h-4 w-4" />
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto flex w-full max-w-6xl flex-1 overflow-hidden px-4 py-4">
        <div className="flex w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/40">
          <aside className="flex w-72 shrink-0 flex-col border-r border-slate-800/80 bg-slate-950/50">
            <div className="border-b border-slate-800/80 p-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search people..."
                  className="w-full rounded-xl border border-slate-800 bg-slate-900 py-2 pl-9 pr-3 text-sm text-white placeholder-slate-500 outline-none focus:border-violet-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {filteredUsers.length === 0 ? (
                <p className="p-4 text-center text-xs text-slate-500">
                  No users found.
                </p>
              ) : (
                filteredUsers.map((person) => {
                  const active = selectedUser?.id === person.id;
                  return (
                    <button
                      key={person.id}
                      type="button"
                      onClick={() => setSelectedUser(person)}
                      className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                        active
                          ? 'bg-violet-500/15 text-white'
                          : 'text-slate-300 hover:bg-slate-900'
                      }`}
                    >
                      <Avatar
                        src={person.avatar}
                        alt={person.displayName}
                        size="sm"
                        isOnline={person.isOnline}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {person.displayName}
                        </p>
                        <p className="truncate text-xs text-slate-400">
                          {person.isOnline ? 'Online' : 'Offline'}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          <section className="flex flex-1 flex-col">
            {!selectedUser ? (
              <div className="flex flex-1 flex-col items-center justify-center text-slate-500">
                <MessageCircle className="mb-3 h-10 w-10 opacity-40" />
                <p className="text-sm">Select a person to start chatting</p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={selectedUser.avatar}
                      alt={selectedUser.displayName}
                      size="sm"
                      isOnline={selectedUser.isOnline}
                    />
                    <div>
                      <h2 className="text-sm font-semibold text-white">
                        {selectedUser.displayName}
                      </h2>
                      <p className="text-xs text-slate-400">
                        {isTyping
                          ? 'Typing...'
                          : selectedUser.isOnline
                            ? 'Online'
                            : 'Offline'}
                      </p>
                    </div>
                  </div>

                  {!activeCall && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => startCall('audio')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600/20 px-3 py-2 text-xs font-medium text-emerald-300 transition hover:bg-emerald-600/30"
                      >
                        <Phone className="h-3.5 w-3.5" />
                        Audio
                      </button>
                      <button
                        type="button"
                        onClick={() => startCall('video')}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600/20 px-3 py-2 text-xs font-medium text-pink-300 transition hover:bg-pink-600/30"
                      >
                        <Video className="h-3.5 w-3.5" />
                        Video
                      </button>
                    </div>
                  )}
                </div>

                {activeCall && hasWibeKey ? (
                  <div className="flex-1 overflow-hidden">
                    <WibeChatProvider
                      apiKey={wibeApiKey!}
                      colorScheme="dark"
                      theme={{ colorPrimary: '#7c3aed' }}
                    >
                      <CallRoom
                        token={activeCall.token}
                        video={activeCall.callType === 'video'}
                        audio
                        style={{ height: '100%' }}
                        onLeave={handleEndCall}
                      />
                    </WibeChatProvider>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 space-y-3 overflow-y-auto p-5">
                      {loadingMessages ? (
                        <p className="text-center text-xs text-slate-500">
                          Loading messages...
                        </p>
                      ) : visibleMessages.length === 0 ? (
                        <p className="pt-10 text-center text-sm text-slate-500">
                          No messages yet. Say hi to {selectedUser.displayName}!
                        </p>
                      ) : (
                        visibleMessages.map((msg) => {
                          const isMine = msg.senderId === user?.id;

                          if (msg.type === 'call' && msg.callInfo) {
                            const { callType, status, durationSeconds } =
                              msg.callInfo;
                            const isMissedOrRejected =
                              status === 'missed' || status === 'rejected';
                            const mins = durationSeconds
                              ? Math.floor(durationSeconds / 60)
                              : 0;
                            const secs = durationSeconds
                              ? durationSeconds % 60
                              : 0;
                            const durationLabel = durationSeconds
                              ? mins > 0
                                ? `${mins}m ${secs}s`
                                : `${secs}s`
                              : null;

                            return (
                              <div
                                key={msg.id}
                                className={`flex ${
                                  isMine ? 'justify-end' : 'justify-start'
                                }`}
                              >
                                <div
                                  className={`flex items-center gap-3 rounded-2xl border px-4 py-2.5 text-sm ${
                                    isMissedOrRejected
                                      ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                                      : 'border-slate-700/80 bg-slate-800/80 text-slate-100'
                                  }`}
                                >
                                  <span
                                    className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                                      isMissedOrRejected
                                        ? 'bg-rose-500/20 text-rose-400'
                                        : 'bg-emerald-500/20 text-emerald-400'
                                    }`}
                                  >
                                    {isMissedOrRejected ? (
                                      <PhoneMissed className="h-4 w-4" />
                                    ) : callType === 'video' ? (
                                      <Video className="h-4 w-4" />
                                    ) : (
                                      <Phone className="h-4 w-4" />
                                    )}
                                  </span>
                                  <div>
                                    <p className="font-medium">
                                      {isMine ? 'Outgoing' : 'Incoming'}{' '}
                                      {callType} call
                                    </p>
                                    <p className="text-xs text-slate-400">
                                      {status === 'completed' && durationLabel
                                        ? durationLabel
                                        : status === 'rejected'
                                          ? 'Declined'
                                          : 'No answer'}{' '}
                                      ·{' '}
                                      {new Date(
                                        msg.createdAt
                                      ).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                      })}
                                    </p>
                                  </div>
                                </div>
                              </div>
                            );
                          }

                          return (
                            <div
                              key={msg.id}
                              className={`flex ${
                                isMine ? 'justify-end' : 'justify-start'
                              }`}
                            >
                              <div
                                className={`max-w-xs rounded-2xl px-4 py-2.5 text-sm sm:max-w-md ${
                                  isMine
                                    ? 'bg-gradient-to-r from-violet-600 to-pink-600 text-white'
                                    : 'bg-slate-800 text-slate-100'
                                }`}
                              >
                                <p>{msg.content}</p>
                                <p
                                  className={`mt-1 text-[10px] ${
                                    isMine
                                      ? 'text-violet-200/80'
                                      : 'text-slate-400'
                                  }`}
                                >
                                  {new Date(msg.createdAt).toLocaleTimeString(
                                    [],
                                    { hour: '2-digit', minute: '2-digit' }
                                  )}
                                </p>
                              </div>
                            </div>
                          );
                        })
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    <form
                      onSubmit={handleSend}
                      className="flex items-center gap-2 border-t border-slate-800/80 p-3"
                    >
                      <input
                        type="text"
                        value={text}
                        onChange={(e) => handleTyping(e.target.value)}
                        placeholder={`Message ${selectedUser.displayName}...`}
                        className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-violet-500"
                      />
                      <button
                        type="submit"
                        disabled={!text.trim()}
                        className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-r from-violet-600 to-pink-600 text-white transition hover:opacity-95 disabled:opacity-40"
                      >
                        <Send className="h-4 w-4" />
                      </button>
                    </form>
                  </>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default ChatPage;
