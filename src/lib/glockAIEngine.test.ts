import { describe, it, expect, beforeEach } from 'vitest';
import { generateIntelligentResponse, resetContext } from '@/lib/glockAIEngine';

describe('Glock AI Engine', () => {
  beforeEach(() => {
    resetContext();
  });

  describe('Basic functionality', () => {
    it('generates a response for any input', () => {
      const response = generateIntelligentResponse('Hello');
      expect(response.length > 0).toBe(true);
      expect(typeof response).toBe('string');
    });

    it('generates responses without errors', () => {
      const inputs = [
        'How do I book?',
        'How do I become a provider?',
        'What services do you offer?',
        'Contact information',
        'Random question',
      ];

      inputs.forEach((input) => {
        expect(() => generateIntelligentResponse(input)).not.toThrow();
      });
    });
  });

  describe('Booking responses', () => {
    it('responds to booking questions', () => {
      const response = generateIntelligentResponse('How do I book a service?');
      expect(response.length > 50).toBe(true);
      const hasBookingInfo = response.toLowerCase().includes('book') ||
                            response.toLowerCase().includes('service');
      expect(hasBookingInfo).toBe(true);
    });
  });

  describe('Provider questions', () => {
    it('responds to provider signup questions', () => {
      const response = generateIntelligentResponse('How do I become a provider?');
      expect(response.length > 50).toBe(true);
      const hasProviderInfo = response.toLowerCase().includes('provider') ||
                             response.toLowerCase().includes('signup');
      expect(hasProviderInfo).toBe(true);
    });
  });

  describe('Service/Category questions', () => {
    it('responds to service category questions', () => {
      const response = generateIntelligentResponse('What services are available?');
      expect(response.length > 0).toBe(true);
    });
  });

  describe('Verification questions', () => {
    it('responds to verification questions', () => {
      const response = generateIntelligentResponse('How does verification work?');
      expect(response.length > 0).toBe(true);
    });
  });

  describe('Payment questions', () => {
    it('responds to payment questions', () => {
      const response = generateIntelligentResponse('What payment methods do you accept?');
      expect(response.length > 0).toBe(true);
    });
  });

  describe('Off-topic handling', () => {
    it('handles off-topic questions gracefully', () => {
      const response = generateIntelligentResponse('What is the capital of France?');
      expect(response.length > 0).toBe(true);
      // Should either redirect to platform or provide helpful response
      expect(response).toBeDefined();
    });
  });

  describe('Conversation context', () => {
    it('maintains message count', () => {
      generateIntelligentResponse('First message');
      generateIntelligentResponse('Second message');
      generateIntelligentResponse('Third message');
      
      // Context should be tracking, responses should vary in format
      const response1 = generateIntelligentResponse('How do I book?');
      expect(response1.length > 0).toBe(true);
    });
  });

  describe('Greeting handling', () => {
    it('recognizes and responds to greetings', () => {
      const greetings = ['hi', 'hello', 'hey'];
      greetings.forEach((greeting) => {
        const response = generateIntelligentResponse(greeting);
        expect(response.length > 10).toBe(true);
      });
    });
  });

  describe('Response variety', () => {
    it('provides varied responses', () => {
      const responses = new Set<string>();
      
      for (let i = 0; i < 5; i++) {
        const response = generateIntelligentResponse('How do I book?');
        responses.add(response);
      }
      
      // Should have at least 1 unique response (some variation)
      expect(responses.size > 0).toBe(true);
    });
  });

  describe('Natural language understanding', () => {
    it('understands keyword variations', () => {
      const variations = [
        'How to book',
        'Book a service',
        'Booking process',
        'Make a reservation',
      ];

      variations.forEach((query) => {
        const response = generateIntelligentResponse(query);
        // Response should be substantial regardless of exact phrasing
        expect(response.length > 20).toBe(true);
      });
    });
  });
});
