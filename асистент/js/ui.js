// UI утилиты для отображения сообщений и индикаторов
let isLoading = false;

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, m => m === '&' ? '&amp;' : (m === '<' ? '&lt;' : '&gt;'));
}

function removeAsterisks(text) {
    if (!text) return '';
    return text.replace(/\*/g, '');
}

function addMessageToUI(role, content, isFileNote = false) {
    let cleanedContent = removeAsterisks(content);
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    const roleName = role === 'user' ? '👤 Ученик' : '🎓 Репетитор';
    const bubbleDiv = document.createElement('div');
    bubbleDiv.className = 'bubble';
    let displayContent = cleanedContent.replace(/\n/g, '<br>');
    if (isFileNote && role === 'user') {
        displayContent = `📎 [Файл] ${displayContent}`;
    }
    bubbleDiv.innerHTML = displayContent;
    messageDiv.innerHTML = `<div class="role">${roleName}</div>`;
    messageDiv.appendChild(bubbleDiv);
    
    const chatContainer = document.getElementById('chatMessages');
    chatContainer.appendChild(messageDiv);
    renderAllLatex();
    messageDiv.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return messageDiv;
}

function showTyping() {
    const chatContainer = document.getElementById('chatMessages');
    const typing = document.createElement('div');
    typing.className = 'message assistant';
    typing.id = 'typingIndicator';
    typing.innerHTML = `<div class="role">🎓 Репетитор печатает</div><div class="typing-indicator"><span></span><span></span><span></span></div>`;
    chatContainer.appendChild(typing);
    typing.scrollIntoView({ behavior: 'smooth', block: 'end' });
    return typing;
}

function removeTyping() {
    const el = document.getElementById('typingIndicator');
    if (el) el.remove();
}

function showTemporaryMessage(text, role = 'assistant') {
    const chatContainer = document.getElementById('chatMessages');
    const div = document.createElement('div');
    div.className = `message ${role}`;
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.innerHTML = escapeHtml(text);
    div.innerHTML = `<div class="role">📢 Система</div>`;
    div.appendChild(bubble);
    chatContainer.appendChild(div);
    div.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    renderAllLatex();
    setTimeout(() => div.remove(), 4000);
}

function clearConversation() {
    const chatContainer = document.getElementById('chatMessages');
    while (chatContainer.firstChild) chatContainer.removeChild(chatContainer.firstChild);
    
    const welcome = document.createElement('div');
    welcome.className = 'message assistant';
    welcome.innerHTML = `<div class="role">🎓 Репетитор</div><div class="bubble">
        ✨ Здравствуй! Я — твой пошаговый репетитор по математике.<br>
        📚 Я помогаю решать задачи <strong>по этапам</strong>:<br>
        1️⃣ Ты присылаешь задачу<br>
        2️⃣ Я разбиваю её на логические шаги<br>
        3️⃣ Ты решаешь каждый шаг, а я проверяю<br>
        4️⃣ Если ошибся — даю подсказку, но не перехожу дальше<br>
        5️⃣ Только после правильного ответа переходим к следующему шагу<br><br>
        📐 Формулы отображаются красиво: $S = \pi r^2$, $\\frac{a}{\\sin A} = 2R$<br>
        📎 Можно загрузить фото или документ с задачей.<br>
        💬 Напиши "Новая задача" или просто пришли условие — начнём!
    </div>`;
    chatContainer.appendChild(welcome);
    renderAllLatex();
    window.conversationHistory = [];
}

function saveApiKey() {
    const apiKeyInput = document.getElementById('apiKeyInput');
    const key = apiKeyInput.value.trim();
    if (key) {
        localStorage.setItem('school_repetitor_key', key);
        showTemporaryMessage('✅ Ключ сохранён', 'assistant');
    } else {
        localStorage.removeItem('school_repetitor_key');
        showTemporaryMessage('⚠️ Ключ удалён', 'assistant');
    }
}

function loadSettings() {
    const saved = localStorage.getItem('school_repetitor_key');
    const apiKeyInput = document.getElementById('apiKeyInput');
    if (saved) apiKeyInput.value = saved;
}