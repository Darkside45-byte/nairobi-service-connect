import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Zap, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import ChatMessage from './ChatMessage';
import { GLOCK_CONFIG, Message } from '@/lib/glockConfig';

interface AIChatProps {
  isOpen: boolean;
  onClose: () => void;
  onSendMessage: (message: string) => Promise<string>;
}

export const AIChat: React.FC<AIChatProps> = ({ isOpen, onClose, onSendMessage }) => {
  const [messages, setMessages] = useState<Message[]>(GLOCK_CONFIG.initialMessages);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [canScrollUp, setCanScrollUp] = useState(false);
  const [canScrollDown, setCanScrollDown] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    if (scrollRef.current) {
      setTimeout(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
      }, 100);
    }
  }, [messages]);

  // Check scroll position
  const checkScroll = () => {
    if (containerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      setCanScrollUp(scrollTop > 0);
      setCanScrollDown(scrollTop < scrollHeight - clientHeight - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    if (containerRef.current) {
      containerRef.current.addEventListener('scroll', checkScroll);
      return () => containerRef.current?.removeEventListener('scroll', checkScroll);
    }
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  const scroll = (direction: 'up' | 'down') => {
    if (containerRef.current) {
      const scrollAmount = 150;
      containerRef.current.scrollBy({
        top: direction === 'up' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!inputValue.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: inputValue,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Get AI response
      const response = await onSendMessage(inputValue);

      // Simulate response delay for natural feel
      await new Promise((resolve) => setTimeout(resolve, GLOCK_CONFIG.responseDelay));

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: response,
        timestamp: new Date(),
      };

      setMessages((prev) => {
        const updated = [...prev, assistantMessage];
        // Keep only recent messages
        return updated.slice(-GLOCK_CONFIG.maxHistoryLength);
      });
    } catch (error) {
      console.error('Error getting AI response:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'assistant',
        text: 'Sorry, I encountered an error. Please try again or contact our support team.',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleSuggestion = async (suggestion: string) => {
    setInputValue(suggestion);
    // Trigger send after a short delay so the input is updated
    setTimeout(() => {
      const form = document.querySelector('form[data-chat-form]') as HTMLFormElement;
      if (form) form.dispatchEvent(new Event('submit', { bubbles: true }));
    }, 100);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-20 right-4 w-96 h-[600px] flex flex-col shadow-2xl z-40 overflow-hidden rounded-2xl bg-gradient-to-b from-blue-50 to-white border border-blue-100/50">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 via-purple-500/5 to-pink-500/5 pointer-events-none" />

      {/* Header with Gradient */}
      <div className="relative bg-gradient-to-r from-blue-600 via-blue-700 to-purple-700 text-white px-4 py-4 rounded-t-2xl flex items-center justify-between shadow-md backdrop-blur-sm">
        <div className="flex items-center gap-3 z-10">
          <div className="text-2xl animate-pulse">🤖</div>
          <div>
            <h3 className="font-bold text-base">{GLOCK_CONFIG.name}</h3>
            <p className="text-xs text-blue-100">Always here to help</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="text-white hover:bg-blue-600/30 h-8 w-8 rounded-full transition-all hover:scale-110"
        >
          ×
        </Button>
      </div>

      {/* Scroll Up Button */}
      {canScrollUp && (
        <button
          onClick={() => scroll('up')}
          className="absolute top-20 left-1/2 -translate-x-1/2 z-30 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 shadow-lg transition-all hover:scale-110"
        >
          <ChevronUp className="h-4 w-4" />
        </button>
      )}

      {/* Messages Area with Scrollbar */}
      <div
        ref={containerRef}
        className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-blue-400 scrollbar-track-blue-50 relative"
      >
        <div className="p-4 space-y-4">
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              message={message}
              isAssistant={message.sender === 'assistant'}
            />
          ))}

          {isLoading && (
            <div className="flex gap-3 items-center animate-in fade-in duration-300">
              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold">
                G
              </div>
              <div className="flex gap-1 bg-blue-100/50 px-3 py-2 rounded-lg">
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-blue-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}

          <div ref={scrollRef} />
        </div>
      </div>

      {/* Scroll Down Button */}
      {canScrollDown && (
        <button
          onClick={() => scroll('down')}
          className="absolute bottom-32 left-1/2 -translate-x-1/2 z-30 bg-blue-600 hover:bg-blue-700 text-white rounded-full p-2 shadow-lg transition-all hover:scale-110"
        >
          <ChevronDown className="h-4 w-4" />
        </button>
      )}

      {/* Suggestions (only show if not many messages) */}
      {messages.length <= 2 && !isLoading && (
        <div className="border-t border-blue-100 px-4 py-3 space-y-2 bg-gradient-to-b from-white to-blue-50/30">
          <p className="text-xs text-blue-600 font-bold uppercase tracking-wide">💡 Quick suggestions:</p>
          <div className="grid grid-cols-2 gap-2">
            {GLOCK_CONFIG.suggestions.slice(0, 4).map((suggestion, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                onClick={() => handleSuggestion(suggestion)}
                className="text-xs h-auto py-2 justify-start hover:bg-blue-100 hover:border-blue-300 transition-all border-blue-200"
              >
                <Zap className="h-3 w-3 mr-1 text-blue-600" />
                <span className="text-blue-700 font-medium">{suggestion}</span>
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area with Gradient */}
      <div className="border-t border-blue-100 p-3 bg-gradient-to-b from-white via-blue-50/30 to-blue-50/50 rounded-b-2xl">
        <form onSubmit={handleSendMessage} data-chat-form className="flex gap-2">
          <Input
            ref={inputRef}
            type="text"
            placeholder="Ask me anything..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isLoading}
            className="text-sm border-blue-200 focus:border-blue-500 focus:ring-blue-400 placeholder:text-gray-400"
          />
          <Button
            type="submit"
            size="sm"
            disabled={isLoading || !inputValue.trim()}
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-3 transition-all hover:shadow-lg disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default AIChat;
