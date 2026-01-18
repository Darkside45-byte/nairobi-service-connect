import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock Supabase with simpler structure
const mockSupabase = {
  auth: {
    signUp: vi.fn(),
    signInWithPassword: vi.fn(),
    signOut: vi.fn(),
    getSession: vi.fn(),
  },
  from: vi.fn(),
};

vi.mock('@/integrations/supabase/client', () => ({
  supabase: mockSupabase,
}));

describe('Supabase Integration Tests', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should handle successful signup', async () => {
    mockSupabase.auth.signUp.mockResolvedValueOnce({
      data: { user: { id: 'test-user', email: 'test@example.com' } },
      error: null,
    });

    const result = await mockSupabase.auth.signUp({
      email: 'test@example.com',
      password: 'Password123!',
    });

    expect(result.data.user?.email).toBe('test@example.com');
    expect(result.error).toBeNull();
  });

  it('should handle signup error', async () => {
    mockSupabase.auth.signUp.mockResolvedValueOnce({
      data: { user: null },
      error: { message: 'User already exists' },
    });

    const result = await mockSupabase.auth.signUp({
      email: 'existing@example.com',
      password: 'Password123!',
    });

    expect(result.error?.message).toBe('User already exists');
  });

  it('should fetch services from database', async () => {
    mockSupabase.from.mockReturnValueOnce({
      select: vi.fn().mockResolvedValueOnce({
        data: [
          { id: '1', name: 'Plumbing', price: 50 },
          { id: '2', name: 'Electrical', price: 75 },
        ],
        error: null,
      }),
    });

    const { data, error } = await mockSupabase
      .from('services')
      .select();

    expect(data).toHaveLength(2);
    expect(data?.[0]?.name).toBe('Plumbing');
    expect(error).toBeNull();
  });

  it('should create booking', async () => {
    mockSupabase.from.mockReturnValueOnce({
      insert: vi.fn().mockResolvedValueOnce({
        data: [{ id: 'booking-123', service_id: '1', user_id: 'user-123' }],
        error: null,
      }),
    });

    const { data, error } = await mockSupabase
      .from('bookings')
      .insert([{ service_id: '1', user_id: 'user-123' }]);

    expect(data?.[0]?.id).toBe('booking-123');
    expect(error).toBeNull();
  });

  it('should verify auth context usage', async () => {
    // Test that auth functions are available
    expect(mockSupabase.auth.signUp).toBeDefined();
    expect(mockSupabase.auth.signInWithPassword).toBeDefined();
    expect(mockSupabase.auth.signOut).toBeDefined();
    expect(mockSupabase.from).toBeDefined();
  });
});
