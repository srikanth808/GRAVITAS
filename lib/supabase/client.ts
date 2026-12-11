'use client';

import { createBrowserClient } from '@supabase/ssr';
import { useMemo } from 'react';

type SupabaseBrowserClient = ReturnType<typeof createBrowserClient>;

function createSafeBrowserClient(): SupabaseBrowserClient {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  const isValidUrl = /^https?:\/\/.+/.test(url);

  if (!isValidUrl || !key) {
    const emptyAuthResponse = Promise.resolve({ data: { user: null, session: null }, error: null });
    return {
      auth: {
        getUser: () => Promise.resolve({ data: { user: null }, error: null }),
        getSession: () => Promise.resolve({ data: { session: null }, error: null }),
        signInWithPassword: () => emptyAuthResponse,
        signUp: () => emptyAuthResponse,
        signOut: () => Promise.resolve({ error: null }),
        onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
      },
    } as unknown as SupabaseBrowserClient;
  }

  return createBrowserClient(url, key);
}

export function useSupabaseClient() {
  return useMemo(() => createSafeBrowserClient(), []);
}

// Singleton for non-hook usage in client components
let _client: SupabaseBrowserClient | null = null;

export function getSupabaseBrowserClient() {
  if (!_client) {
    _client = createSafeBrowserClient();
  }
  return _client;
}
