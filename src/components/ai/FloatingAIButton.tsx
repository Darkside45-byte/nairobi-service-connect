import React, { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AIChat from './AIChat';
import { GLOCK_CONFIG } from '@/lib/glockConfig';

export const FloatingAIButton: React.FC = () => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const handleSendMessage = async (userMessage: string): Promise<string> => {
    try {
      // For now, return context-aware responses based on keywords
      // In production, integrate with OpenAI, Anthropic, or your chosen AI service
      const response = await generateAIResponse(userMessage);
      return response;
    } catch (error) {
      console.error('Error:', error);
      throw error;
    }
  };

  return (
    <>
      {/* Floating Button */}
      <Button
        onClick={() => {
          setIsChatOpen(!isChatOpen);
          setUnreadCount(0);
        }}
        className="fixed bottom-4 right-4 w-14 h-14 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg z-50 flex items-center justify-center"
        size="lg"
      >
        {isChatOpen ? (
          <X className="h-6 w-6" />
        ) : (
          <>
            <MessageCircle className="h-6 w-6" />
            {unreadCount > 0 && (
              <span className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </>
        )}
      </Button>

      {/* Chat Widget */}
      <AIChat
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        onSendMessage={handleSendMessage}
      />
    </>
  );
};

/**
 * Generate AI responses based on user input
 * This can be integrated with OpenAI, Anthropic, or other AI services
 */
async function generateAIResponse(userMessage: string): Promise<string> {
  const lowerMessage = userMessage.toLowerCase();

  // Booking related
  if (lowerMessage.includes('book') || lowerMessage.includes('service')) {
    return `To book a service on Nairobi Service Connect:
1. Browse our Services page to explore available categories
2. Select a provider that matches your needs
3. View their profile and reviews
4. Click "Book Service" and choose your date/time
5. Complete payment and you're done!

Would you like help finding a specific service?`;
  }

  // Provider signup
  if (lowerMessage.includes('provider') || lowerMessage.includes('signup')) {
    return `To become a service provider:
1. Click "Become a Provider" from the home page
2. Fill in your details (name, email, phone)
3. Select your service category
4. Upload your ID document for verification
5. Submit your application - you'll hear back in 24-48 hours

Is there anything specific about the provider process?`;
  }

  // Categories/Services
  if (lowerMessage.includes('categor') || lowerMessage.includes('services')) {
    return `We offer a wide range of service categories including:
• Plumbing & Repairs
• Electrical Services
• Cleaning Services
• Home Maintenance
• and many more!

Visit our Services page to explore all available categories and find the perfect provider for your needs.`;
  }

  // Contact
  if (lowerMessage.includes('contact') || lowerMessage.includes('support')) {
    return `You can reach our support team:
📧 Email: freemanriley455@gmail.com
📞 Phone: +254769553423
⏰ Available during business hours

We're here to help with any questions or concerns!`;
  }

  // Account/Profile
  if (lowerMessage.includes('account') || lowerMessage.includes('profile')) {
    return `To manage your account:
1. Click your profile icon in the top right
2. Go to "Account Settings"
3. Update your personal information, payment methods, or preferences
4. For providers, manage your service offerings and availability

Need help with a specific account feature?`;
  }

  // Verification
  if (lowerMessage.includes('verif') || lowerMessage.includes('approval')) {
    return `Our verification process ensures quality and safety:
- All providers upload valid ID documents
- Applications are reviewed within 24-48 hours
- Verified providers get a badge on their profile
- This helps customers book with confidence

Is there anything else about verification?`;
  }

  // Payment
  if (lowerMessage.includes('payment') || lowerMessage.includes('pay')) {
    return `We accept multiple payment methods:
• Credit/Debit Cards
• M-Pesa (coming soon)
• Mobile Money
• Bank Transfers

All payments are secure and encrypted. You'll receive a receipt after booking.`;
  }

  // Default helpful response
  return `I'm Glock, your AI assistant! I can help you with:
• 📋 Booking services
• 👨‍💼 Becoming a provider
• 🔍 Finding specific services
• 💬 Account questions
• 📞 Contact information

Feel free to ask me anything about Nairobi Service Connect!`;
}

export default FloatingAIButton;
