// Обработка файлов и OCR
async function processFile(file) {
    const fileType = file.type;
    const fileName = file.name;
    showTemporaryMessage(`Обработка файла: ${fileName}...`, 'assistant');
    
    if (fileType.startsWith('image/')) {
        const imgUrl = URL.createObjectURL(file);
        try {
            const { data: { text } } = await Tesseract.recognize(imgUrl, 'rus+eng', { 
                logger: m => console.log(m) 
            });
            URL.revokeObjectURL(imgUrl);
            if (text && text.trim().length > 0) {
                return { success: true, text: `[Распознанный текст с изображения:]\n${text.trim()}` };
            } else {
                return { success: false, text: 'Не удалось распознать текст на фото. Попробуй написать задачу вручную.' };
            }
        } catch (err) {
            URL.revokeObjectURL(imgUrl);
            return { success: false, text: `Ошибка OCR: ${err.message}` };
        }
    } 
    else if (fileType === 'text/plain' || fileName.endsWith('.txt')) {
        const text = await file.text();
        return { success: true, text: `[Текст из документа:]\n${text.trim()}` };
    }
    else if (fileType === 'application/pdf') {
        return { success: false, text: 'PDF файлы требуют извлечения текста. Пожалуйста, скопируй условие задачи вручную или загрузи фото/текстовый файл.' };
    }
    else {
        return { success: false, text: 'Неподдерживаемый формат. Загрузите фото (JPG/PNG) или текстовый файл.' };
    }
}

async function onFileSelected(file, handleSendMessageCallback) {
    if (!file) return;
    const result = await processFile(file);
    if (result.success) {
        await handleSendMessageCallback('', result.text);
    } else {
        showTemporaryMessage(result.text, 'assistant');
    }
}

function triggerFileUpload(handleSendMessageCallback, acceptType = 'image/*,application/pdf,text/plain') {
    const fileInput = document.getElementById('fileInput');
    fileInput.accept = acceptType;
    fileInput.onchange = async (e) => {
        if (fileInput.files && fileInput.files[0]) {
            await onFileSelected(fileInput.files[0], handleSendMessageCallback);
            fileInput.value = '';
        }
    };
    fileInput.click();
}