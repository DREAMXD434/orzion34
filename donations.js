
// Donations page functionality
class DonationsManager {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.initializePayPal();
    }

    initializeElements() {
        this.donateButtons = document.querySelectorAll('.donate-btn-card');
        this.customAmountInput = document.getElementById('customAmount');
        this.customDonateBtn = document.getElementById('customDonateBtn');
    }

    bindEvents() {
        // Standard donation buttons
        this.donateButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const amount = e.target.dataset.amount;
                if (amount) {
                    this.processDonation(amount);
                }
            });
        });

        // Custom amount donation
        if (this.customDonateBtn) {
            this.customDonateBtn.addEventListener('click', () => {
                const amount = this.customAmountInput.value;
                if (amount && amount > 0) {
                    this.processDonation(amount);
                } else {
                    this.showToast('Por favor, ingresa una cantidad válida', 'error');
                }
            });
        }

        // Custom amount input validation
        if (this.customAmountInput) {
            this.customAmountInput.addEventListener('input', (e) => {
                const value = e.target.value;
                if (value < 0) {
                    e.target.value = '';
                }
            });

            this.customAmountInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.customDonateBtn.click();
                }
            });
        }

        // Add hover effects to donation cards
        const donationCards = document.querySelectorAll('.donation-card');
        donationCards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                card.style.transform = 'translateY(-8px) scale(1.02)';
                card.style.boxShadow = '0 20px 40px rgba(99, 102, 241, 0.2)';
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0) scale(1)';
                card.style.boxShadow = '';
            });
        });
    }

    processDonation(amount) {
        // Show QR donation instructions
        this.showQRDonationModal(amount);
    }

    showQRDonationModal(amount) {
        const modal = document.createElement('div');
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10000;
            animation: fadeIn 0.3s ease-out;
            padding: 20px;
            box-sizing: border-box;
        `;

        modal.innerHTML = `
            <div style="
                background: var(--surface);
                border: 2px solid var(--primary-color);
                border-radius: 20px;
                padding: 32px;
                max-width: 600px;
                width: 100%;
                text-align: center;
                animation: scaleIn 0.3s ease-out;
                position: relative;
                overflow: hidden;
            ">
                <div style="
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(45deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1));
                    pointer-events: none;
                "></div>
                
                <div style="position: relative; z-index: 1;">
                    <div style="font-size: 48px; margin-bottom: 16px;">💝</div>
                    <h2 style="margin: 0 0 16px 0; font-size: 24px; color: var(--primary-color);">
                        ¡Donación de $${amount} USD!
                    </h2>
                    <p style="margin: 0 0 24px 0; color: var(--text-secondary);">
                        Escanea el código QR con tu aplicación favorita para completar la donación
                    </p>
                    
                    <div style="
                        display: flex;
                        align-items: center;
                        gap: 24px;
                        margin-bottom: 24px;
                        flex-wrap: wrap;
                        justify-content: center;
                    ">
                        <div style="
                            background: white;
                            padding: 16px;
                            border-radius: 12px;
                            box-shadow: var(--shadow-lg);
                        ">
                            <img src="attached_assets/uJKSUx_1754948971327.png" alt="Código QR" style="
                                width: 160px;
                                height: 160px;
                                display: block;
                                border-radius: 8px;
                            ">
                        </div>
                        
                        <div style="
                            flex: 1;
                            min-width: 200px;
                            text-align: left;
                        ">
                            <h3 style="margin: 0 0 16px 0; font-size: 18px; color: var(--primary-color);">📱 Instrucciones:</h3>
                            <div style="display: flex; flex-direction: column; gap: 8px;">
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <span style="
                                        width: 20px;
                                        height: 20px;
                                        background: var(--gradient-primary);
                                        color: white;
                                        border-radius: 50%;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                        font-size: 10px;
                                        font-weight: 600;
                                    ">1</span>
                                    <span style="color: var(--text-primary); font-size: 14px;">Abre tu wallet o cámara</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <span style="
                                        width: 20px;
                                        height: 20px;
                                        background: var(--gradient-primary);
                                        color: white;
                                        border-radius: 50%;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                        font-size: 10px;
                                        font-weight: 600;
                                    ">2</span>
                                    <span style="color: var(--text-primary); font-size: 14px;">Escanea el código QR</span>
                                </div>
                                <div style="display: flex; align-items: center; gap: 8px;">
                                    <span style="
                                        width: 20px;
                                        height: 20px;
                                        background: var(--gradient-primary);
                                        color: white;
                                        border-radius: 50%;
                                        display: flex;
                                        align-items: center;
                                        justify-content: center;
                                        font-size: 10px;
                                        font-weight: 600;
                                    ">3</span>
                                    <span style="color: var(--text-primary); font-size: 14px;">Confirma la transacción</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div style="
                        background: var(--surface-light);
                        border-radius: 12px;
                        padding: 16px;
                        margin-bottom: 24px;
                        border: 1px solid var(--border);
                    ">
                        <p style="margin: 0; font-size: 14px; color: var(--text-secondary);">
                            💰 Tu donación de <strong>$${amount} USD</strong> ayudará a mantener Orzion Pro funcionando y mejorando constantemente
                        </p>
                    </div>

                    <button onclick="this.closest('[style*=\\"position: fixed\\"]').remove()" style="
                        padding: 16px 32px;
                        background: var(--gradient-primary);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        cursor: pointer;
                        font-weight: 600;
                        font-size: 16px;
                        transition: var(--transition);
                    " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                        Entendido
                    </button>
                </div>
            </div>
        `;

        // Close on background click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.remove();
            }
        });

        document.body.appendChild(modal);
    }

    // Funciones de PayPal removidas - ahora usamos QR directo

    showSuccessModal(amount, orderId) {
        const successModal = document.createElement('div');
        successModal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10001;
            animation: fadeIn 0.3s ease-out;
        `;

        successModal.innerHTML = `
            <div style="
                background: var(--surface);
                border: 2px solid var(--primary-color);
                border-radius: 20px;
                padding: 40px;
                max-width: 500px;
                width: 90%;
                text-align: center;
                animation: scaleIn 0.3s ease-out;
                position: relative;
                overflow: hidden;
            ">
                <div style="
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(45deg, rgba(99, 102, 241, 0.1), rgba(139, 92, 246, 0.1));
                    pointer-events: none;
                "></div>
                
                <div style="position: relative; z-index: 1;">
                    <div style="font-size: 64px; margin-bottom: 20px; animation: bounce 1s ease-out;">🎉</div>
                    <h2 style="margin: 0 0 16px 0; font-size: 28px; color: var(--primary-color);">
                        ¡Donación Exitosa!
                    </h2>
                    <p style="margin: 0 0 20px 0; color: var(--text-primary); font-size: 18px;">
                        Has donado <strong>$${amount} USD</strong>
                    </p>
                    <p style="margin: 0 0 20px 0; color: var(--text-secondary); font-size: 14px;">
                        ID de transacción: <code style="background: var(--surface-light); padding: 2px 6px; border-radius: 4px;">${orderId}</code>
                    </p>
                    
                    <div style="
                        background: var(--surface-light);
                        border-radius: 12px;
                        padding: 20px;
                        margin-bottom: 24px;
                        border: 1px solid var(--border);
                    ">
                        <h3 style="margin: 0 0 12px 0; font-size: 16px; color: var(--primary-color);">🚀 Tu contribución ayudará a:</h3>
                        <ul style="
                            text-align: left;
                            color: var(--text-secondary);
                            line-height: 1.8;
                            margin: 0;
                            padding-left: 20px;
                        ">
                            <li>Mantener los servidores de IA activos 24/7</li>
                            <li>Desarrollar nuevas funcionalidades</li>
                            <li>Mejorar la velocidad y precisión del modelo</li>
                            <li>Proporcionar acceso gratuito a más usuarios</li>
                        </ul>
                    </div>

                    <button onclick="this.closest('[style*=\\"position: fixed\\"]').remove()" style="
                        padding: 16px 32px;
                        background: var(--gradient-primary);
                        color: white;
                        border: none;
                        border-radius: 12px;
                        cursor: pointer;
                        font-weight: 600;
                        font-size: 16px;
                        transition: var(--transition);
                    " onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
                        ¡Genial!
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(successModal);

        // Auto cerrar después de 10 segundos
        setTimeout(() => {
            if (document.body.contains(successModal)) {
                successModal.style.animation = 'fadeOut 0.3s ease-out';
                setTimeout(() => successModal.remove(), 300);
            }
        }, 10000);
    }

    saveDonationRecord(amount, orderId) {
        const donations = JSON.parse(localStorage.getItem('orzionDonations') || '[]');
        donations.push({
            amount: parseFloat(amount),
            orderId: orderId,
            timestamp: new Date().toISOString(),
            currency: 'USD'
        });
        localStorage.setItem('orzionDonations', JSON.stringify(donations));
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
}

// Initialize donations manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new DonationsManager();
    
    // Animate donation cards on load
    const donationCards = document.querySelectorAll('.donation-card');
    donationCards.forEach((card, index) => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.animation = `slideInUp 0.6s ease-out ${index * 0.1}s forwards`;
    });
    
    // Animate hero section
    const hero = document.querySelector('.donations-hero');
    if (hero) {
        hero.style.opacity = '0';
        hero.style.transform = 'translateY(-20px)';
        hero.style.animation = 'slideInDown 0.6s ease-out forwards';
    }
});

// Add animation styles
const donationsStyles = `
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
        from { transform: translateY(30px); opacity: 0; }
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
    
    .cancel-donation-btn:hover {
        background: var(--surface-light) !important;
        color: var(--text-primary) !important;
    }
    
    .donation-card.featured {
        position: relative;
        overflow: hidden;
    }
    
    .donation-card.featured::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(45deg, transparent 30%, rgba(255,255,255,0.1) 50%, transparent 70%);
        transform: translateX(-100%);
        animation: shimmer 3s infinite;
    }
    
    @keyframes shimmer {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(100%); }
    }
`;

const donationsStyleSheet = document.createElement('style');
donationsStyleSheet.textContent = donationsStyles;
document.head.appendChild(donationsStyleSheet);
