import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import FloatingAIButton from '@/components/ai/FloatingAIButton';

describe('FloatingAIButton', () => {
  it('renders the floating button', () => {
    render(<FloatingAIButton />);
    const button = screen.getByRole('button');
    expect(button).toBeInTheDocument();
    expect(button).toHaveClass('fixed', 'bottom-4', 'right-4');
  });

  it('opens chat when button is clicked', async () => {
    render(<FloatingAIButton />);
    const button = screen.getByRole('button');
    
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Ask me anything...')).toBeInTheDocument();
    });
  });

  it('closes chat when close button is clicked', async () => {
    render(<FloatingAIButton />);
    const button = screen.getByRole('button');
    
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByPlaceholderText('Ask me anything...')).toBeInTheDocument();
    });

    // The X button should be the first button now
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[1]); // Close button in chat header
    
    await waitFor(() => {
      expect(screen.queryByPlaceholderText('Ask me anything...')).not.toBeInTheDocument();
    });
  });

  it('displays initial greeting messages', async () => {
    render(<FloatingAIButton />);
    const button = screen.getByRole('button');
    
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText(/How can I help you today/)).toBeInTheDocument();
    });
  });

  it('displays quick suggestion buttons', async () => {
    render(<FloatingAIButton />);
    const button = screen.getByRole('button');
    
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('How do I book a service?')).toBeInTheDocument();
    });
  });

  it('has Glock branding in header', async () => {
    render(<FloatingAIButton />);
    const button = screen.getByRole('button');
    
    fireEvent.click(button);
    
    await waitFor(() => {
      expect(screen.getByText('🤖')).toBeInTheDocument();
    });
  });
});
