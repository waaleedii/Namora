import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';
import { serviceClient, userClient } from './supabase.ts';

export type MemberContext = {
  userId: string;
  merchantId: string;
  role: 'owner' | 'staff';
  email?: string;
};

export async function requireUser(req: Request): Promise<{
  userId: string;
  email?: string;
  client: SupabaseClient;
}> {
  const auth = req.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) {
    throw Object.assign(new Error('Unauthorized'), { status: 401, code: 'unauthorized' });
  }
  const client = userClient(auth);
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) {
    throw Object.assign(new Error('Unauthorized'), { status: 401, code: 'unauthorized' });
  }
  return { userId: data.user.id, email: data.user.email, client };
}

export async function requireMember(
  req: Request,
  merchantId?: string,
): Promise<MemberContext & { client: SupabaseClient; admin: SupabaseClient }> {
  const { userId, email, client } = await requireUser(req);
  const admin = serviceClient();

  let query = admin.from('merchant_members').select('merchant_id, role').eq('user_id', userId);

  if (merchantId) query = query.eq('merchant_id', merchantId);

  const { data, error } = await query.limit(1).maybeSingle();
  if (error || !data) {
    throw Object.assign(new Error('Forbidden'), { status: 403, code: 'forbidden' });
  }
  return {
    userId,
    email,
    merchantId: data.merchant_id as string,
    role: data.role as 'owner' | 'staff',
    client,
    admin,
  };
}

export async function requireOwner(
  req: Request,
  merchantId?: string,
): Promise<MemberContext & { client: SupabaseClient; admin: SupabaseClient }> {
  const ctx = await requireMember(req, merchantId);
  if (ctx.role !== 'owner') {
    throw Object.assign(new Error('Owner role required'), {
      status: 403,
      code: 'owner_required',
    });
  }
  return ctx;
}

export async function requirePlatformAdmin(req: Request): Promise<{
  userId: string;
  admin: SupabaseClient;
}> {
  const { userId } = await requireUser(req);
  const admin = serviceClient();
  const { data } = await admin
    .from('platform_admins')
    .select('user_id')
    .eq('user_id', userId)
    .maybeSingle();
  if (!data) {
    throw Object.assign(new Error('Admin only'), { status: 403, code: 'admin_required' });
  }
  return { userId, admin };
}
