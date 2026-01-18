/**
 * Email Notification Service
 * 
 * Handles sending email notifications for key user actions:
 * - Signup confirmation
 * - Booking confirmation
 * - Password reset
 * - Notifications and reminders
 */

export interface EmailTemplate {
  subject: string;
  htmlContent: string;
  textContent: string;
}

export interface EmailParams {
  to: string;
  subject: string;
  htmlContent: string;
  textContent?: string;
}

/**
 * Signup confirmation email template
 */
export function getSignupConfirmationEmail(userName: string, verificationLink: string): EmailTemplate {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
          .button { background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }
          .footer { font-size: 12px; color: #6B7280; margin-top: 20px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Welcome to Nairobi Service Connect!</h1>
          </div>
          <div class="content">
            <p>Hi ${userName},</p>
            <p>Thank you for signing up! We're excited to have you on board.</p>
            <p>To confirm your email address and activate your account, please click the button below:</p>
            <a href="${verificationLink}" class="button">Verify Email Address</a>
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #6B7280; font-size: 12px;">${verificationLink}</p>
            <p>This link will expire in 24 hours.</p>
            <p>If you didn't create this account, please ignore this email.</p>
            <p>Best regards,<br>The Nairobi Service Connect Team</p>
          </div>
          <div class="footer">
            <p>© 2026 Nairobi Service Connect. All rights reserved.</p>
            <p>If you have questions, contact support@nairobiserviceconnect.com</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const textContent = `
    Welcome to Nairobi Service Connect!

    Hi ${userName},

    Thank you for signing up! We're excited to have you on board.

    To confirm your email address and activate your account, please visit:
    ${verificationLink}

    This link will expire in 24 hours.

    If you didn't create this account, please ignore this email.

    Best regards,
    The Nairobi Service Connect Team

    © 2026 Nairobi Service Connect. All rights reserved.
  `;

  return {
    subject: 'Welcome to Nairobi Service Connect - Verify Your Email',
    htmlContent,
    textContent,
  };
}

/**
 * Booking confirmation email template
 */
export function getBookingConfirmationEmail(
  customerName: string,
  serviceName: string,
  providerName: string,
  bookingDate: string,
  bookingTime: string,
  location: string,
  bookingId: string,
): EmailTemplate {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #10B981; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
          .booking-details { background-color: white; border: 1px solid #e5e7eb; border-radius: 4px; padding: 15px; margin: 15px 0; }
          .detail-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
          .detail-row:last-child { border-bottom: none; }
          .label { font-weight: bold; color: #6B7280; }
          .button { background-color: #10B981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }
          .footer { font-size: 12px; color: #6B7280; margin-top: 20px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Booking Confirmed! ✓</h1>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>
            <p>Your booking has been confirmed! Here are your booking details:</p>
            
            <div class="booking-details">
              <div class="detail-row">
                <span class="label">Service:</span>
                <span>${serviceName}</span>
              </div>
              <div class="detail-row">
                <span class="label">Provider:</span>
                <span>${providerName}</span>
              </div>
              <div class="detail-row">
                <span class="label">Date:</span>
                <span>${bookingDate}</span>
              </div>
              <div class="detail-row">
                <span class="label">Time:</span>
                <span>${bookingTime}</span>
              </div>
              <div class="detail-row">
                <span class="label">Location:</span>
                <span>${location}</span>
              </div>
              <div class="detail-row">
                <span class="label">Booking ID:</span>
                <span>${bookingId}</span>
              </div>
            </div>

            <p>What's next?</p>
            <ul>
              <li>The service provider will confirm your booking shortly</li>
              <li>You'll receive a notification once confirmed</li>
              <li>Check your email for provider contact details</li>
            </ul>

            <a href="https://nairobiserviceconnect.com/bookings/${bookingId}" class="button">View Booking Details</a>

            <p>Questions? Reply to this email or contact support@nairobiserviceconnect.com</p>
            <p>Best regards,<br>The Nairobi Service Connect Team</p>
          </div>
          <div class="footer">
            <p>© 2026 Nairobi Service Connect. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const textContent = `
    Booking Confirmed! ✓

    Hi ${customerName},

    Your booking has been confirmed! Here are your booking details:

    Service: ${serviceName}
    Provider: ${providerName}
    Date: ${bookingDate}
    Time: ${bookingTime}
    Location: ${location}
    Booking ID: ${bookingId}

    What's next?
    - The service provider will confirm your booking shortly
    - You'll receive a notification once confirmed
    - Check your email for provider contact details

    View your booking: https://nairobiserviceconnect.com/bookings/${bookingId}

    Questions? Reply to this email or contact support@nairobiserviceconnect.com

    Best regards,
    The Nairobi Service Connect Team

    © 2026 Nairobi Service Connect. All rights reserved.
  `;

  return {
    subject: `Booking Confirmed: ${serviceName} with ${providerName}`,
    htmlContent,
    textContent,
  };
}

/**
 * Password reset email template
 */
export function getPasswordResetEmail(userName: string, resetLink: string): EmailTemplate {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #F59E0B; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
          .button { background-color: #F59E0B; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }
          .warning { background-color: #FEF3C7; border: 1px solid #FCD34D; padding: 10px; border-radius: 4px; margin: 15px 0; }
          .footer { font-size: 12px; color: #6B7280; margin-top: 20px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Reset Your Password</h1>
          </div>
          <div class="content">
            <p>Hi ${userName},</p>
            <p>We received a request to reset the password for your account. Click the button below to reset your password:</p>
            <a href="${resetLink}" class="button">Reset Password</a>
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; color: #6B7280; font-size: 12px;">${resetLink}</p>
            
            <div class="warning">
              <strong>⚠️ Security Notice:</strong> This link will expire in 1 hour. If you didn't request this, please ignore this email and your password will remain unchanged.
            </div>

            <p>For security reasons, never share this link with anyone.</p>
            <p>Best regards,<br>The Nairobi Service Connect Team</p>
          </div>
          <div class="footer">
            <p>© 2026 Nairobi Service Connect. All rights reserved.</p>
            <p>If you didn't request this, please ignore this email.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const textContent = `
    Reset Your Password

    Hi ${userName},

    We received a request to reset the password for your account. Click the link below to reset your password:

    ${resetLink}

    ⚠️ Security Notice: This link will expire in 1 hour. If you didn't request this, please ignore this email and your password will remain unchanged.

    For security reasons, never share this link with anyone.

    Best regards,
    The Nairobi Service Connect Team

    © 2026 Nairobi Service Connect. All rights reserved.
  `;

  return {
    subject: 'Reset Your Nairobi Service Connect Password',
    htmlContent,
    textContent,
  };
}

/**
 * Booking reminder email template
 */
export function getBookingReminderEmail(
  customerName: string,
  serviceName: string,
  bookingDate: string,
  bookingTime: string,
): EmailTemplate {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background-color: #3B82F6; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background-color: #f9fafb; padding: 20px; border-radius: 0 0 8px 8px; }
          .booking-info { background-color: #EFF6FF; border: 2px solid #3B82F6; padding: 15px; border-radius: 4px; margin: 15px 0; }
          .button { background-color: #3B82F6; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; margin: 20px 0; }
          .footer { font-size: 12px; color: #6B7280; margin-top: 20px; text-align: center; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Reminder: Your Service Booking is Tomorrow</h1>
          </div>
          <div class="content">
            <p>Hi ${customerName},</p>
            <p>This is a friendly reminder about your upcoming service booking:</p>
            
            <div class="booking-info">
              <strong>${serviceName}</strong><br>
              📅 ${bookingDate}<br>
              🕐 ${bookingTime}
            </div>

            <p>Please make sure to:</p>
            <ul>
              <li>Confirm the appointment details</li>
              <li>Ensure someone is available at the scheduled time</li>
              <li>Have any necessary items ready</li>
            </ul>

            <p>If you need to reschedule or cancel, please do so as soon as possible.</p>

            <a href="https://nairobiserviceconnect.com/bookings" class="button">View All Bookings</a>

            <p>Questions? Contact support@nairobiserviceconnect.com</p>
            <p>Best regards,<br>The Nairobi Service Connect Team</p>
          </div>
          <div class="footer">
            <p>© 2026 Nairobi Service Connect. All rights reserved.</p>
          </div>
        </div>
      </body>
    </html>
  `;

  const textContent = `
    Reminder: Your Service Booking is Tomorrow

    Hi ${customerName},

    This is a friendly reminder about your upcoming service booking:

    ${serviceName}
    📅 ${bookingDate}
    🕐 ${bookingTime}

    Please make sure to:
    - Confirm the appointment details
    - Ensure someone is available at the scheduled time
    - Have any necessary items ready

    If you need to reschedule or cancel, please do so as soon as possible.

    View all bookings: https://nairobiserviceconnect.com/bookings

    Questions? Contact support@nairobiserviceconnect.com

    Best regards,
    The Nairobi Service Connect Team

    © 2026 Nairobi Service Connect. All rights reserved.
  `;

  return {
    subject: `Reminder: ${serviceName} Tomorrow at ${bookingTime}`,
    htmlContent,
    textContent,
  };
}

/**
 * Email service interface (implement with your email provider)
 */
export class EmailService {
  /**
   * Send email using your email provider (SendGrid, Mailgun, AWS SES, etc.)
   * This is a template - implement with your chosen provider
   */
  static async sendEmail(params: EmailParams): Promise<void> {
    try {
      // Example with SendGrid (install @sendgrid/mail)
      // const sgMail = require('@sendgrid/mail');
      // sgMail.setApiKey(process.env.SENDGRID_API_KEY);
      // await sgMail.send({
      //   to: params.to,
      //   from: process.env.EMAIL_FROM || 'noreply@nairobiserviceconnect.com',
      //   subject: params.subject,
      //   html: params.htmlContent,
      //   text: params.textContent,
      // });

      // Example with Resend
      // const { Resend } = require('resend');
      // const resend = new Resend(process.env.RESEND_API_KEY);
      // await resend.emails.send({
      //   from: process.env.EMAIL_FROM || 'noreply@nairobiserviceconnect.com',
      //   to: params.to,
      //   subject: params.subject,
      //   html: params.htmlContent,
      // });

      // Example with Nodemailer (for development/self-hosted)
      // const nodemailer = require('nodemailer');
      // const transporter = nodemailer.createTransport({
      //   host: process.env.SMTP_HOST,
      //   port: process.env.SMTP_PORT,
      //   auth: {
      //     user: process.env.SMTP_USER,
      //     pass: process.env.SMTP_PASSWORD,
      //   },
      // });
      // await transporter.sendMail({
      //   from: process.env.EMAIL_FROM,
      //   to: params.to,
      //   subject: params.subject,
      //   html: params.htmlContent,
      //   text: params.textContent,
      // });

      console.log(`Email sent to ${params.to}: ${params.subject}`);
    } catch (error) {
      console.error('Failed to send email:', error);
      throw error;
    }
  }

  /**
   * Send signup confirmation email
   */
  static async sendSignupConfirmation(email: string, userName: string, verificationLink: string): Promise<void> {
    const template = getSignupConfirmationEmail(userName, verificationLink);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });
  }

  /**
   * Send booking confirmation email
   */
  static async sendBookingConfirmation(
    email: string,
    customerName: string,
    serviceName: string,
    providerName: string,
    bookingDate: string,
    bookingTime: string,
    location: string,
    bookingId: string,
  ): Promise<void> {
    const template = getBookingConfirmationEmail(customerName, serviceName, providerName, bookingDate, bookingTime, location, bookingId);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });
  }

  /**
   * Send password reset email
   */
  static async sendPasswordReset(email: string, userName: string, resetLink: string): Promise<void> {
    const template = getPasswordResetEmail(userName, resetLink);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });
  }

  /**
   * Send booking reminder email
   */
  static async sendBookingReminder(
    email: string,
    customerName: string,
    serviceName: string,
    bookingDate: string,
    bookingTime: string,
  ): Promise<void> {
    const template = getBookingReminderEmail(customerName, serviceName, bookingDate, bookingTime);
    await this.sendEmail({
      to: email,
      subject: template.subject,
      htmlContent: template.htmlContent,
      textContent: template.textContent,
    });
  }
}
