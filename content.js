// content.js —— 使用 getSelection() 获取带换行的原始文本
function createToast(message) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed; bottom: 20px; right: 20px; 
        background: #10b981; color: white; padding: 12px 20px;
        border-radius: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        font-size: 15px; z-index: 2147483647; font-family: system-ui;
    `;
    toast.textContent = message;
    document.body.appendChild(toast);
    
    setTimeout(() => {
        toast.style.transition = 'opacity 0.5s';
        toast.style.opacity = '0';
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

async function generateLongImage() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.toString().trim() === '') {
        createToast("❌ 没有选中文字");
        return;
    }

    // 获取原始选中内容（尽可能保留换行）
    let selectedText = selection.toString();

    // 如果 toString() 还是丢失换行，可以尝试获取更多上下文（可选增强）
    // 但大多数情况下 toString() 在 content script 中比 selectionText 更好

    console.log("📋 获取到选中文字长度：", selectedText.length);
    console.log("前100字符预览：", selectedText.substring(0, 100));

    const settings = await chrome.storage.local.get(['fontSize', 'fontFamily']);
    const FONT_SIZE = settings.fontSize || 36;
    const FONT_FAMILY = settings.fontFamily || '"Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif';
    const LINE_HEIGHT = Math.round(FONT_SIZE * 1.75);

    const WIDTH = 720;
    const PADDING = 60;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = `${FONT_SIZE}px ${FONT_FAMILY}`;

    const originalLines = selectedText.split(/\r?\n/);
    let renderedLines = [];

    for (let line of originalLines) {
        if (line.trim() === '') {
            renderedLines.push('');
            continue;
        }

        let current = '';
        for (let char of [...line]) {
            const test = current + char;
            if (ctx.measureText(test).width > WIDTH - PADDING * 2 && current.length > 0) {
                renderedLines.push(current);
                current = char;
            } else {
                current = test;
            }
        }
        if (current) renderedLines.push(current);
    }

    const HEIGHT = renderedLines.length * LINE_HEIGHT + PADDING * 2;

    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    ctx.font = `${FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = '#1f2937';
    renderedLines.forEach((line, i) => {
        if (line) ctx.fillText(line, PADDING, PADDING + i * LINE_HEIGHT);
    });

    ctx.strokeStyle = 'rgba(0,0,0,0.03)';
    ctx.lineWidth = 1;
    ctx.strokeRect(PADDING - 10, PADDING - 10, WIDTH - PADDING * 2 + 20, HEIGHT - PADDING * 2 + 20);

    const dataURL = canvas.toDataURL('image/png', 0.95);
    const link = document.createElement('a');
    link.download = `手机阅读长图_${new Date().toISOString().slice(0,19).replace(/[:T]/g, '-')}.png`;
    link.href = dataURL;
    link.click();

    createToast(`✅ 长图已下载！（使用 getSelection 获取原始换行）`);
}

// 接收消息
chrome.runtime.onMessage.addListener((message) => {
    if (message.action === "generateLongImage") {
        generateLongImage();
    }
});

console.log("🚀 content script 已加载（使用 getSelection 保留换行）");