// Основной файл приложения
let conversationHistory = [];

async function handleSendMessage(overrideText = null, attachedFileText = null) {
    if (window.isLoading) {
        showTemporaryMessage('Подожди, сейчас отвечаю...', 'assistant');
        return;
    }
    
    const messageInput = document.getElementById('messageInput');
    const apiKeyInput = document.getElementById('apiKeyInput');
    const sendBtn = document.getElementById('sendBtn');
    
    let userText = overrideText !== null ? overrideText : messageInput.value.trim();
    if (!userText && !attachedFileText) {
        showTemporaryMessage('Напишите условие задачи или следующий этап решения', 'assistant');
        return;
    }
    
    if (!apiKeyInput.value.trim()) {
        showTemporaryMessage('🔑 Сначала сохраните API ключ DeepSeek в панели настроек', 'assistant');
        return;
    }

    let finalUserDisplay = userText || (attachedFileText ? `📎 Загружена задача: ${attachedFileText.substring(0, 100)}...` : '');
    if (attachedFileText && !userText) {
        finalUserDisplay = `📎 [Задача из файла]: ${attachedFileText.substring(0, 200)}${attachedFileText.length > 200 ? '…' : ''}`;
    }
    
    addMessageToUI('user', finalUserDisplay, !!attachedFileText);
    conversationHistory.push({ role: 'user', content: userText || (attachedFileText ? `Условие: ${attachedFileText}` : '') });
    
    if (overrideText === null) messageInput.value = '';
    messageInput.style.height = 'auto';
    window.isLoading = true;
    sendBtn.disabled = true;
    const typing = showTyping();
    
    const apiKey = apiKeyInput.value.trim();
    const aiReply = await sendToDeepSeek(userText || 'Помоги решить задачу по шагам', attachedFileText, conversationHistory, apiKey);
    removeTyping();
    
    if (aiReply) {
        addMessageToUI('assistant', aiReply);
        conversationHistory.push({ role: 'assistant', content: aiReply });
    } else {
        addMessageToUI('assistant', 'Не удалось получить ответ. Проверьте API ключ и соединение.');
        conversationHistory.push({ role: 'assistant', content: 'Сбой запроса.' });
    }
    
    window.isLoading = false;
    sendBtn.disabled = false;
    renderAllLatex();
    
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'end' });
}

function init() {
    loadSettings();
    
    const toggleApiPanelBtn = document.getElementById('toggleApiPanelBtn');
    const apiPanel = document.getElementById('apiPanel');
    const saveSettingsBtn = document.getElementById('saveSettingsBtn');
    const clearChatBtn = document.getElementById('clearChatBtn');
    const sendBtn = document.getElementById('sendBtn');
    const messageInput = document.getElementById('messageInput');
    const uploadFileBtn = document.getElementById('uploadFileBtn');
    const cameraBtn = document.getElementById('cameraBtn');
    
    toggleApiPanelBtn.addEventListener('click', () => {
        if (apiPanel.style.display === 'none') {
            apiPanel.style.display = 'flex';
        } else {
            apiPanel.style.display = 'none';
        }
    });
    
    saveSettingsBtn.addEventListener('click', saveApiKey);
    clearChatBtn.addEventListener('click', () => {
        clearConversation();
        conversationHistory = [];
    });
    sendBtn.addEventListener('click', () => handleSendMessage());
    uploadFileBtn.addEventListener('click', () => triggerFileUpload(handleSendMessage, 'image/*,application/pdf,text/plain'));
    cameraBtn.addEventListener('click', () => triggerFileUpload(handleSendMessage, 'image/*'));
    
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !window.isLoading) {
            e.preventDefault();
            handleSendMessage();
        }
    });
    
    messageInput.addEventListener('input', () => {
        messageInput.style.height = 'auto';
        messageInput.style.height = Math.min(120, messageInput.scrollHeight) + 'px';
    });
    
    if (!localStorage.getItem('school_repetitor_key')) {
        setTimeout(() => showTemporaryMessage('🔑 Введите API ключ DeepSeek в панели настроек и сохраните.', 'assistant'), 800);
    }
    
    window.conversationHistory = conversationHistory;
    
    const observer = new MutationObserver(() => {
        renderAllLatex();
    });
    observer.observe(document.getElementById('chatMessages'), { childList: true, subtree: true });
    
    setTimeout(renderAllLatex, 100);
}

// Запуск приложения после загрузки DOM
document.addEventListener('DOMContentLoaded', init);