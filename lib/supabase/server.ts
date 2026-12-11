import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';

type SupabaseServerClient = ReturnType<typeof createServerClient>;

export async function createServerSupabaseClient(): Promise<SupabaseServerClient> {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '').trim();
  const isValidUrl = /^https?:\/\/.+/.test(url);

  if (!isValidUrl || !key) {
    const emptyQuery = {
      select: () => emptyQuery,
      eq: () => emptyQuery,
      in: () => emptyQuery,
      order: () => emptyQuery,
      range: () => emptyQuery,
      gte: () => emptyQuery,
      ilike: () => emptyQuery,
      single: () => Promise.resolve({ data: null, error: { message: 'Supabase not configured' } }),
      then: (resolve: (val: { data: null; error: null; count: number }) => void) =>
        resolve({ data: null, error: null, count: 0 }),
    };
    return {
      auth: {
        getUser: async () => ({ data: { user: null }, error: null }),
      },
      from: () => emptyQuery,
    } as unknown as SupabaseServerClient;
  }

  const cookieStore = await cookies();

  return createServerClient(url, key, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // Server component — cookies can't be set from here;
          // middleware handles refresh
        }
      },
    },
  });
}
