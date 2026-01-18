import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Message } from '@/lib/glockConfig';

interface ChatMessageProps {
  message: Message;
  isAssistant: boolean;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isAssistant }) => {
  return (
    <div
      className={`flex gap-3 mb-4 animate-in fade-in duration-300 ${
        isAssistant ? 'justify-start' : 'justify-end'
      }`}
    >
      {isAssistant && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
          G
        </div>
      )}

      <div
        className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg text-sm leading-relaxed ${
          isAssistant
            ? 'bg-muted text-muted-foreground'
            : 'bg-blue-600 text-white'
        }`}
      >
        <p className="whitespace-pre-wrap break-words">{message.text}</p>
        <p
          className={`text-xs mt-1 ${
            isAssistant ? 'text-muted-foreground/60' : 'text-blue-100'
          }`}
        >
          {formatDistanceToNow(message.timestamp, { addSuffix: true })}
        </p>
      </div>
    </div>
  );
};

export default ChatMessage;
