import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { CandidateProfile } from '../types';
import { JOB_DESCRIPTION_DEFAULT } from '../constants';

// Initialize Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

// Only create the client if the URL and Key are available to prevent runtime errors
const supabase: SupabaseClient | null = (supabaseUrl && supabaseKey) 
  ? createClient(supabaseUrl, supabaseKey) 
  : null;

if (!supabase) {
  console.warn("Supabase credentials (SUPABASE_URL, SUPABASE_KEY) not found. Falling back to local storage.");
}

class DBService {
  
  async init() {
    // No-op for now
  }

  // Auth Methods
  async signInWithGoogle() {
    if (!supabase) {
        console.warn("Supabase not configured.");
        return null;
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin,
      },
    });
    if (error) throw error;
    return data;
  }

  async signOut() {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  async getCurrentUser() {
    if (!supabase) return null;
    const { data: { user } } = await supabase.auth.getUser();
    return user;
  }

  // Data Methods
  async saveCandidate(candidate: CandidateProfile): Promise<void> {
    // 1. Try Supabase if available
    if (supabase) {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            
            // Ensure createdAt is present
            const payload: any = {
              ...candidate,
              createdAt: candidate.createdAt || Date.now()
            };
            
            // Only attach user_id if a user is actually logged in
            if (user) {
                payload.user_id = user.id;
            }

            const { error } = await supabase
              .from('candidates')
              .upsert(payload);

            if (error) throw error;
            return; 
        } catch (error) {
            console.error("Supabase Save Error (falling back to local):", error);
        }
    }

    // 2. Fallback to LocalStorage
    const candidates = await this.getAllCandidates();
    // Check if exists to update or add new
    const index = candidates.findIndex(c => c.id === candidate.id);
    if (index >= 0) {
        candidates[index] = candidate;
    } else {
        candidates.unshift(candidate);
    }
    localStorage.setItem('local_candidates', JSON.stringify(candidates));
  }

  async getAllCandidates(): Promise<CandidateProfile[]> {
    // 1. Try Supabase if available
    if (supabase) {
        try {
            const { data, error } = await supabase
            .from('candidates')
            .select('*')
            .order('createdAt', { ascending: false });

            if (error) throw error;
            return data as CandidateProfile[];
        } catch (error) {
            console.error("Supabase Fetch Error (falling back to local):", error);
        }
    }

    // 2. Fallback to LocalStorage
    const stored = localStorage.getItem('local_candidates');
    return stored ? JSON.parse(stored) : [];
  }

  async deleteCandidate(id: string): Promise<void> {
    if (supabase) {
        try {
            const { error } = await supabase
            .from('candidates')
            .delete()
            .eq('id', id);
            if (error) throw error;
            return;
        } catch (error) {
             console.error("Supabase Delete Error:", error);
        }
    }

    // Local Storage Fallback
    const candidates = await this.getAllCandidates();
    const updated = candidates.filter(c => c.id !== id);
    localStorage.setItem('local_candidates', JSON.stringify(updated));
  }

  async clearAllCandidates(): Promise<void> {
    if (supabase) {
        // Warning: This is a destructive action on the server
        const { error } = await supabase.from('candidates').delete().neq('id', '0'); // Hack to delete all
        if (error) console.error("Supabase Clear Error", error);
    }
    localStorage.removeItem('local_candidates');
  }

  // Settings Methods (Local Storage Only for now)
  getDefaultJobDescription(): string {
    return localStorage.getItem('default_job_description') || JOB_DESCRIPTION_DEFAULT;
  }

  saveDefaultJobDescription(jd: string): void {
    localStorage.setItem('default_job_description', jd);
  }
}

export const dbService = new DBService();