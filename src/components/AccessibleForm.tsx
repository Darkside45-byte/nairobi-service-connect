import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle } from 'lucide-react';
import { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  name: string;
  type?: string;
  placeholder?: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  autoComplete?: string;
  aria?: {
    describedBy?: string;
    label?: string;
  };
}

export function FormField({
  label,
  name,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  autoComplete,
  aria,
}: FormFieldProps) {
  const errorId = error ? `${name}-error` : undefined;

  return (
    <div className="space-y-2 w-full">
      <Label htmlFor={name} className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
      </Label>
      <Input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        autoComplete={autoComplete}
        aria-invalid={!!error}
        aria-describedby={errorId}
        aria-label={aria?.label || label}
        className={error ? 'border-red-500 focus:border-red-500' : ''}
      />
      {error && (
        <div
          id={errorId}
          className="flex items-center gap-2 text-sm text-red-600"
          role="alert"
        >
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
}

interface AccessibleButtonProps {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  ariaLabel?: string;
  ariaDescribedBy?: string;
  loading?: boolean;
}

export function AccessibleButton({
  children,
  onClick,
  disabled = false,
  type = 'button',
  className = '',
  ariaLabel,
  ariaDescribedBy,
  loading = false,
}: AccessibleButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      aria-label={ariaLabel}
      aria-describedby={ariaDescribedBy}
      aria-busy={loading}
      className={`px-4 py-2 rounded font-medium transition-colors ${
        disabled || loading
          ? 'opacity-50 cursor-not-allowed'
          : 'cursor-pointer hover:opacity-90'
      } ${className}`}
    >
      {children}
    </button>
  );
}

interface AccessibleSelectProps {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  options: Array<{ value: string; label: string }>;
  error?: string;
  required?: boolean;
  disabled?: boolean;
}

export function AccessibleSelect({
  label,
  name,
  value,
  onChange,
  options,
  error,
  required = false,
  disabled = false,
}: AccessibleSelectProps) {
  const errorId = error ? `${name}-error` : undefined;

  return (
    <div className="space-y-2 w-full">
      <Label htmlFor={name} className="text-sm font-medium">
        {label}
        {required && <span className="text-red-500 ml-1" aria-label="required">*</span>}
      </Label>
      <select
        id={name}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        aria-invalid={!!error}
        aria-describedby={errorId}
        className={`w-full px-3 py-2 border rounded-md bg-white ${
          error ? 'border-red-500 focus:border-red-500' : 'border-gray-300'
        } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500`}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && (
        <div
          id={errorId}
          className="flex items-center gap-2 text-sm text-red-600"
          role="alert"
        >
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
}
