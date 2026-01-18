export interface ValidationError {
  field: string;
  message: string;
}

export const validateEmail = (email: string): ValidationError | null => {
  if (!email) return { field: 'email', message: 'Email is required' };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { field: 'email', message: 'Invalid email format' };
  }
  return null;
};

export const validatePassword = (password: string): ValidationError | null => {
  if (!password) return { field: 'password', message: 'Password is required' };
  if (password.length < 8) {
    return { field: 'password', message: 'Password must be at least 8 characters' };
  }
  if (!/[A-Z]/.test(password)) {
    return { field: 'password', message: 'Password must contain an uppercase letter' };
  }
  if (!/[0-9]/.test(password)) {
    return { field: 'password', message: 'Password must contain a number' };
  }
  return null;
};

export const validatePhoneNumber = (phone: string): ValidationError | null => {
  if (!phone) return { field: 'phone', message: 'Phone number is required' };
  if (!/^\+?[1-9]\d{1,14}$/.test(phone.replace(/\D/g, ''))) {
    return { field: 'phone', message: 'Invalid phone number format' };
  }
  return null;
};

export const validateName = (name: string, fieldName = 'name'): ValidationError | null => {
  if (!name) return { field: fieldName, message: `${fieldName} is required` };
  if (name.length < 2) {
    return { field: fieldName, message: `${fieldName} must be at least 2 characters` };
  }
  if (name.length > 50) {
    return { field: fieldName, message: `${fieldName} must be less than 50 characters` };
  }
  return null;
};

export const validateDate = (date: string): ValidationError | null => {
  if (!date) return { field: 'date', message: 'Date is required' };
  
  const selectedDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  if (selectedDate < today) {
    return { field: 'date', message: 'Date must be in the future' };
  }
  return null;
};

export const validatePrice = (price: string): ValidationError | null => {
  if (!price) return { field: 'price', message: 'Price is required' };
  
  const num = parseFloat(price);
  if (isNaN(num) || num < 0) {
    return { field: 'price', message: 'Price must be a positive number' };
  }
  if (num > 999999) {
    return { field: 'price', message: 'Price is too high' };
  }
  return null;
};

export const validateDescription = (desc: string): ValidationError | null => {
  if (!desc) return { field: 'description', message: 'Description is required' };
  if (desc.length < 10) {
    return { field: 'description', message: 'Description must be at least 10 characters' };
  }
  if (desc.length > 500) {
    return { field: 'description', message: 'Description must be less than 500 characters' };
  }
  return null;
};

export const validateLoginForm = (email: string, password: string): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  const emailError = validateEmail(email);
  if (emailError) errors.push(emailError);
  
  if (!password) errors.push({ field: 'password', message: 'Password is required' });
  
  return errors;
};

export const validateSignupForm = (
  email: string,
  password: string,
  confirmPassword: string,
  fullName: string
): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  const emailError = validateEmail(email);
  if (emailError) errors.push(emailError);
  
  const passwordError = validatePassword(password);
  if (passwordError) errors.push(passwordError);
  
  if (password !== confirmPassword) {
    errors.push({ field: 'confirmPassword', message: 'Passwords do not match' });
  }
  
  const nameError = validateName(fullName, 'Full Name');
  if (nameError) errors.push(nameError);
  
  return errors;
};

export const validateBookingForm = (
  serviceId: string,
  date: string,
  description: string
): ValidationError[] => {
  const errors: ValidationError[] = [];
  
  if (!serviceId) {
    errors.push({ field: 'service', message: 'Please select a service' });
  }
  
  const dateError = validateDate(date);
  if (dateError) errors.push(dateError);
  
  if (!description) {
    errors.push({ field: 'description', message: 'Please provide booking details' });
  }
  
  return errors;
};
