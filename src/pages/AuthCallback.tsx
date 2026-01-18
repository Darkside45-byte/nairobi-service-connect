import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { handleOAuthCallback } from '@/lib/socialAuth';
import { useAuth } from '@/hooks/useAuth';

/**
 * OAuth Callback Handler Page
 * Handles redirects from Google, GitHub, and Apple OAuth providers
 * Route: /auth/callback
 */
export default function AuthCallback() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Processing your login...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Process OAuth callback
        const result = await handleOAuthCallback();

        if (result.success && result.user) {
          setStatus('success');
          setMessage('Successfully logged in!');

          // Refresh user context
          await refreshUser();

          // Redirect to dashboard after 2 seconds
          setTimeout(() => {
            navigate('/dashboard', { replace: true });
          }, 2000);
        } else {
          throw new Error(result.error?.message || 'Authentication failed');
        }
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : 'An error occurred during authentication';
        setStatus('error');
        setError(errorMsg);
        setMessage('Authentication failed');

        console.error('OAuth callback error:', error);
      }
    };

    handleCallback();
  }, [navigate, refreshUser]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Authentication</CardTitle>
          <CardDescription>Completing your login...</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {status === 'loading' && (
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
              <p className="text-sm text-gray-600">{message}</p>
              <p className="text-xs text-gray-500">Please wait while we authenticate your credentials...</p>
            </div>
          )}

          {status === 'success' && (
            <div className="flex flex-col items-center gap-4">
              <CheckCircle2 className="h-8 w-8 text-green-600" />
              <p className="text-sm text-gray-600">{message}</p>
              <p className="text-xs text-gray-500">Redirecting to your dashboard...</p>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-3">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>

              <div className="text-sm text-gray-600 space-y-2">
                <p>What went wrong?</p>
                <ul className="list-disc list-inside space-y-1 text-xs text-gray-500">
                  <li>Invalid redirect URL</li>
                  <li>OAuth provider rejected the request</li>
                  <li>Session expired</li>
                  <li>Network connection error</li>
                </ul>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={() => navigate('/login')}
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Return to Login
                </button>
                <button
                  onClick={() => navigate('/')}
                  className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Go to Home
                </button>
              </div>

              <p className="text-xs text-gray-500 text-center">
                Need help? <a href="mailto:support@example.com" className="text-blue-600 hover:underline">Contact support</a>
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
