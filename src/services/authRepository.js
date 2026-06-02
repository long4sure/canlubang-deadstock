import { SellerProfile } from '../models/SellerProfile';
import { supabase } from './supabaseClient';

const ensureSupabase = () => {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
};

export const authRepository = {
  async signUp(email, password, fullName) {
    return ensureSupabase().auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
  },

  async verifyOtp(email, token) {
    return ensureSupabase().auth.verifyOtp({ email, token, type: 'signup' });
  },

  async signIn(email, password) {
    return ensureSupabase().auth.signInWithPassword({ email, password });
  },

  async signOut() {
    return ensureSupabase().auth.signOut();
  },

  async resendOtp(email) {
    return ensureSupabase().auth.resend({ type: 'signup', email });
  },

  async getSessionUser() {
    if (!supabase) return null;
    const { data } = await supabase.auth.getSession();
    return data?.session?.user || null;
  },

  async getProfile(userId) {
    const { data, error } = await ensureSupabase().from('profiles').select('*').eq('id', userId).single();
    if (error || !data) return null;
    return new SellerProfile(data);
  },

  async upsertProfile(userId, email, fullName) {
    const { error } = await ensureSupabase().from('profiles').upsert({
      id: userId,
      email,
      full_name: fullName,
      role: 'seller',
    });
    return !error;
  },

  async getSellers() {
    const { data, error } = await ensureSupabase()
      .from('profiles')
      .select('*')
      .eq('role', 'seller')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('[profiles:getSellers]', error.message);
      return [];
    }
    return (data || []).map((row) => new SellerProfile(row));
  },

  async updateSellerStatus(userId, accountStatus) {
    const { data, error } = await ensureSupabase()
      .from('profiles')
      .update({ account_status: accountStatus })
      .eq('id', userId)
      .select()
      .single();

    if (error) {
      console.error('[profiles:updateSellerStatus]', error.message);
      return null;
    }
    return data ? new SellerProfile(data) : null;
  },

  onAuthChange(callback) {
    if (!supabase) return { data: { subscription: { unsubscribe() {} } } };
    return supabase.auth.onAuthStateChange((_event, session) => {
      callback(session?.user || null);
    });
  },
};
