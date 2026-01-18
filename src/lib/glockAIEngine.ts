/**
 * Enhanced AI Response Engine for Glock
 * Handles intelligent conversation with context awareness and memory
 */

interface ConversationContext {
  messageCount: number;
  lastTopic?: string;
  userAskedAbout: Set<string>;
  conversationHistory: Array<{ role: string; content: string }>;
}

const context: ConversationContext = {
  messageCount: 0,
  lastTopic: undefined,
  userAskedAbout: new Set(),
  conversationHistory: [],
};

// Knowledge base for common questions
const knowledgeBase: Record<string, { keywords: string[]; responses: string[] }> = {
  booking: {
    keywords: ['book', 'booking', 'reserve', 'schedule', 'appointment', 'how to book'],
    responses: [
      `To book a service on Nairobi Service Connect:
1. Browse our Services page or search for what you need
2. View provider profiles, ratings, and reviews
3. Check their availability and pricing
4. Click "Book Service" and select your preferred date/time
5. Complete payment (secure & encrypted)
6. Receive confirmation and provider's contact info

Would you like to know more about payment options or how to find a specific service?`,
      
      `Booking is super easy! Just:
✓ Find your service provider
✓ Pick your date & time
✓ Make payment
✓ Done! You'll get a confirmation

Any questions about a specific service type?`,
    ],
  },
  
  provider: {
    keywords: ['provider', 'become provider', 'signup provider', 'join as provider', 'provider signup'],
    responses: [
      `Ready to start earning? Here's how to become a provider:
1. Click "Become a Provider" on our homepage
2. Fill in your profile (name, email, phone, category)
3. Upload a valid ID document (National ID or Passport)
4. Select your service category
5. Submit for verification
6. You'll hear back in 24-48 hours!

Once verified, you can start accepting bookings and earning! 💰`,
      
      `Becoming a provider is straightforward:
📝 Fill your details
📄 Upload ID document  
🎯 Choose your specialty
⏳ Wait for verification (24-48 hours)
💼 Start taking jobs!

Questions about the process?`,
    ],
  },
  
  verification: {
    keywords: ['verif', 'approval', 'verified', 'check status', 'pending'],
    responses: [
      `Our verification process ensures quality & safety:
✅ All providers upload valid ID documents
✅ Applications reviewed within 24-48 hours
✅ Verified providers get a blue badge
✅ Customers can book with confidence
✅ You'll get email updates on your status

Questions about what happens after verification?`,
      
      `Verification takes 24-48 hours. We check:
• ID authenticity
• Service category validity
• Basic profile info

You'll get an email when approved! Keep an eye on your inbox.`,
    ],
  },
  
  payment: {
    keywords: ['payment', 'pay', 'price', 'cost', 'charge', 'm-pesa', 'card', 'credit'],
    responses: [
      `We support multiple secure payment methods:
💳 Credit/Debit Cards
📱 M-Pesa (coming very soon!)
🏦 Mobile Money
💰 Bank Transfers

All payments are encrypted and secure. You'll get a receipt after every transaction.`,
      
      `Payment options include:
• Cards (Visa, Mastercard)
• M-Pesa (launching soon)
• Mobile money services
• Direct transfers

Everything is 100% secure with encryption.`,
    ],
  },
  
  services: {
    keywords: ['service', 'categor', 'what services', 'available', 'find service'],
    responses: [
      `We offer a wide range of professional services:
🔧 Plumbing & Repairs
⚡ Electrical Services  
🧹 Cleaning & Maintenance
🏠 Home Improvement
🚗 Car Services
💇 Personal Services
📱 Tech Support
...and many more!

Check our Services page to explore or tell me what you need!`,
      
      `Looking for something specific? We have categories for:
• Home & Property services
• Professional services
• Personal care
• Tech & IT support
• And much more!

What service are you interested in?`,
    ],
  },
  
  contact: {
    keywords: ['contact', 'support', 'help', 'reach', 'phone', 'email', 'customer service'],
    responses: [
      `Need to reach us? Here's how:
📧 Email: freemanriley455@gmail.com
📞 Phone: +254769553423
🏢 Location: Nairobi, Kenya
⏰ Mon-Fri: 9 AM - 6 PM

We're here to help with any questions or issues!`,
      
      `Contact our support team:
Email: freemanriley455@gmail.com
Phone: +254 769 553 423

Available during business hours. We're quick to respond!`,
    ],
  },
  
  account: {
    keywords: ['account', 'profile', 'login', 'password', 'settings', 'password reset'],
    responses: [
      `To manage your account:
1. Click your profile icon (top right)
2. Go to "Account Settings"
3. Update personal info, payment methods, preferences
4. For providers: manage services & availability

Need to reset your password? Click "Forgot Password" on login.`,
      
      `Profile management is easy:
• Update personal info
• Add/change payment methods
• Adjust privacy settings
• For providers: manage your services

Any specific account issue I can help with?`,
    ],
  },
  
  safety: {
    keywords: ['safe', 'security', 'trust', 'scam', 'secure', 'protect'],
    responses: [
      `Your safety is our priority:
✅ All providers verified with ID
✅ Secure encrypted payments
✅ In-app messaging for safety
✅ Provider ratings & reviews
✅ 24/7 customer support
✅ Money-back guarantee on issues

We take safety very seriously!`,
      
      `Safety features:
🔒 Encrypted transactions
✔️ Verified providers only
⭐ Real customer reviews
🆘 Customer support team
📱 In-app communication

Book with confidence!`,
    ],
  },
  
  ratings: {
    keywords: ['rating', 'review', 'star', 'feedback', 'quality'],
    responses: [
      `Our ratings system helps you choose the best providers:
⭐ 5-star rating scale based on real customers
💬 Detailed reviews with feedback
📊 Provider response time shown
🔍 Filter by rating to find top providers
✅ Verified customer reviews only

Look for highly-rated providers for best results!`,
    ],
  },

  pricing: {
    keywords: ['pricing', 'price', 'cost', 'how much', 'expensive', 'cheap', 'fee'],
    responses: [
      `Pricing varies by service provider:
💰 Each provider sets their own rates
📊 You can compare prices on their profiles
✅ Transparent pricing - no hidden fees
🎯 Filter by budget on Services page
💳 Secure payment after booking

Browse providers to see current rates!`,
    ],
  },
};

// Extract keywords from message
function extractKeywords(message: string): string[] {
  const cleaned = message.toLowerCase().replace(/[^\w\s]/g, '');
  return cleaned.split(/\s+/).filter((word) => word.length > 2);
}

// Find matching knowledge base entry
function findMatchingTopic(message: string): string | null {
  const keywords = extractKeywords(message);
  let bestMatch: { topic: string; matchCount: number } | null = null;

  for (const [topic, data] of Object.entries(knowledgeBase)) {
    const matchCount = keywords.filter((k) => 
      data.keywords.some((kw) => kw.includes(k) || k.includes(kw))
    ).length;

    if (matchCount > 0) {
      if (!bestMatch || matchCount > bestMatch.matchCount) {
        bestMatch = { topic, matchCount };
      }
    }
  }

  return bestMatch?.topic || null;
}

// Get contextual greeting
function getContextualGreeting(): string {
  const greetings = [
    "Great question! Let me help you with that.",
    "I know exactly what you mean! Here's what you need to know:",
    "Perfect timing! This is something I can definitely help with.",
    "Ah, I can help you with that!",
    "Good question! Let me break this down for you:",
  ];
  return greetings[Math.floor(Math.random() * greetings.length)];
}

// Add follow-up suggestions based on topic
function getFollowUpSuggestion(topic: string): string {
  const suggestions: Record<string, string> = {
    booking: "\n\n💡 Tip: Check provider reviews before booking!",
    provider: "\n\n💡 Tip: Make sure your documents are clear and valid!",
    verification: "\n\n💡 Tip: Check your email for updates on your application!",
    payment: "\n\n💡 Tip: We'll add M-Pesa very soon - stay tuned!",
    services: "\n\n💡 Tip: Use filters to find services near you!",
    contact: "\n\n💡 Tip: We typically respond within 2 hours!",
  };
  return suggestions[topic] || "";
}

// Check if user is asking a greeting
function isGreeting(message: string): boolean {
  const greetingWords = ['hi', 'hello', 'hey', 'greetings', 'what up', 'yo', 'hiya'];
  const lower = message.toLowerCase();
  return greetingWords.some((word) => lower.includes(word));
}

// Check if user is asking for help
function isHelpRequest(message: string): boolean {
  const helpWords = ['help', 'assist', 'support', 'can you', 'could you', 'what can'];
  const lower = message.toLowerCase();
  return helpWords.some((word) => lower.includes(word));
}

// Main response generation function
export function generateIntelligentResponse(userMessage: string): string {
  context.messageCount++;
  context.conversationHistory.push({ role: 'user', content: userMessage });

  // Handle greetings
  if (isGreeting(userMessage)) {
    const greetingResponses = [
      "Hey there! 👋 How can I help you navigate Nairobi Service Connect today?",
      "Hello! 🎉 What would you like to know about our services?",
      "Hi! 👋 I'm here to help. What can I do for you?",
      "Hey! Welcome! 🤖 Feel free to ask me anything about the platform.",
    ];
    return greetingResponses[Math.floor(Math.random() * greetingResponses.length)];
  }

  // Handle help requests
  if (isHelpRequest(userMessage) && context.messageCount === 1) {
    return `I'm here to help! I can answer questions about:
    
📋 Booking services & how it works
👨‍💼 Becoming a provider
💰 Pricing & payments
🔒 Safety & security
⭐ Ratings & reviews
📞 How to contact us
💬 Account management
...and much more!

What would you like to know?`;
  }

  // Find matching topic
  const topic = findMatchingTopic(userMessage);

  if (topic && knowledgeBase[topic]) {
    const responses = knowledgeBase[topic].responses;
    const response = responses[Math.floor(Math.random() * responses.length)];
    
    // Track what user asked about
    context.userAskedAbout.add(topic);
    context.lastTopic = topic;

    // Add contextual greeting sometimes
    const prefix = context.messageCount > 2 && Math.random() > 0.5 
      ? getContextualGreeting() + "\n\n" 
      : "";
    
    const followUp = getFollowUpSuggestion(topic);
    
    return prefix + response + followUp;
  }

  // Handle unclear/off-topic questions
  const offTopicResponses = [
    `I'm specifically trained to help with Nairobi Service Connect! 😊

I can help you with:
• Booking services
• Becoming a provider
• Payments & pricing
• Account management
• Safety & verification

What would you like to know?`,

    `That's a bit outside my expertise! 🤔 But I'm great at helping with things related to our platform. Ask me about bookings, providers, payments, or anything else about Nairobi Service Connect!`,

    `Hmm, that's not really my area! 😅 But I'd love to help you with questions about our service booking platform. Try asking about finding services, pricing, or how to become a provider!`,
  ];

  return offTopicResponses[Math.floor(Math.random() * offTopicResponses.length)];
}

// Export context for debugging/analytics
export function getConversationContext() {
  return {
    messageCount: context.messageCount,
    lastTopic: context.lastTopic,
    topicsCovered: Array.from(context.userAskedAbout),
  };
}

// Reset context for new conversation
export function resetContext() {
  context.messageCount = 0;
  context.lastTopic = undefined;
  context.userAskedAbout.clear();
  context.conversationHistory = [];
}
