import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase environment variables. Please set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in .env.local'
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Type pour les profils utilisateurs
export interface UserProfile {
  id: string;
  email: string;
  role: 'owner' | 'employee' | 'customer';
  created_at: string;
  updated_at: string;
}

// Services d'authentification
export const authService = {
  // S'inscrire
  async signup(email: string, password: string, role: 'owner' | 'employee' | 'customer') {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;

    // Le trigger automatique doit créer le profil avec le rôle
    // Mais on peut aussi le créer directement si nécessaire
    if (data.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert([
          {
            id: data.user.id,
            email: email,
            role: role,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ])
        .select();

      if (profileError && !profileError.message.includes('duplicate')) {
        throw profileError;
      }
    }

    return data;
  },

  // Se connecter
  async login(email: string, password: string) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;
    return data;
  },

  // Se déconnecter
  async logout() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // Récupérer le profil utilisateur
  async getProfile(userId: string): Promise<UserProfile | null> {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.error('Erreur récupération profil:', error);
      return null;
    }

    return data;
  },

  // Vérifier l'utilisateur actuellement connecté
  async getCurrentUser() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user;
  },

  // S'abonner aux changements d'authentification
  onAuthStateChange(callback: (user: any, profile: UserProfile | null) => void) {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      const user = session?.user;

      if (user) {
        const profile = await this.getProfile(user.id);
        callback(user, profile);
      } else {
        callback(null, null);
      }
    });

    return subscription;
  },
};
