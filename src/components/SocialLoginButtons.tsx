import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { signInWithGoogle, signInWithGithub, getLinkedAccounts, unlinkSocialAccount } from '@/lib/socialAuth';
import { Github, Chrome, AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface SocialLoginButtonsProps {
  onSuccess?: () => void;
  onError?: (error: Error) => void;
  variant?: 'default' | 'compact';
}

/**
 * Social login buttons component
 */
export function SocialLoginButtons({
  onSuccess,
  onError,
  variant = 'default',
}: SocialLoginButtonsProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await signInWithGoogle();

      if (result.success) {
        onSuccess?.();
      } else {
        const errorMsg = result.error?.message || 'Failed to sign in with Google';
        setError(errorMsg);
        onError?.(new Error(errorMsg));
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'An error occurred';
      setError(errorMsg);
      onError?.(error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGithubLogin = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await signInWithGithub();

      if (result.success) {
        onSuccess?.();
      } else {
        const errorMsg = result.error?.message || 'Failed to sign in with GitHub';
        setError(errorMsg);
        onError?.(new Error(errorMsg));
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'An error occurred';
      setError(errorMsg);
      onError?.(error as Error);
    } finally {
      setIsLoading(false);
    }
  };

  if (variant === 'compact') {
    return (
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          title="Sign in with Google"
        >
          <Chrome className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleGithubLogin}
          disabled={isLoading}
          title="Sign in with GitHub"
        >
          <Github className="h-4 w-4" />
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-3">
        <Button
          onClick={handleGoogleLogin}
          disabled={isLoading}
          variant="outline"
          className="w-full"
        >
          <Chrome className="h-4 w-4 mr-2" />
          Sign in with Google
        </Button>

        <Button
          onClick={handleGithubLogin}
          disabled={isLoading}
          variant="outline"
          className="w-full"
        >
          <Github className="h-4 w-4 mr-2" />
          Sign in with GitHub
        </Button>
      </div>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-white px-2 text-gray-500">Or continue with email</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Account linking management component
 */
export function LinkedAccountsManager() {
  const [linkedAccounts, setLinkedAccounts] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    loadLinkedAccounts();
  }, []);

  const loadLinkedAccounts = async () => {
    try {
      const accounts = await getLinkedAccounts();
      setLinkedAccounts(accounts);
    } catch (error) {
      console.error('Failed to load linked accounts:', error);
    }
  };

  const handleUnlink = async (provider: string) => {
    setIsLoading(true);
    setError(null);

    try {
      await unlinkSocialAccount(provider as any);
      setLinkedAccounts(linkedAccounts.filter((acc) => acc !== provider));
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to unlink account';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="font-semibold text-lg">Linked Accounts</h3>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {linkedAccounts.length === 0 ? (
        <p className="text-sm text-gray-600">No linked accounts. Link social media for faster login.</p>
      ) : (
        <div className="space-y-2">
          {linkedAccounts.map((provider) => (
            <div key={provider} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-2">
                {provider === 'google' && <Chrome className="h-4 w-4" />}
                {provider === 'github' && <Github className="h-4 w-4" />}
                <span className="capitalize">{provider}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleUnlink(provider)}
                disabled={isLoading}
              >
                Unlink
              </Button>
            </div>
          ))}
        </div>
      )}

      <div className="space-y-2">
        {!linkedAccounts.includes('google') && (
          <Button
            onClick={async () => {
              const result = await signInWithGoogle();
              if (result.success) {
                await loadLinkedAccounts();
              }
            }}
            variant="outline"
            className="w-full"
            disabled={isLoading}
          >
            <Chrome className="h-4 w-4 mr-2" />
            Link Google Account
          </Button>
        )}

        {!linkedAccounts.includes('github') && (
          <Button
            onClick={async () => {
              const result = await signInWithGithub();
              if (result.success) {
                await loadLinkedAccounts();
              }
            }}
            variant="outline"
            className="w-full"
            disabled={isLoading}
          >
            <Github className="h-4 w-4 mr-2" />
            Link GitHub Account
          </Button>
        )}
      </div>
    </div>
  );
}
