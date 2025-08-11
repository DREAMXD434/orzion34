// Settings page functionality
class SettingsManager {
    constructor() {
        this.settings = this.loadSettings();
        this.initializeElements();
        this.bindEvents();
        this.applySettings();
        // Initialize Supabase client
        this.supabase = new SupabaseManager('https://sgrgafsyetebdkdkdqhp.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNncmdhZnN5ZXRlYmRrZGtkcWhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4NDY2NzUsImV4cCI6MjA3MDQyMjY3NX0.Z5-twvwI3SwpibP3z7G6FEYVTYJBmUwg33_WXkxnUV8');
        this.setupAuthSection();
    }

    initializeElements() {
        this.themeSelector = document.getElementById('themeSelector');
        this.clearMemoryBtn = document.getElementById('clearMemoryBtn');
        this.logoutBtn = document.getElementById('logoutBtn');
        this.customInstructions = document.querySelector('.custom-instructions');
    }

    bindEvents() {
        // Theme selector
        if (this.themeSelector) {
            this.themeSelector.value = this.settings.theme;
            this.themeSelector.addEventListener('change', (e) => {
                this.updateSetting('theme', e.target.value);
                this.applyTheme(e.target.value);
            });
        }

        // Clear memory button
        if (this.clearMemoryBtn) {
            this.clearMemoryBtn.addEventListener('click', () => {
                this.clearMemory();
            });
        }

        // Logout button
        if (this.logoutBtn) {
            this.logoutBtn.addEventListener('click', () => {
                this.logout();
            });
        }

        // Custom instructions
        if (this.customInstructions) {
            this.customInstructions.value = this.settings.customInstructions || '';
            this.customInstructions.addEventListener('input', (e) => {
                this.updateSetting('customInstructions', e.target.value);
            });
        }

        // Language selector
        const languageSelector = document.querySelector('.language-selector');
        if (languageSelector) {
            languageSelector.value = this.settings.language || 'es';
            languageSelector.addEventListener('change', (e) => {
                this.updateSetting('language', e.target.value);
                this.showToast('Idioma actualizado correctamente');
            });
        }

        // Settings options click handlers
        this.bindSettingsOptions();
    }

    bindSettingsOptions() {
        const settingsOptions = document.querySelectorAll('.settings-option');
        settingsOptions.forEach(option => {
            // Add keyboard navigation
            option.setAttribute('tabindex', '0');

            option.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    option.click();
                }
            });

            // Add hover effects
            option.addEventListener('mouseenter', () => {
                option.style.transform = 'translateX(4px)';
            });

            option.addEventListener('mouseleave', () => {
                option.style.transform = 'translateX(0)';
            });
        });
    }

    loadSettings() {
        const saved = localStorage.getItem('orzionProSettings');
        return saved ? JSON.parse(saved) : {
            theme: 'dark',
            language: 'es',
            customInstructions: '',
            notifications: true
        };
    }

    saveSettings() {
        localStorage.setItem('orzionProSettings', JSON.stringify(this.settings));
    }

    updateSetting(key, value) {
        this.settings[key] = value;
        this.saveSettings();
    }

    applySettings() {
        this.applyTheme(this.settings.theme);
    }

    applyTheme(theme) {
        const root = document.documentElement;

        switch (theme) {
            case 'light':
                root.style.setProperty('--background', '#ffffff');
                root.style.setProperty('--surface', '#f8fafc');
                root.style.setProperty('--surface-light', '#f1f5f9');
                root.style.setProperty('--text-primary', '#1e293b');
                root.style.setProperty('--text-secondary', '#64748b');
                root.style.setProperty('--border', '#e2e8f0');
                break;
            case 'dark':
                root.style.setProperty('--background', '#0a0a0a');
                root.style.setProperty('--surface', '#1a1a1a');
                root.style.setProperty('--surface-light', '#2a2a2a');
                root.style.setProperty('--text-primary', '#ffffff');
                root.style.setProperty('--text-secondary', '#a1a1aa');
                root.style.setProperty('--border', '#374151');
                break;
            case 'system':
                const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                this.applyTheme(prefersDark ? 'dark' : 'light');
                break;
        }
    }

    clearMemory() {
        const confirmDialog = this.createConfirmDialog(
            'Borrar Memoria',
            '¿Estás seguro de que quieres borrar todo el historial de conversaciones? Esta acción no se puede deshacer.',
            () => {
                localStorage.removeItem('orzionProChat');
                this.showToast('Memoria borrada correctamente');
            }
        );
        document.body.appendChild(dialog);
    }

    logout() {
        const confirmDialog = this.createConfirmDialog(
            'Cerrar Sesión',
            '¿Estás seguro de que quieres cerrar sesión?',
            () => {
                localStorage.clear();
                window.location.href = 'index.html';
            }
        );
        document.body.appendChild(dialog);
    }

    createConfirmDialog(title, message, onConfirm) {
        const dialog = document.createElement('div');
        dialog.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease-out;
        `;

        dialog.innerHTML = `
            <div style="
                background: var(--surface);
                border: 1px solid var(--border);
                border-radius: 12px;
                padding: 24px;
                max-width: 400px;
                width: 90%;
                animation: scaleIn 0.3s ease-out;
            ">
                <h3 style="margin: 0 0 16px 0; font-size: 18px;">${title}</h3>
                <p style="margin: 0 0 24px 0; color: var(--text-secondary); line-height: 1.5;">${message}</p>
                <div style="display: flex; gap: 12px; justify-content: flex-end;">
                    <button class="cancel-btn" style="
                        padding: 8px 16px;
                        background: transparent;
                        color: var(--text-secondary);
                        border: 1px solid var(--border);
                        border-radius: 6px;
                        cursor: pointer;
                        transition: var(--transition);
                    ">Cancelar</button>
                    <button class="confirm-btn" style="
                        padding: 8px 16px;
                        background: #ef4444;
                        color: white;
                        border: none;
                        border-radius: 6px;
                        cursor: pointer;
                        transition: var(--transition);
                    ">Confirmar</button>
                </div>
            </div>
        `;

        const cancelBtn = dialog.querySelector('.cancel-btn');
        const confirmBtn = dialog.querySelector('.confirm-btn');

        cancelBtn.addEventListener('click', () => {
            dialog.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => dialog.remove(), 300);
        });

        confirmBtn.addEventListener('click', () => {
            onConfirm();
            dialog.style.animation = 'fadeOut 0.3s ease-out';
            setTimeout(() => dialog.remove(), 300);
        });

        // Close on background click
        dialog.addEventListener('click', (e) => {
            if (e.target === dialog) {
                cancelBtn.click();
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', function escapeHandler(e) {
            if (e.key === 'Escape') {
                cancelBtn.click();
                document.removeEventListener('keydown', escapeHandler);
            }
        });

        return dialog;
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
            box-shadow: var(--shadow-lg);
        `;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    setupApiKeyConfiguration() {
        // La API key está configurada por el desarrollador
        // No necesitamos mostrar la configuración al usuario
        console.log('API Key configurada por el desarrollador');
    }

    setupAuthSection() {
        const personalSection = document.querySelector('.settings-section:nth-child(2) .settings-options');
        if (personalSection && this.supabase) {
            const authOption = document.createElement('div');
            authOption.className = 'settings-option auth-section';

            if (this.supabase.isAuthenticated()) {
                const user = this.supabase.getUser();
                authOption.innerHTML = `
                    <div class="option-icon">👤</div>
                    <div class="option-content">
                        <h4>Cuenta</h4>
                        <p>Conectado como: ${user.email}</p>
                        <button id="signOutBtn" class="auth-btn signout-btn">Cerrar Sesión</button>
                    </div>
                `;

                const signOutBtn = authOption.querySelector('#signOutBtn');
                signOutBtn.addEventListener('click', async () => {
                    try {
                        await this.supabase.signOut();
                        this.setupAuthSection(); // Refresh section
                    } catch (error) {
                        console.error('Error signing out:', error);
                    }
                });
            } else {
                authOption.innerHTML = `
                    <div class="option-icon">🔐</div>
                    <div class="option-content">
                        <h4>Autenticación</h4>
                        <p>Inicia sesión para sincronizar tus datos</p>
                        <div class="auth-form">
                            <input type="email" id="authEmail" placeholder="Email" class="auth-input">
                            <input type="password" id="authPassword" placeholder="Contraseña" class="auth-input">
                            <div class="auth-buttons">
                                <button id="signInBtn" class="auth-btn">Iniciar Sesión</button>
                                <button id="signUpBtn" class="auth-btn">Registrarse</button>
                            </div>
                        </div>
                    </div>
                `;

                const emailInput = authOption.querySelector('#authEmail');
                const passwordInput = authOption.querySelector('#authPassword');
                const signInBtn = authOption.querySelector('#signInBtn');
                const signUpBtn = authOption.querySelector('#signUpBtn');

                signInBtn.addEventListener('click', async () => {
                    try {
                        await this.supabase.signInWithEmail(emailInput.value, passwordInput.value);
                        this.setupAuthSection(); // Refresh section
                    } catch (error) {
                        this.showToast('Error al iniciar sesión: ' + error.message, 'error');
                    }
                });

                signUpBtn.addEventListener('click', async () => {
                    try {
                        await this.supabase.signUpWithEmail(emailInput.value, passwordInput.value);
                        this.showToast('Registro exitoso. Revisa tu email para confirmar.');
                    } catch (error) {
                        this.showToast('Error al registrarse: ' + error.message, 'error');
                    }
                });
            }

            personalSection.insertBefore(authOption, personalSection.firstChild);
        }
    }
}

// Supabase Manager Class (Assuming this class exists elsewhere or needs to be defined)
class SupabaseManager {
    constructor(url, anonKey) {
        this.url = url;
        this.anonKey = anonKey;
        this.supabaseClient = supabase.createClient(url, anonKey);
        this.user = null;
        this.initAuth();
    }

    async initAuth() {
        const { data: { user } } = await this.supabaseClient.auth.getUser();
        this.user = user;
    }

    isAuthenticated() {
        return !!this.user;
    }

    getUser() {
        return this.user;
    }

    async signInWithEmail(email, password) {
        const { data, error } = await this.supabaseClient.auth.signInWithPassword({
            email: email,
            password: password,
        });
        if (!error) {
            this.user = data.user;
        } else {
            throw error;
        }
    }

    async signUpWithEmail(email, password) {
        const { data, error } = await this.supabaseClient.auth.signUp({
            email: email,
            password: password,
        });
        if (error) {
            throw error;
        }
        // You might want to handle email confirmation flow here
    }

    async signOut() {
        await this.supabaseClient.auth.signOut();
        this.user = null;
    }
}


document.addEventListener('DOMContentLoaded', function() {
    // API Key configuration
    setupApiKeyConfiguration();

    // Clear memory functionality
    const clearMemoryBtn = document.getElementById('clearMemoryBtn');
    if (clearMemoryBtn) {
        clearMemoryBtn.addEventListener('click', function() {
            if (confirm('¿Estás seguro de que quieres borrar todo el historial de conversaciones?')) {
                localStorage.removeItem('orzionProChat');
                showToast('Historial borrado exitosamente');

                // Redirect to chat after a short delay
                setTimeout(() => {
                    window.location.href = 'chat.html';
                }, 1500);
            }
        });
    }

    // Theme selector
    const themeSelector = document.getElementById('themeSelector');
    if (themeSelector) {
        // Load saved theme
        const savedTheme = localStorage.getItem('orzionTheme') || 'dark';
        themeSelector.value = savedTheme;

        themeSelector.addEventListener('change', function() {
            const theme = this.value;
            localStorage.setItem('orzionTheme', theme);
            applyTheme(theme);
            showToast('Tema actualizado');
        });

        // Apply theme on load
        applyTheme(savedTheme);
    }

    // Logout functionality
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
                // Clear all data
                localStorage.clear();
                showToast('Sesión cerrada');

                // Redirect to home after a short delay
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            }
        });
    }
});

function setupApiKeyConfiguration() {
    // La API key está configurada por el desarrollador
    // No necesitamos mostrar la configuración al usuario
    console.log('API Key configurada por el desarrollador');
}

// Add this function if it's not defined elsewhere
function applyTheme(theme) {
    const root = document.documentElement;

    switch (theme) {
        case 'light':
            root.style.setProperty('--background', '#ffffff');
            root.style.setProperty('--surface', '#f8fafc');
            root.style.setProperty('--surface-light', '#f1f5f9');
            root.style.setProperty('--text-primary', '#1e293b');
            root.style.setProperty('--text-secondary', '#64748b');
            root.style.setProperty('--border', '#e2e8f0');
            break;
        case 'dark':
            root.style.setProperty('--background', '#0a0a0a');
            root.style.setProperty('--surface', '#1a1a1a');
            root.style.setProperty('--surface-light', '#2a2a2a');
            root.style.setProperty('--text-primary', '#ffffff');
            root.style.setProperty('--text-secondary', '#a1a1aa');
            root.style.setProperty('--border', '#374151');
            break;
        case 'system':
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            applyTheme(prefersDark ? 'dark' : 'light');
            break;
    }
}

// Add this function if it's not defined elsewhere
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    const bgColor = type === 'success' ? 'var(--primary-color, #4CAF50)' : '#ef4444'; // Default primary color if not defined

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
        box-shadow: var(--shadow-lg, 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06));
    `;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Initialize settings manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SettingsManager();

    // Add smooth transitions to profile section
    const profileSection = document.querySelector('.profile-section');
    if (profileSection) {
        profileSection.style.animation = 'slideInDown 0.5s ease-out';
    }

    // Animate settings sections
    const settingsSections = document.querySelectorAll('.settings-section');
    settingsSections.forEach((section, index) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(20px)';
        section.style.animation = `slideInUp 0.5s ease-out ${index * 0.1}s forwards`;
    });
});

// Add animations
const settingsStyles = `
    @keyframes fadeIn {
        from { opacity: 0; }
        to { opacity: 1; }
    }

    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }

    @keyframes scaleIn {
        from { transform: scale(0.9); opacity: 0; }
        to { transform: scale(1); opacity: 1; }
    }

    @keyframes slideInDown {
        from { transform: translateY(-20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }

    @keyframes slideInUp {
        from { transform: translateY(20px); opacity: 0; }
        to { transform: translateY(0); opacity: 1; }
    }

    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }

    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }

    .cancel-btn:hover {
        background: var(--surface-light) !important;
        color: var(--text-primary) !important;
    }

    .confirm-btn:hover {
        background: #dc2626 !important;
    }

    .auth-section {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        background-color: var(--surface);
        border: 1px solid var(--border);
        border-radius: 8px;
        margin-bottom: 16px;
    }

    .auth-section .option-icon {
        font-size: 24px;
    }

    .auth-section .option-content h4 {
        margin: 0 0 4px 0;
        color: var(--text-primary);
    }

    .auth-section .option-content p {
        margin: 0 0 8px 0;
        color: var(--text-secondary);
        font-size: 14px;
    }

    .auth-form {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .auth-input {
        padding: 8px;
        border: 1px solid var(--border);
        border-radius: 4px;
        background-color: var(--surface-light);
        color: var(--text-primary);
    }

    .auth-buttons {
        display: flex;
        gap: 8px;
        margin-top: 8px;
    }

    .auth-btn {
        padding: 8px 12px;
        border: none;
        border-radius: 4px;
        cursor: pointer;
        font-weight: bold;
        transition: background-color 0.3s ease;
    }

    .signout-btn {
        background-color: #ef4444;
        color: white;
    }
    .signout-btn:hover {
        background-color: #dc2626;
    }

    #signInBtn {
        background-color: var(--primary-color, #3b82f6);
        color: white;
    }
    #signInBtn:hover {
        background-color: #2563eb;
    }

    #signUpBtn {
        background-color: var(--surface-light);
        color: var(--text-primary);
        border: 1px solid var(--border);
    }
    #signUpBtn:hover {
        background-color: var(--surface);
    }
`;

const settingsStyleSheet = document.createElement('style');
settingsStyleSheet.textContent = settingsStyles;
document.head.appendChild(settingsStyleSheet);

// Ensure Supabase is globally available or imported
// Example: import { createClient } from '@supabase/supabase-js';
// For this example, assuming 'supabase' object is globally available
// If not, you'd need to import it:
// import { createClient } from '@supabase/supabase-js';
// const supabase = createClient('https://sgrgafsyetebdkdkdqhp.supabase.co', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNncmdhZnN5ZXRlYmRrZGtkcWhwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ4NDY2NzUsImV4cCI6MjA3MDQyMjY3NX0.Z5-twvwI3SwpibP3z7G6FEYVTYJBmUwg33_WXkxnUV8');