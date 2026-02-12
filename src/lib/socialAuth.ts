/**
 * Social Login Integration
 * 
 * Supports Google OAuth and GitHub OAuth via Supabase
 */

import { supabase } from '@/integrations/supabase/client';
import type { AuthError } from '@supabase/supabase-js';

export type OAuthProvider = 'google' | 'github' | 'apple';

interface SocialAuthResponse {
  success: boolean;
  error?: AuthError | Error | null;
  user?: any;
  session?: any;
}

/**
 * Get the redirect URL for OAuth callbacks
 */
function getOAuthRedirectUrl(): string {
  const baseUrl = import.meta.env.VITE_APP_URL || window.location.origin;
  return `${baseUrl}/auth/callback`;
}

/**
 * Sign in with Google
 */
export async function signInWithGoogle(): Promise<SocialAuthResponse> {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: getOAuthRedirectUrl(),
        scopes: 'profile email',
        skipBrowserRedirect: false,
      },
    });

    if (error) {
      console.error('Google OAuth error:', error);
      return { success: false, error };
    }

    return { success: true };
  } catch (error) {
    console.error('Google sign in failed:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Sign in with GitHub
 */
export async function signInWithGithub(): Promise<SocialAuthResponse> {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'github',
      options: {
        redirectTo: getOAuthRedirectUrl(),
        scopes: 'user:email',
        skipBrowserRedirect: false,
      },
    });

    if (error) {
      console.error('GitHub OAuth error:', error);
      return { success: false, error };
    }

    return { success: true };
  } catch (error) {
    console.error('GitHub sign in failed:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Sign in with Apple
 */
export async function signInWithApple(): Promise<SocialAuthResponse> {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
      options: {
        redirectTo: getOAuthRedirectUrl(),
        skipBrowserRedirect: false,
      },
    });

    if (error) {
      console.error('Apple OAuth error:', error);
      return { success: false, error };
    }

    return { success: true };
  } catch (error) {
    console.error('Apple sign in failed:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Handle OAuth callback
 */
export async function handleOAuthCallback(): Promise<SocialAuthResponse> {
  try {
    const { data, error } = await supabase.auth.getSession();

    if (error || !data.session) {
      return { success: false, error };
    }

    return {
      success: true,
      user: data.session.user,
      session: data.session,
    };
  } catch (error) {
    console.error('OAuth callback failed:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Link social account to existing user
 */
export async function linkSocialAccount(provider: OAuthProvider): Promise<SocialAuthResponse> {
  try {
    const { data, error } = await supabase.auth.linkIdentity({
      provider,
      options: {
        redirectTo: getOAuthRedirectUrl(),
      },
    });

    if (error) {
      console.error('Account linking failed:', error);
      return { success: false, error };
    }

    return { success: true };
  } catch (error) {
    console.error('Social account linking failed:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Unlink social account
 */
export async function unlinkSocialAccount(provider: OAuthProvider): Promise<SocialAuthResponse> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, error: new Error('Not authenticated') };

    const identity = user.identities?.find(i => i.provider === provider);
    if (!identity) return { success: false, error: new Error('Identity not found') };

    const { error } = await supabase.auth.unlinkIdentity(identity);

    if (error) {
      console.error('Account unlinking failed:', error);
      return { success: false, error };
    }

    return { success: true };
  } catch (error) {
    console.error('Social account unlinking failed:', error);
    return { success: false, error: error as Error };
  }
}

/**
 * Get linked social accounts
 */
export async function getLinkedAccounts(): Promise<OAuthProvider[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];
    const identities = user.identities || [];
    return identities.map((identity) => identity.provider as OAuthProvider);
  } catch (error) {
    console.error('Failed to get linked accounts:', error);
    return [];
  }
}

/**
 * Check if user has a specific social account linked
 */
export async function hasSocialAccount(provider: OAuthProvider): Promise<boolean> {
  const linkedAccounts = await getLinkedAccounts();
  return linkedAccounts.includes(provider);
}
