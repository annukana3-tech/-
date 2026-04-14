// Рендеринг математических формул с помощью KaTeX
function renderLatexInText(text) {
    if (!text) return text;
    let result = text;
    
    // Обработка display формул ($$...$$)
    result = result.replace(/\$\$([\s\S]*?)\$\$/g, (match, formula) => {
        try {
            return katex.renderToString(formula.trim(), { displayMode: true, throwOnError: false });
        } catch(e) { 
            return match; 
        }
    });
    
    // Обработка inline формул ($...$)
    result = result.replace(/(?<!\\)\$([^\$]+?)(?<!\\)\$/g, (match, formula) => {
        if (match.includes('katex')) return match;
        try {
            return katex.renderToString(formula.trim(), { displayMode: false, throwOnError: false });
        } catch(e) { 
            return match; 
        }
    });
    
    return result;
}

function renderAllLatex() {
    const bubbles = document.querySelectorAll('.message .bubble');
    bubbles.forEach(bubble => {
        if (!bubble.hasAttribute('data-rendered')) {
            const originalHtml = bubble.innerHTML;
            if (originalHtml.includes('$')) {
                bubble.innerHTML = renderLatexInText(originalHtml);
            }
            bubble.setAttribute('data-rendered', 'true');
        }
    });
}