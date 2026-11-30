import React, { useState, useRef, useEffect } from 'react';
import { Send, MessageSquare, Search, Users } from 'lucide-react'; // [CHANGED] Paperclip removed (no upload endpoint for chat)
import { useAppDispatch, useAppSelector } from '../../store';
// [CHANGED] was setActiveChannel + sendMessage (local only, made-up channels and messages)
import { setActiveChannel, fetchChannels, fetchMessages, sendMessageApi } from '../../store/chatSlice';
import { errorMessage } from '../../api/client'; // [ADDED]
import { Badge } from '../../components/common/Badge';

// [ADDED] how often the open chat checks for new messages (the backend also pushes over STOMP at /ws,
// but polling keeps the frontend free of extra websocket libraries)
const MESSAGE_POLL_MS = 5000;
const CHANNEL_POLL_MS = 20000;

export const ClassChatView: React.FC = () => {
  const dispatch = useAppDispatch();
  const { channels, messages, activeChannelId, loadingChannels, loadingMessages, error } = useAppSelector(
    (state) => state.chat
  );
  const { currentUser } = useAppSelector((state) => state.auth);

  const [inputText, setInputText] = useState('');
  const [search, setSearch] = useState('');
  const [sending, setSending] = useState(false); // [ADDED]
  const [sendError, setSendError] = useState<string | null>(null); // [ADDED]
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeChannel = channels.find((c) => c.id === activeChannelId) || channels[0];
  const channelMessages = messages.filter((m) => m.channelId === activeChannel?.id);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [channelMessages.length]);

  // [ADDED] refresh the channel list when the page opens and every 20 s
  useEffect(() => {
    dispatch(fetchChannels());
    const t = window.setInterval(() => dispatch(fetchChannels()), CHANNEL_POLL_MS);
    return () => window.clearInterval(t);
  }, [dispatch]);

  // [ADDED] load the open channel's history, then poll it for new messages
  const activeId = activeChannel?.id;
  useEffect(() => {
    if (!activeId) return;
    dispatch(fetchMessages({ channelId: activeId }));
    const t = window.setInterval(() => dispatch(fetchMessages({ channelId: activeId, silent: true })), MESSAGE_POLL_MS);
    return () => window.clearInterval(t);
  }, [dispatch, activeId]);

  // [CHANGED] POST /classes/{classId}/chat (saved in the database, visible to the whole class)
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeChannel) return;

    setSending(true);
    setSendError(null);
    try {
      await dispatch(sendMessageApi({ channelId: activeChannel.id, content: inputText.trim() })).unwrap();
      setInputText('');
    } catch (err) {
      setSendError(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  const filteredChannels = channels.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
          Class Discussion & Direct Communication
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          One discussion room per class: teachers, students and parents of enrolled students
        </p>
      </div>

      {/* Chat Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 h-[650px]">
        {/* Left Channels List */}
        <div className="border-r border-slate-100 flex flex-col bg-slate-50/50">
          <div className="p-4 border-b border-slate-100 bg-white">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search channels..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {/* [ADDED] empty / loading state */}
            {filteredChannels.length === 0 && (
              <p className="p-4 text-xs text-slate-500">
                {loadingChannels
                  ? 'Loading channels…'
                  : search
                  ? 'No channel matches your search.'
                  : 'You are not part of any class chat yet.'}
              </p>
            )}
            {filteredChannels.map((channel) => {
              const isActive = channel.id === activeChannelId;
              return (
                <button
                  key={channel.id}
                  onClick={() => dispatch(setActiveChannel(channel.id))}
                  className={`w-full p-3.5 text-left transition-all flex items-start gap-3 ${
                    isActive ? 'bg-white shadow-sm border-l-4 border-indigo-600' : 'hover:bg-white/60'
                  }`}
                >
                  <img
                    src={channel.avatar}
                    alt={channel.name}
                    className="w-9 h-9 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {channel.name}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        {channel.lastTime}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">
                      {channel.lastMessage || 'No messages yet'}
                    </p>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="text-[10px] text-indigo-600 font-medium">
                        {channel.subject}
                      </span>
                      {/* [CHANGED] a dot means there is a message you have not opened yet */}
                      {channel.unreadCount > 0 && (
                        <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" title="New messages" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Active Chat Pane */}
        {/* [ADDED] nothing to show until a channel exists */}
        {!activeChannel ? (
          <div className="md:col-span-2 lg:col-span-3 flex flex-col items-center justify-center h-full bg-white text-center p-8">
            <MessageSquare className="w-10 h-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-600 mt-3">
              {loadingChannels ? 'Loading your class chats…' : 'No class chat available'}
            </p>
            <p className="text-xs text-slate-400 mt-1 max-w-sm">
              {error ?? 'A chat room appears here for every class you teach, attend, or that your child attends.'}
            </p>
          </div>
        ) : (
        <div className="md:col-span-2 lg:col-span-3 flex flex-col h-full bg-white">
          {/* Channel Header */}
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={activeChannel.avatar}
                alt={activeChannel.name}
                className="w-9 h-9 rounded-xl object-cover"
              />
              <div>
                <h3 className="text-sm font-bold text-slate-900 leading-tight">
                  {activeChannel.name}
                </h3>
                <p className="text-[11px] text-slate-400 flex items-center gap-1">
                  {/* [CHANGED] real member count and teacher */}
                  <Users className="w-3 h-3" />
                  {activeChannel.subject} • {activeChannel.memberCount ?? 0} members • {activeChannel.teacherName}
                </p>
              </div>
            </div>

            <Badge variant="success" size="sm" dot={true}>
              Active Channel
            </Badge>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/30">
            {/* [ADDED] */}
            {channelMessages.length === 0 && (
              <p className="text-center text-xs text-slate-400 mt-10">
                {loadingMessages ? 'Loading messages…' : 'No messages yet. Say hello to the class!'}
              </p>
            )}
            {channelMessages.map((msg) => {
              const isMine = msg.senderId === currentUser.id;
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 max-w-[85%] ${
                    isMine ? 'ml-auto flex-row-reverse' : ''
                  }`}
                >
                  <img
                    src={msg.senderAvatar}
                    alt={msg.senderName}
                    className="w-8 h-8 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-slate-800">
                        {isMine ? 'You' : msg.senderName}
                      </span>
                      <span className="text-[10px] text-slate-400 capitalize">
                        ({msg.senderRole})
                      </span>
                      <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                    </div>

                    <div
                      className={`p-3 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-sm ${
                        isMine
                          ? 'bg-indigo-600 text-white rounded-tr-none'
                          : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                      }`}
                    >
                      {msg.content}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* [ADDED] send errors, e.g. message too long */}
          {sendError && (
            <p className="px-4 pt-2 text-xs font-semibold text-rose-600">{sendError}</p>
          )}

          {/* Input Box */}
          {/* [CHANGED] the paperclip button was removed: it only showed an alert and the backend has no chat upload */}
          <form
            onSubmit={handleSend}
            className="p-3 border-t border-slate-100 flex items-center gap-2 bg-white"
          >
            <input
              type="text"
              placeholder={`Message #${activeChannel.name}...`}
              value={inputText}
              maxLength={1000} // [ADDED] same limit as the backend
              onChange={(e) => setInputText(e.target.value)}
              className="flex-1 text-xs sm:text-sm px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:bg-white"
            />
            <button
              type="submit"
              disabled={sending || !inputText.trim()} // [ADDED]
              className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl shadow-md shadow-indigo-600/20 transition-all"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
        )}
      </div>
    </div>
  );
};
