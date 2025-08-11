
// Supabase configuration and client
const SUPABASE_URL = 'https://sgrgafsyetebdkdkdqhp.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNncmdhZnN5ZXRlYmRrZGtkcWhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4NDY2NzUsImV4cCI6MjA3MDQyMjY3NX0.Z5-twvwI3SwpibP3z7G6FEYVTYJBmUwg33_WXkxnUV8';

// Import Supabase client from CDN
const script = document.createElement('script');
script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.39.7/dist/umd/supabase.js';
document.head.appendChild(script);

class SupabaseManager {
    constructor() {
        this.supabase = null;
        this.user = null;
        this.initialized = false;
        this.initPromise = this.init();
    }

    async init() {
        // Wait for Supabase script to load
        while (!window.supabase) {
            await new Promise(resolve => setTimeout(resolve, 100));
        }

        this.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        
        // Check current user session
        const { data: { user }, error } = await this.supabase.auth.getUser();
        if (!error && user) {
            this.user = user;
        }

        // Listen for auth changes
        this.supabase.auth.onAuthStateChange((event, session) => {
            this.user = session?.user || null;
            this.handleAuthChange(event, session);
        });

        this.initialized = true;
        return this.supabase;
    }

    async waitForInit() {
        await this.initPromise;
        return this.supabase;
    }

    handleAuthChange(event, session) {
        console.log('Auth state changed:', event, session);
        
        if (event === 'SIGNED_IN') {
            this.showToast('Sesión iniciada correctamente');
            this.updateUserProfile(session.user);
        } else if (event === 'SIGNED_OUT') {
            this.showToast('Sesión cerrada');
            this.clearUserProfile();
        }
    }

    // Auth methods
    async signInWithEmail(email, password) {
        await this.waitForInit();
        const { data, error } = await this.supabase.auth.signInWithPassword({
            email,
            password
        });
        
        if (error) throw error;
        return data;
    }

    async signUpWithEmail(email, password) {
        await this.waitForInit();
        const { data, error } = await this.supabase.auth.signUp({
            email,
            password
        });
        
        if (error) throw error;
        return data;
    }

    async signOut() {
        await this.waitForInit();
        const { error } = await this.supabase.auth.signOut();
        if (error) throw error;
    }

    async resetPassword(email) {
        await this.waitForInit();
        const { error } = await this.supabase.auth.resetPasswordForEmail(email);
        if (error) throw error;
    }

    // Database methods
    async saveConversation(messages, title = null) {
        await this.waitForInit();
        
        if (!this.user) {
            // Save to localStorage if not authenticated
            const chatHistory = {
                messages,
                timestamp: new Date(),
                title: title || this.generateChatTitle(messages)
            };
            localStorage.setItem('orzionProChat', JSON.stringify(chatHistory));
            return;
        }

        const conversationData = {
            user_id: this.user.id,
            title: title || this.generateChatTitle(messages),
            messages: messages,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        const { data, error } = await this.supabase
            .from('conversations')
            .upsert(conversationData)
            .select();

        if (error) throw error;
        return data;
    }

    async getConversations() {
        await this.waitForInit();
        
        if (!this.user) {
            // Return localStorage data if not authenticated
            const saved = localStorage.getItem('orzionProChat');
            return saved ? [JSON.parse(saved)] : [];
        }

        const { data, error } = await this.supabase
            .from('conversations')
            .select('*')
            .eq('user_id', this.user.id)
            .order('updated_at', { ascending: false });

        if (error) throw error;
        return data;
    }

    async deleteConversation(id) {
        await this.waitForInit();
        
        if (!this.user) return;

        const { error } = await this.supabase
            .from('conversations')
            .delete()
            .eq('id', id)
            .eq('user_id', this.user.id);

        if (error) throw error;
    }

    async saveUserSettings(settings) {
        await this.waitForInit();
        
        if (!this.user) {
            localStorage.setItem('orzionProSettings', JSON.stringify(settings));
            return;
        }

        const settingsData = {
            user_id: this.user.id,
            settings: settings,
            updated_at: new Date().toISOString()
        };

        const { data, error } = await this.supabase
            .from('user_settings')
            .upsert(settingsData)
            .select();

        if (error) throw error;
        return data;
    }

    async getUserSettings() {
        await this.waitForInit();
        
        if (!this.user) {
            const saved = localStorage.getItem('orzionProSettings');
            return saved ? JSON.parse(saved) : null;
        }

        const { data, error } = await this.supabase
            .from('user_settings')
            .select('settings')
            .eq('user_id', this.user.id)
            .single();

        if (error && error.code !== 'PGRST116') throw error;
        return data?.settings || null;
    }

    // Utility methods
    generateChatTitle(messages) {
        const firstMessage = messages.find(m => m.sender === 'user');
        if (firstMessage) {
            const title = firstMessage.content.substring(0, 50);
            return title.length === 50 ? title + '...' : title;
        }
        return 'Nueva conversación';
    }

    updateUserProfile(user) {
        const profileElements = document.querySelectorAll('[data-user-name]');
        profileElements.forEach(el => {
            el.textContent = user.email;
        });

        const profileEmails = document.querySelectorAll('[data-user-email]');
        profileEmails.forEach(el => {
            el.textContent = user.email;
        });
    }

    clearUserProfile() {
        const profileElements = document.querySelectorAll('[data-user-name]');
        profileElements.forEach(el => {
            el.textContent = 'Usuario Invitado';
        });

        const profileEmails = document.querySelectorAll('[data-user-email]');
        profileEmails.forEach(el => {
            el.textContent = 'guest@orzatty.com';
        });
    }

    isAuthenticated() {
        return !!this.user;
    }

    getUser() {
        return this.user;
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        const bgColor = type === 'success' ? 'var(--primary-color)' : '#ef4444';

        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${bgColor};
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        `;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Global instance
window.supabaseManager = new SupabaseManager();
