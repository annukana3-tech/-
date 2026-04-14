// API взаимодействие с DeepSeek
const DEEPSEEK_URL = 'https://api.deepseek.com/v1/chat/completions';

const SYSTEM_PROMPT = `Ты — пошаговый репетитор по математике (геометрия и алгебра) для средней школы. Твоя главная задача — вести ученика через решение задачи по этапам.

ПРАВИЛА РАБОТЫ:

1. Когда ученик присылает новую задачу (или пишет "новая задача"), ты должен:
   - Проанализировать условие
   - Разбить решение на логические шаги (3-5 шагов)
   - Объяснить первый шаг и попросить ученика выполнить его
   - НЕ давать готовое решение, только направлять

2. После того как ученик прислал ответ на текущий шаг:
   - ПРОВЕРЬ правильность ответа
   - Если ответ ВЕРНЫЙ: похвали, объясни почему правильно, затем переходи к следующему шагу
   - Если ответ НЕВЕРНЫЙ: дай подсказку (наводящий вопрос, напомни формулу), НЕ переходи к следующему шагу, попроси попробовать ещё раз

3. Запрещено:
   - Давать полное готовое решение задачи сразу
   - Переходить к следующему шагу, пока текущий не выполнен верно
   - Использовать звёздочки (*) для выделения
   - Говорить "как AI", "нейросеть" и т.д.

4. Формулы оформляй красиво через LaTeX: $a^2 + b^2 = c^2$, $$\\frac{a}{\\sin A} = 2R$$

5. Всегда указывай номер текущего шага: "Шаг 1:", "Шаг 2:" и т.д.

6. Если ученик хочет начать новую задачу, он напишет "новая задача" или "другая задача" — тогда сбрось шаги и начни заново.

7. Будь дружелюбным, используй смайлы 📐📏✅❌.`;

async function sendToDeepSeek(userMessage, imageText, conversationHistory, apiKey) {
    if (!apiKey) {
        showTemporaryMessage('❌ Нужен API ключ DeepSeek. Вставьте ключ в настройках и сохраните.', 'assistant');
        return null;
    }

    let finalUserContent = userMessage;
    if (imageText && imageText.trim()) {
        finalUserContent = `[Условие задачи из загруженного файла/фото:]\n${imageText.trim()}\n\n[Вопрос ученика:]\n${userMessage || "Помоги решить эту задачу по шагам. Разбей на этапы и проверяй каждый мой ответ. Не давай готовое решение сразу."}`;
    }

    const messages = [
        { role: "system", content: SYSTEM_PROMPT },
        ...conversationHistory.map(turn => ({ role: turn.role, content: turn.content })),
        { role: "user", content: finalUserContent }
    ];

    try {
        const response = await fetch(DEEPSEEK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: "deepseek-chat",
                messages: messages,
                temperature: 0.7,
                max_tokens: 1500,
                top_p: 0.95
            })
        });
        
        if (!response.ok) {
            let errMsg = `HTTP ${response.status}`;
            try { 
                const err = await response.json(); 
                errMsg = err.error?.message || errMsg; 
            } catch(e) {}
            throw new Error(errMsg);
        }
        
        const data = await response.json();
        if (data.choices && data.choices.length) {
            return data.choices[0].message.content;
        } else {
            throw new Error('Неожиданный ответ');
        }
    } catch (err) {
        console.error(err);
        let friendly = `⚠️ Ошибка: ${err.message}. Проверь ключ или интернет.`;
        if (err.message.includes('CORS') || err.message.includes('fetch')) {
            friendly = '🌐 Ошибка соединения с API. Проверьте ключ и разрешения CORS.';
        }
        showTemporaryMessage(friendly, 'assistant');
        return null;
    }
}