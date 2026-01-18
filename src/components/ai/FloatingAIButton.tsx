import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AIChat from './AIChat';
import { GLOCK_CONFIG } from '@/lib/glockConfig';
import { generateIntelligentResponse } from '@/lib/glockAIEngine';

export const FloatingAIButton: React.FC = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const handleSendMessage = async (userMessage: string): Promise<string> => {
    try {
      // Use the intelligent AI engine
      const response = generateIntelligentResponse(userMessage);
      return response;
    } catch (error) {
      console.error('Error:', error);
      throw error;
    }
  };

  return (
    <>
      {/* Animated Glow Effect */}
      <div className="fixed bottom-4 right-4 w-20 h-20 z-49">
        {/* Outer glow ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-300 animate-pulse" />
        
        {/* Floating Button */}
        <Button
          onClick={() => {
            setIsChatOpen(!isChatOpen);
            setUnreadCount(0);
          }}
          className={`
            absolute inset-0 rounded-full w-full h-full 
            bg-gradient-to-br from-blue-500 to-purple-600 
            hover:from-blue-600 hover:to-purple-700
            text-white shadow-xl hover:shadow-2xl
            flex items-center justify-center
            transition-all duration-300 hover:scale-110 active:scale-95
            group relative overflow-hidden
          `}
          size="lg"
        >
          {/* Animated background shimmer */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 animate-shimmer" />
          
          <div className="relative z-10 flex items-center justify-center">
            {isChatOpen ? (
              <>
                <X className="h-6 w-6 transition-transform duration-300" />
              </>
            ) : (
              <>
                <MessageCircle className="h-6 w-6 transition-transform duration-300 group-hover:animate-bounce" />
                {unreadCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center shadow-lg animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </>
            )}
          </div>
        </Button>
      </div>

      {/* Chat Widget */}
      <AIChat
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onSendMessage={handleSendMessage}
      />
    </>
  );
};

export default FloatingAIButton;
