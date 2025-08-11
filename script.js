// Home page functionality
document.addEventListener('DOMContentLoaded', function() {
    // Preloader mejorado con múltiples etapas
    let loadingStage = 0;
    const loadingMessages = [
        'Inicializando Orzion Pro...',
        'Cargando modelo de IA...',
        'Configurando interfaz...',
        'Optimizando rendimiento...',
        '¡Listo para usar!'
    ];

    const loadingText = document.querySelector('.loading-text');

    const loadingInterval = setInterval(() => {
        if (loadingStage < loadingMessages.length - 1) {
            loadingText.style.opacity = '0';
            setTimeout(() => {
                loadingStage++;
                loadingText.textContent = loadingMessages[loadingStage];
                loadingText.style.opacity = '1';
            }, 200);
        }
    }, 600);

    // Simular tiempo de carga realista
    setTimeout(() => {
        clearInterval(loadingInterval);
        const preloader = document.getElementById('preloader');
        if (preloader) {
            preloader.style.animation = 'fadeOut 0.8s ease-out';
            setTimeout(() => {
                preloader.style.display = 'none';
                // Animar elementos de la página principal
                animatePageElements();
            }, 800);
        }
    }, 3500);

    // Animaciones de elementos de página
    function animatePageElements() {
        const elements = [
            '.brand-header',
            '.ai-logo',
            '.hero-title',
            '.capabilities',
            '.cta-buttons'
        ];

        elements.forEach((selector, index) => {
            const element = document.querySelector(selector);
            if (element) {
                element.style.opacity = '0';
                element.style.transform = 'translateY(30px)';
                setTimeout(() => {
                    element.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
                    element.style.opacity = '1';
                    element.style.transform = 'translateY(0)';
                }, index * 200);
            }
        });
    }

    // Detección de dispositivo táctil
    const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    // Efectos de ripple mejorados para botones (optimizado para móviles)
    document.querySelectorAll('.btn, .donate-btn-card, .settings-option').forEach(button => {
        const clickEvent = isTouchDevice ? 'touchstart' : 'click';
        
        button.addEventListener(clickEvent, function(e) {
            // Prevenir doble activación en dispositivos táctiles
            if (isTouchDevice && e.type === 'touchstart') {
                e.preventDefault();
            }
            const ripple = document.createElement('span');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;

            ripple.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                position: absolute;
                border-radius: 50%;
                transform: scale(0);
                animation: rippleEffect 0.8s cubic-bezier(0.4, 0, 0.2, 1);
                background: radial-gradient(circle, rgba(255, 255, 255, 0.4), rgba(99, 102, 241, 0.2));
                pointer-events: none;
                z-index: 10;
            `;

            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);

            setTimeout(() => {
                ripple.remove();
            }, 800);
        });
    });

    // Efectos de hover suaves para capacidades (solo en dispositivos no táctiles)
    if (!isTouchDevice) {
        document.querySelectorAll('.capability').forEach(capability => {
            capability.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-12px) rotateY(5deg)';
                this.style.boxShadow = '0 20px 40px rgba(99, 102, 241, 0.4)';
            });

            capability.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0) rotateY(0deg)';
                this.style.boxShadow = '';
            });
        });
    } else {
        // Efectos táctiles para dispositivos móviles
        document.querySelectorAll('.capability').forEach(capability => {
            capability.addEventListener('touchstart', function() {
                this.style.transform = 'scale(0.95)';
                this.style.transition = 'transform 0.1s ease';
            });

            capability.addEventListener('touchend', function() {
                this.style.transform = 'scale(1)';
                setTimeout(() => {
                    this.style.transition = '';
                }, 100);
            });
        });
    }

    // Animación del logo AI
    const aiCore = document.querySelector('.ai-core');
    if (aiCore) {
        setInterval(() => {
            aiCore.style.transform = 'translate(-50%, -50%) scale(1.1)';
            setTimeout(() => {
                aiCore.style.transform = 'translate(-50%, -50%) scale(1)';
            }, 300);
        }, 3000);
    }

    // Efectos de partículas flotantes dinámicas
    createFloatingParticles();
});

function createFloatingParticles() {
    const container = document.querySelector('.floating-elements');
    if (!container) return;

    for (let i = 0; i < 15; i++) {
        const particle = document.createElement('div');
        particle.className = 'dynamic-particle';
        particle.style.cssText = `
            position: absolute;
            width: ${Math.random() * 4 + 2}px;
            height: ${Math.random() * 4 + 2}px;
            background: ${['#6366f1', '#8b5cf6', '#06b6d4'][Math.floor(Math.random() * 3)]};
            border-radius: 50%;
            opacity: ${Math.random() * 0.6 + 0.2};
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            animation: floatAround ${Math.random() * 10 + 10}s infinite linear;
        `;
        container.appendChild(particle);
    }
}

// Añadir estilos para partículas dinámicas
const dynamicStyles = `
    @keyframes floatAround {
        0% {
            transform: translate(0, 0) rotate(0deg);
        }
        25% {
            transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px) rotate(90deg);
        }
        50% {
            transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px) rotate(180deg);
        }
        75% {
            transform: translate(${Math.random() * 100 - 50}px, ${Math.random() * 100 - 50}px) rotate(270deg);
        }
        100% {
            transform: translate(0, 0) rotate(360deg);
        }
    }

    .dynamic-particle {
        filter: blur(0.5px);
        box-shadow: 0 0 10px currentColor;
    }

    @keyframes rippleEffect {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }

    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
`;

const styleSheet = document.createElement('style');
styleSheet.textContent = dynamicStyles;
document.head.appendChild(styleSheet);

// Keep original particle animation and button interaction styles
// Particle animation
function createParticles() {
    const particlesBg = document.querySelector('.particles-bg');
    if (!particlesBg) return;

    for (let i = 0; i < 50; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'absolute';
        particle.style.width = Math.random() * 3 + 1 + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = `rgba(${Math.random() * 100 + 155}, ${Math.random() * 100 + 155}, 255, ${Math.random() * 0.5 + 0.2})`;
        particle.style.borderRadius = '50%';
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animation = `float ${Math.random() * 10 + 5}s ease-in-out infinite`;
        particle.style.animationDelay = Math.random() * 5 + 's';
        particlesBg.appendChild(particle);
    }
}

// Enhanced button interactions (kept for potential legacy or specific elements)
const buttons = document.querySelectorAll('.btn');
buttons.forEach(btn => {
    btn.addEventListener('mouseenter', function() {
        this.style.transform = 'translateY(-3px) scale(1.02)';
    });

    btn.addEventListener('mouseleave', function() {
        this.style.transform = 'translateY(0) scale(1)';
    });
});

// Capability cards hover effect (kept for potential legacy or specific elements)
const capabilities = document.querySelectorAll('.capability');
capabilities.forEach(capability => {
    capability.addEventListener('mouseenter', function() {
        this.style.background = 'rgba(255, 255, 255, 0.15)';
        this.style.boxShadow = '0 10px 30px rgba(99, 102, 241, 0.3)';
    });

    capability.addEventListener('mouseleave', function() {
        this.style.background = 'rgba(255, 255, 255, 0.05)';
        this.style.boxShadow = 'none';
    });
});

// Smooth scrolling for any anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Initialize particles (if the original .particles-bg element exists)
createParticles();

// Intersection Observer for animations (kept for compatibility)
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animations (kept for compatibility)
document.querySelectorAll('.capability, .btn, .hero-title').forEach(el => {
    // Ensure elements that are animated by the new animatePageElements function are not double-animated
    if (!el.matches('.hero-title, .capabilities .btn')) { // .capabilities .btn is a specific case
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    }
});

// Keyboard navigation support
document.addEventListener('keydown', function(e) {
    // Support Enter key on buttons
    if (e.key === 'Enter' && e.target.classList.contains('btn')) {
        e.target.click();
    }
});

// PayPal Donation Integration (Placeholder - requires actual PayPal button setup)
// This section is a placeholder and requires actual integration with PayPal's SDK or buttons.
// You would typically have a button with a specific class like 'donate-button'
// and configure it with your PayPal details.

// Example of how you might attach a click handler to a donation button
document.querySelectorAll('.donate-button').forEach(donateBtn => {
    donateBtn.addEventListener('click', function() {
        // In a real scenario, this would trigger a PayPal checkout flow.
        // For now, we'll just log a message.
        console.log('Initiating donation process...');
        // Example: window.open('YOUR_PAYPAL_DONATION_LINK', '_blank');
    });
});