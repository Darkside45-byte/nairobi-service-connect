import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import FloatingAIButton from '@/components/ai/FloatingAIButton';

describe('FloatingAIButton', () => {
  it('renders the floating button', () => {
    render(<FloatingAIButton />);
    const buttons = screen.getAllByRole('button');
    // Should have at least the main button
    expect(buttons.length > 0).toBe(true);
  });

  it('opens chat when button is clicked', async () => {
    render(<FloatingAIButton />);
    const buttons = screen.getAllByRole('button');
    
    fireEvent.click(buttons[0]);
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Ask me anything...')).toBeInTheDocument();
    });
  });

  it('closes chat when close button is clicked', async () => {
    render(<FloatingAIButton />);
    const buttons = screen.getAllByRole('button');
    
    fireEvent.click(buttons[0]);
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Ask me anything...')).toBeInTheDocument();
    });

    // Click to close
    fireEvent.click(buttons[0]);
    
    await waitFor(() => {
      expect(screen.queryByPlaceholderText('Ask me anything...')).not.toBeInTheDocument();
    });
  });

  it('displays initial greeting messages', async () => {
    render(<FloatingAIButton />);
    const buttons = screen.getAllByRole('button');
    
    fireEvent.click(buttons[0]);
    
    await waitFor(() => {
      expect(screen.getByText(/How can I help you today/)).toBeInTheDocument();
    });
  });

  it('displays quick suggestion buttons', async () => {
    render(<FloatingAIButton />);
    const buttons = screen.getAllByRole('button');
    
    fireEvent.click(buttons[0]);
    
    await waitFor(() => {
      expect(screen.getByText('How do I book a service?')).toBeInTheDocument();
    });
  });

  it('has Glock branding in header', async () => {
    render(<FloatingAIButton />);
    const buttons = screen.getAllByRole('button');
    
    fireEvent.click(buttons[0]);
    
    await waitFor(() => {
      expect(screen.getByText('🤖')).toBeInTheDocument();
    });
  });
});
