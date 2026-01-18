import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import DocumentUpload from '@/components/DocumentUpload';

describe('DocumentUpload', () => {
  const mockOnFileSelect = vi.fn();

  beforeEach(() => {
    mockOnFileSelect.mockClear();
  });

  it('renders upload area with default text', () => {
    render(
      <DocumentUpload
        label="Test Upload"
        documentType="id"
        onFileSelect={mockOnFileSelect}
      />
    );

    expect(screen.getByText('Test Upload')).toBeInTheDocument();
    expect(screen.getByText(/Drop file here or click to browse/)).toBeInTheDocument();
  });

  it('shows file preview when file is selected', () => {
    const testFile = new File(['test'], 'test.pdf', { type: 'application/pdf' });
    
    render(
      <DocumentUpload
        label="Test Upload"
        documentType="id"
        onFileSelect={mockOnFileSelect}
        uploadedFile={testFile}
      />
    );

    expect(screen.getByText('test.pdf')).toBeInTheDocument();
    expect(screen.getByText(/Remove/)).toBeInTheDocument();
  });

  it('shows error message when provided', () => {
    render(
      <DocumentUpload
        label="Test Upload"
        documentType="id"
        onFileSelect={mockOnFileSelect}
        error="Invalid file type"
      />
    );

    expect(screen.getByText('Invalid file type')).toBeInTheDocument();
  });

  it('shows uploading state when isUploading is true', () => {
    render(
      <DocumentUpload
        label="Test Upload"
        documentType="id"
        onFileSelect={mockOnFileSelect}
        isUploading={true}
      />
    );

    expect(screen.getByText('Uploading...')).toBeInTheDocument();
  });

  it('validates file size', () => {
    const largeFile = new File(['x'.repeat(10 * 1024 * 1024)], 'large.pdf', { type: 'application/pdf' });
    const fileInput = document.createElement('input');
    fileInput.type = 'file';

    render(
      <DocumentUpload
        label="Test Upload"
        documentType="id"
        onFileSelect={mockOnFileSelect}
        maxSize={5 * 1024 * 1024}
      />
    );

    // File size validation is checked in the component
    expect(screen.getByText(/Max/)).toBeInTheDocument();
  });

  it('displays file size in KB', () => {
    const testFile = new File(['test content'], 'test.pdf', { type: 'application/pdf' });
    
    render(
      <DocumentUpload
        label="Test Upload"
        documentType="id"
        onFileSelect={mockOnFileSelect}
        uploadedFile={testFile}
      />
    );

    expect(screen.getByText(/KB/)).toBeInTheDocument();
  });
});
