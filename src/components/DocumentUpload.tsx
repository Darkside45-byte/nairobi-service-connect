import React, { useState, useRef } from 'react';
import { Upload, X, FileCheck, AlertCircle } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface DocumentUploadProps {
  label: string;
  documentType: 'id' | 'license' | 'certificate' | 'document';
  onFileSelect: (file: File) => void;
  uploadedFile?: File;
  isUploading?: boolean;
  error?: string;
  accept?: string;
  maxSize?: number; // in bytes
}

export const DocumentUpload: React.FC<DocumentUploadProps> = ({
  label,
  documentType,
  onFileSelect,
  uploadedFile,
  isUploading = false,
  error,
  accept = '.pdf,.jpg,.jpeg,.png',
  maxSize = 5 * 1024 * 1024, // 5MB default
}) => {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string>('');

  const getFileIcon = () => {
    if (!uploadedFile) return <Upload className="h-8 w-8" />;
    if (uploadedFile.type.startsWith('image/')) {
      return <img 
        src={URL.createObjectURL(uploadedFile)} 
        alt="preview" 
        className="h-16 w-16 object-cover rounded"
      />;
    }
    return <FileCheck className="h-8 w-8 text-success" />;
  };

  const validateFile = (file: File): boolean => {
    setLocalError('');

    if (file.size > maxSize) {
      const maxMB = (maxSize / (1024 * 1024)).toFixed(1);
      setLocalError(`File size must be less than ${maxMB}MB`);
      return false;
    }

    const allowedTypes = accept.split(',').map(type => type.trim());
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    if (!allowedTypes.some(type => type === fileExtension || file.type.includes(type))) {
      setLocalError(`File type not supported. Allowed: ${accept}`);
      return false;
    }

    return true;
  };

  const handleFileSelect = (file: File) => {
    if (validateFile(file)) {
      onFileSelect(file);
      setLocalError('');
    }
  };

  const handleDrag = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    const files = e.dataTransfer.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      handleFileSelect(files[0]);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const handleRemove = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onFileSelect(null as any);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const displayError = error || localError;

  return (
    <div className="w-full space-y-2">
      <Label>{label}</Label>

      {/* Upload Area */}
      <div
        className={`relative w-full border-2 border-dashed rounded-lg transition-all duration-200 cursor-pointer
          ${dragActive 
            ? 'border-primary bg-primary/5 scale-105' 
            : uploadedFile
            ? 'border-success bg-success/5'
            : 'border-border hover:border-primary/50 hover:bg-muted/50'
          }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          className="hidden"
          disabled={isUploading}
        />

        <div className="flex flex-col items-center justify-center py-8 px-4 sm:py-10 sm:px-6">
          {isUploading ? (
            <>
              <div className="animate-spin mb-3">
                <Upload className="h-8 w-8 text-primary" />
              </div>
              <p className="text-sm font-medium text-foreground">Uploading...</p>
            </>
          ) : uploadedFile ? (
            <>
              <div className="mb-3 flex flex-col items-center gap-2">
                {getFileIcon()}
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground line-clamp-2 break-all">
                  {uploadedFile.name}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {(uploadedFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleRemove}
                className="mt-3 h-8"
              >
                <X className="h-4 w-4 mr-1" />
                Remove
              </Button>
            </>
          ) : (
            <>
              <Upload className="h-8 w-8 mb-2 text-muted-foreground" />
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">
                  Drop file here or click to browse
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {accept} • Max {(maxSize / (1024 * 1024)).toFixed(0)}MB
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Error Alert */}
      {displayError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{displayError}</AlertDescription>
        </Alert>
      )}

      {/* Mobile Info */}
      <p className="text-xs text-muted-foreground px-2">
        <strong>Accepted formats:</strong> {accept} • Drag & drop on desktop or tap to select on mobile
      </p>
    </div>
  );
};

export default DocumentUpload;
