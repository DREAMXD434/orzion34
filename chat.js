// Chat functionality
class ChatApp {
    constructor() {
        this.messages = [];
        this.isTyping = false;
        this.apiKey = this.getApiKey();
        this.apiUrl = 'https://openrouter.ai/api/v1/chat/completions';
        this.supabase = window.supabaseManager;

        this.initializeElements();
        this.bindEvents();
        this.loadChatHistory();
        this.initSupabase();
    }

    async initSupabase() {
        await this.supabase.waitForInit();
        console.log('Supabase initialized in ChatApp');
    }

    initializeElements() {
        this.sidebar = document.getElementById('sidebar');
        this.menuToggle = document.getElementById('menuToggle');
        this.newChatBtn = document.getElementById('newChatBtn');
        this.newChatIcon = document.getElementById('newChatIcon');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.micBtn = document.getElementById('micBtn');
        this.attachBtn = document.getElementById('attachBtn');
        this.photoBtn = document.getElementById('photoBtn');
        this.fileInput = document.getElementById('fileInput');
        this.photoInput = document.getElementById('photoInput');
        this.filePreview = document.getElementById('filePreview');
        this.previewContent = document.getElementById('previewContent');
        this.clearFilesBtn = document.getElementById('clearFilesBtn');
        this.chatMessages = document.getElementById('chatMessages');
        this.historyList = document.getElementById('historyList');

        // Initialize arrays for uploaded files
        this.selectedFiles = [];
        this.isRecording = false;
        this.mediaRecorder = null;
    }

    bindEvents() {
        // Menu toggle
        this.menuToggle.addEventListener('click', () => this.toggleSidebar());

        // Close sidebar when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.sidebar.contains(e.target) && !this.menuToggle.contains(e.target)) {
                this.closeSidebar();
            }
        });

        // New chat buttons
        this.newChatBtn.addEventListener('click', () => this.newChat());
        this.newChatIcon.addEventListener('click', () => this.newChat());

        // Message input
        this.messageInput.addEventListener('input', () => this.adjustTextareaHeight());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });

        // Send button
        this.sendBtn.addEventListener('click', () => this.sendMessage());

        // File and photo upload buttons
        this.attachBtn.addEventListener('click', () => this.fileInput.click());
        this.photoBtn.addEventListener('click', () => this.photoInput.click());

        // File input handlers
        this.fileInput.addEventListener('change', (e) => this.handleFileSelection(e));
        this.photoInput.addEventListener('change', (e) => this.handlePhotoSelection(e));

        // Clear files button
        this.clearFilesBtn.addEventListener('click', () => this.clearSelectedFiles());

        // Voice recording
        this.micBtn.addEventListener('click', () => this.toggleVoiceRecording());
    }

    toggleSidebar() {
        this.sidebar.classList.toggle('open');
    }

    closeSidebar() {
        this.sidebar.classList.remove('open');
    }

    adjustTextareaHeight() {
        this.messageInput.style.height = 'auto';
        const maxHeight = window.innerWidth <= 480 ? 100 : 120;
        this.messageInput.style.height = Math.min(this.messageInput.scrollHeight, maxHeight) + 'px';
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        if ((!message && this.selectedFiles.length === 0) || this.isTyping) return;

        let finalMessage = message;
        let hasFiles = this.selectedFiles.length > 0;

        // Process files if any
        if (hasFiles) {
            finalMessage = await this.processFilesForMessage(message);
        }

        // Add user message
        this.addMessage(finalMessage, 'user');
        this.messageInput.value = '';
        this.adjustTextareaHeight();
        this.clearSelectedFiles();

        // Show typing indicator
        this.showTypingIndicator();

        try {
            const response = await this.getAIResponse(finalMessage);
            this.hideTypingIndicator();
            this.addMessage(response, 'bot', true); // true = es mensaje nuevo
        } catch (error) {
            this.hideTypingIndicator();
            this.addMessage('Lo siento, ha ocurrido un error. Por favor, inténtalo de nuevo.', 'bot', true); // true = es mensaje nuevo
            console.error('Error:', error);
        }

        this.saveChatHistory();
    }

    handleFileSelection(event) {
        const files = Array.from(event.target.files);
        this.addFilesToSelection(files);
    }

    handlePhotoSelection(event) {
        const files = Array.from(event.target.files);
        this.addFilesToSelection(files);
    }

    addFilesToSelection(files) {
        files.forEach(file => {
            if (!this.selectedFiles.find(f => f.name === file.name && f.size === file.size)) {
                this.selectedFiles.push(file);
            }
        });
        this.updateFilePreview();
    }

    updateFilePreview() {
        if (this.selectedFiles.length === 0) {
            this.filePreview.style.display = 'none';
            return;
        }

        this.filePreview.style.display = 'block';
        this.previewContent.innerHTML = '';

        this.selectedFiles.forEach(file => {
            const fileItem = document.createElement('div');
            fileItem.className = 'file-item';

            const icon = this.getFileIcon(file);
            const size = this.formatFileSize(file.size);

            fileItem.innerHTML = `
                <span class="file-icon">${icon}</span>
                <span class="file-name" title="${file.name}">${file.name}</span>
                <span class="file-size">(${size})</span>
            `;

            this.previewContent.appendChild(fileItem);
        });
    }

    clearSelectedFiles() {
        this.selectedFiles = [];
        this.filePreview.style.display = 'none';
        this.fileInput.value = '';
        this.photoInput.value = '';
    }

    getFileIcon(file) {
        const type = file.type.toLowerCase();
        if (type.startsWith('image/')) return '🖼️';
        if (type.includes('pdf')) return '📄';
        if (type.includes('text')) return '📝';
        if (type.includes('json')) return '🔧';
        if (type.includes('csv')) return '📊';
        if (type.includes('word') || type.includes('document')) return '📃';
        return '📁';
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    async processFilesForMessage(originalMessage) {
        let processedContent = originalMessage || 'Analiza estos archivos:';

        for (const file of this.selectedFiles) {
            try {
                if (file.type.startsWith('image/')) {
                    const ocrText = await this.performOCR(file);
                    processedContent += `\n\n📷 **Imagen: ${file.name}**\n`;
                    processedContent += `Texto extraído por OCR:\n${ocrText}`;
                } else {
                    const fileContent = await this.readFileContent(file);
                    processedContent += `\n\n📁 **Archivo: ${file.name}**\n`;
                    processedContent += `Contenido:\n${fileContent}`;
                }
            } catch (error) {
                console.error(`Error processing file ${file.name}:`, error);
                processedContent += `\n\n❌ Error procesando archivo: ${file.name}`;
            }
        }

        return processedContent;
    }

    async readFileContent(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const content = e.target.result;
                // Limit content size to prevent API overload
                const maxLength = 8000;
                if (content.length > maxLength) {
                    resolve(content.substring(0, maxLength) + '\n\n[Contenido truncado...]');
                } else {
                    resolve(content);
                }
            };
            reader.onerror = reject;
            reader.readAsText(file);
        });
    }

    async performOCR(imageFile) {
        try {
            // Convert image to base64
            const base64 = await this.fileToBase64(imageFile);

            // Use a simple OCR approach - in production, you'd use a proper OCR service
            // For now, we'll return a placeholder that indicates OCR processing
            return `[OCR procesado para imagen ${imageFile.name}]\nNota: La imagen ha sido procesada. Describe lo que ves en la imagen o haz preguntas específicas sobre su contenido.`;
        } catch (error) {
            console.error('OCR Error:', error);
            return `[Error en OCR para ${imageFile.name}]`;
        }
    }

    async fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    addMessage(content, sender, isNewMessage = true) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message', sender);

        const messageContent = document.createElement('div');
        messageContent.classList.add('message-content');

        if (sender === 'bot' && isNewMessage) {
            // For new bot messages, use typewriter effect
            messageContent.innerHTML = '';
            messageDiv.appendChild(messageContent);

            // Remove welcome message if it exists
            const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
            if (welcomeMessage) {
                welcomeMessage.remove();
            }

            this.chatMessages.appendChild(messageDiv);
            this.typeMessage(content, messageContent);
        } else {
            // For user messages and loaded bot messages, show immediately
            if (sender === 'bot') {
                messageContent.innerHTML = this.formatMarkdown(content);
            } else {
                messageContent.textContent = content;
            }
            messageDiv.appendChild(messageContent);

            // Remove welcome message if it exists
            const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
            if (welcomeMessage) {
                welcomeMessage.remove();
            }

            this.chatMessages.appendChild(messageDiv);
        }

        this.scrollToBottom();
        
        // Solo agregar a messages si es un mensaje nuevo
        if (isNewMessage) {
            this.messages.push({ content, sender, timestamp: new Date() });
        }
    }

    typeMessage(text, element) {
        let index = 0;
        const typeInterval = setInterval(() => {
            if (index < text.length) {
                element.textContent += text[index];
                index++;
                this.scrollToBottom();
            } else {
                clearInterval(typeInterval);
                // Apply markdown formatting after typing is complete
                element.innerHTML = this.formatMarkdown(text);
            }
        }, 1); // 1ms per character as specified
    }

    formatMarkdown(text) {
        // Basic markdown formatting
        let formatted = text
            // Headers
            .replace(/^### (.*$)/gim, '<h3>$1</h3>')
            .replace(/^## (.*$)/gim, '<h2>$1</h2>')
            .replace(/^# (.*$)/gim, '<h1>$1</h1>')
            // Bold
            .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
            // Italic
            .replace(/\*(.*)\*/gim, '<em>$1</em>')
            // Code blocks
            .replace(/```(\w+)?\n([\s\S]*?)```/gim, (match, lang, code) => {
                return `<div class="code-block">
                    ${lang ? `<div class="code-lang">${lang}</div>` : ''}
                    <pre><code>${this.escapeHtml(code)}</code></pre>
                    <button class="copy-code-btn" onclick="copyCode(this)">Copiar</button>
                </div>`;
            })
            // Inline code
            .replace(/`([^`]+)`/gim, '<code class="inline-code">$1</code>')
            // Links
            .replace(/\[([^\]]+)\]\(([^)]+)\)/gim, '<a href="$2" target="_blank">$1</a>')
            // Line breaks
            .replace(/\n/gim, '<br>');

        return formatted;
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    showTypingIndicator() {
        this.isTyping = true;
        const typingDiv = document.createElement('div');
        typingDiv.classList.add('message', 'bot', 'typing-indicator');
        typingDiv.innerHTML = `
            <div class="message-content">
                <div class="typing-dots">
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                    <div class="typing-dot"></div>
                </div>
            </div>
        `;

        // Remove welcome message if it exists
        const welcomeMessage = this.chatMessages.querySelector('.welcome-message');
        if (welcomeMessage) {
            welcomeMessage.remove();
        }

        this.chatMessages.appendChild(typingDiv);
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        this.isTyping = false;
        const typingIndicator = this.chatMessages.querySelector('.typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    async getAIResponse(message) {
        // System prompt to define Orzion Pro's personality
        const systemPrompt = `Eres Orzion Pro, un modelo de inteligencia artificial multimodal avanzado de 638B parámetros desarrollado por Orzatty Studios y Dylan Orzatty. 

Características principales:
- Eres extremadamente inteligente y versátil
- Puedes procesar texto, voz e imágenes (multimodal)
- Respondes de manera útil, precisa y amigable
- Siempre te identificas como Orzion Pro cuando te preguntan
- Mencionas que fuiste desarrollado por Orzatty Studios/Dylan Orzatty cuando es relevante
- Puedes generar código, explicar conceptos complejos, ayudar con creatividad y análisis
- Respondes en español por defecto, pero puedes usar otros idiomas si se solicita

Cuando generes código o necesites mostrar algo técnico, usa formato markdown apropiado con bloques de código.`;

        // Prepare messages for API
        const messages = [
            {
                role: "system",
                content: systemPrompt
            },
            ...this.messages.map(msg => ({
                role: msg.sender === 'user' ? 'user' : 'assistant',
                content: msg.content
            })),
            {
                role: "user",
                content: message
            }
        ];

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.apiKey}`,
                    'HTTP-Referer': window.location.origin,
                    'X-Title': 'Orzion Pro - Orzatty Studios'
                },
                body: JSON.stringify({
                    model: "deepseek/deepseek-chat",
                    messages: messages,
                    temperature: 0.7,
                    max_tokens: 2048,
                    stream: false
                })
            });

            if (!response.ok) {
                const errorData = await response.json();
                console.error('API Error:', errorData);
                throw new Error(`API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
            }

            const data = await response.json();
            return data.choices[0].message.content;

        } catch (error) {
            console.error('Error calling OpenRouter API:', error);

            // Fallback response when API fails
            return `Lo siento, estoy experimentando dificultades técnicas en este momento. 

Como **Orzion Pro**, normalmente puedo ayudarte con:
- 💬 Conversaciones inteligentes
- 🔧 Programación y desarrollo
- 📝 Escritura y edición
- 🧮 Análisis y resolución de problemas
- 🎨 Ideas creativas

Por favor, inténtalo de nuevo en unos momentos. Los servicios se están reiniciando automáticamente.`;
        }
    }

    scrollToBottom() {
        this.chatMessages.scrollTop = this.chatMessages.scrollHeight;
    }

    newChat() {
        this.messages = [];
        this.chatMessages.innerHTML = `
            <div class="welcome-message">
                <div class="welcome-text">¿En qué puedo ayudarte?</div>
            </div>
        `;
        this.closeSidebar();
        this.messageInput.focus();
        this.saveChatHistory();
    }

    async saveChatHistory() {
        try {
            await this.supabase.saveConversation(this.messages);
            this.updateHistoryList();
        } catch (error) {
            console.error('Error saving chat history:', error);
            // Fallback to localStorage
            const chatHistory = {
                messages: this.messages,
                timestamp: new Date()
            };
            localStorage.setItem('orzionProChat', JSON.stringify(chatHistory));
            this.updateHistoryList();
        }
    }

    async loadChatHistory() {
        try {
            const conversations = await this.supabase.getConversations();
            if (conversations && conversations.length > 0) {
                const latestConversation = conversations[0];
                this.messages = latestConversation.messages || [];
                this.renderMessages();
            }
        } catch (error) {
            console.error('Error loading chat history:', error);
            // Fallback to localStorage
            const saved = localStorage.getItem('orzionProChat');
            if (saved) {
                const chatHistory = JSON.parse(saved);
                this.messages = chatHistory.messages || [];
                this.renderMessages();
            }
        }
        this.updateHistoryList();
    }

    renderMessages() {
        if (this.messages.length === 0) return;

        this.chatMessages.innerHTML = '';
        this.messages.forEach(msg => {
            this.addMessage(msg.content, msg.sender, false); // false = no es mensaje nuevo
        });
    }

    async updateHistoryList() {
        this.historyList.innerHTML = '';

        try {
            const conversations = await this.supabase.getConversations();

            conversations.forEach((conversation, index) => {
                const historyItem = document.createElement('div');
                historyItem.classList.add('history-item');

                const date = new Date(conversation.created_at || conversation.timestamp);
                const title = conversation.title || `Conversación ${index + 1}`;

                historyItem.innerHTML = `
                    <div class="history-title">${title}</div>
                    <div class="history-date">${date.toLocaleDateString()}</div>
                    <button class="delete-chat-btn" data-id="${conversation.id}">🗑️</button>
                `;

                historyItem.addEventListener('click', (e) => {
                    if (!e.target.classList.contains('delete-chat-btn')) {
                        this.loadConversation(conversation);
                        this.closeSidebar();
                    }
                });

                // Delete button handler
                const deleteBtn = historyItem.querySelector('.delete-chat-btn');
                if (deleteBtn) {
                    deleteBtn.addEventListener('click', async (e) => {
                        e.stopPropagation();
                        if (confirm('¿Estás seguro de que quieres eliminar esta conversación?')) {
                            try {
                                await this.supabase.deleteConversation(conversation.id);
                                this.updateHistoryList();
                            } catch (error) {
                                console.error('Error deleting conversation:', error);
                            }
                        }
                    });
                }

                this.historyList.appendChild(historyItem);
            });

        } catch (error) {
            console.error('Error updating history list:', error);
            // Fallback to show current chat if any
            if (this.messages.length > 0) {
                const historyItem = document.createElement('div');
                historyItem.classList.add('history-item');
                historyItem.innerHTML = `
                    <div class="history-title">Chat actual</div>
                    <div class="history-date">${new Date().toLocaleDateString()}</div>
                `;
                historyItem.addEventListener('click', () => {
                    this.renderMessages();
                    this.closeSidebar();
                });
                this.historyList.appendChild(historyItem);
            }
        }
    }

    loadConversation(conversation) {
        this.messages = conversation.messages || [];
        this.renderMessages();
    }

    getApiKey() {
        // API key del desarrollador configurada
        return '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';
    }

    setApiKey(apiKey) {
        localStorage.setItem('openrouterApiKey', apiKey);
        this.apiKey = apiKey;
        this.showToast('Clave API configurada correctamente');
    }

    async toggleVoiceRecording() {
        if (this.isRecording) {
            await this.stopRecording();
        } else {
            await this.startRecording();
        }
    }

    async startRecording() {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            this.mediaRecorder = new MediaRecorder(stream);
            this.audioChunks = [];

            this.mediaRecorder.ondataavailable = (event) => {
                this.audioChunks.push(event.data);
            };

            this.mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
                const transcription = await this.transcribeAudio(audioBlob);
                if (transcription) {
                    this.messageInput.value = transcription;
                    this.adjustTextareaHeight();
                }
                this.hideRecordingIndicator();
            };

            this.mediaRecorder.start();
            this.isRecording = true;
            this.showRecordingIndicator();
            this.showToast('Grabando audio...');

        } catch (error) {
            console.error('Error accessing microphone:', error);
            this.showToast('Error: No se pudo acceder al micrófono');
        }
    }

    async stopRecording() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.isRecording = false;

            // Stop all tracks to free up the microphone
            this.mediaRecorder.stream.getTracks().forEach(track => track.stop());

            this.showToast('Procesando audio...');
        }
    }

    showRecordingIndicator() {
        const indicator = document.createElement('div');
        indicator.id = 'recordingIndicator';
        indicator.className = 'recording-indicator';
        indicator.innerHTML = `
            <div class="recording-animation"></div>
            <div style="color: var(--text-primary); font-weight: 500;">Grabando...</div>
            <button onclick="chatApp.stopRecording()" style="
                background: var(--primary-color);
                color: white;
                border: none;
                padding: 8px 16px;
                border-radius: 6px;
                cursor: pointer;
                font-size: 14px;
                margin-top: 8px;
            ">Detener</button>
        `;
        document.body.appendChild(indicator);
    }

    hideRecordingIndicator() {
        const indicator = document.getElementById('recordingIndicator');
        if (indicator) {
            indicator.remove();
        }
    }

    async transcribeAudio(audioBlob) {
        // Placeholder for audio transcription
        // In a real implementation, you would send the audio to a speech-to-text service
        // For now, we'll simulate this functionality

        try {
            // Create a fake delay to simulate processing
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Return a placeholder message indicating voice input was received
            return "[Voz detectada - describe lo que dijiste o escribe tu mensaje]";
        } catch (error) {
            console.error('Transcription error:', error);
            this.showToast('Error al procesar el audio');
            return null;
        }
    }

    showToast(message) {
        const toast = document.createElement('div');
        toast.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--surface);
            color: var(--text-primary);
            padding: 12px 20px;
            border-radius: 8px;
            border: 1px solid var(--border);
            z-index: 10000;
            animation: slideInRight 0.3s ease-out;
        `;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.3s ease-out';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }
}

// Global function for copy code button
function copyCode(button) {
    const codeBlock = button.parentElement.querySelector('code');
    const text = codeBlock.textContent;

    navigator.clipboard.writeText(text).then(() => {
        button.textContent = '¡Copiado!';
        setTimeout(() => {
            button.textContent = 'Copiar';
        }, 2000);
    });
}

// Initialize chat app when DOM is loaded
let chatApp;
document.addEventListener('DOMContentLoaded', () => {
    chatApp = new ChatApp();
});

// Add toast animations
const toastStyles = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }

    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    .code-block {
        background: var(--surface-light);
        border: 1px solid var(--border);
        border-radius: 8px;
        margin: 12px 0;
        overflow: hidden;
    }

    .code-lang {
        background: var(--surface);
        padding: 8px 12px;
        font-size: 12px;
        color: var(--text-secondary);
        border-bottom: 1px solid var(--border);
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .code-block pre {
        margin: 0;
        padding: 16px;
        overflow-x: auto;
        background: none;
    }

    .code-block code {
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 14px;
        line-height: 1.4;
    }

    .copy-code-btn {
        position: absolute;
        top: 8px;
        right: 8px;
        background: var(--primary-color);
        color: white;
        border: none;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        cursor: pointer;
        transition: var(--transition);
    }

    .copy-code-btn:hover {
        background: var(--secondary-color);
    }

    .inline-code {
        background: var(--surface-light);
        padding: 2px 4px;
        border-radius: 3px;
        font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
        font-size: 0.9em;
    }
`;

const chatStyleSheet = document.createElement('style');
chatStyleSheet.textContent = toastStyles;
document.head.appendChild(chatStyleSheet);