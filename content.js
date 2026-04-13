// content.js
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

async function generateLongImage(text) {
    if (!text || !text.trim()) return;

    // 读取用户设置
    const settings = await chrome.storage.local.get(['fontSize', 'fontFamily']);
    const FONT_SIZE = settings.fontSize || 36;
    const FONT_FAMILY = settings.fontFamily || '"Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif';
    const LINE_HEIGHT = Math.round(FONT_SIZE * 1.5);

    const WIDTH = 720;
    const PADDING = 60;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    ctx.font = `${FONT_SIZE}px ${FONT_FAMILY}`;

    const paragraphs = text.split(/\r?\n/);
    let lines = [];

    for (let para of paragraphs) {
        if (para.trim() === '') {
            lines.push('');
            continue;
        }
        let currentLine = '';
        for (let char of [...para]) {
            const testLine = currentLine + char;
            if (ctx.measureText(testLine).width > WIDTH - PADDING * 2 && currentLine) {
                lines.push(currentLine);
                currentLine = char;
            } else {
                currentLine = testLine;
            }
        }
        if (currentLine) lines.push(currentLine);
        if (paragraphs.indexOf(para) < paragraphs.length - 1) lines.push('');
    }

    const HEIGHT = lines.length * LINE_HEIGHT + PADDING * 2;

    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    ctx.font = `${FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = '#1f2937';
    lines.forEach((line, i) => {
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

    createToast(`✅ 长图已下载！（${FONT_SIZE}px · ${document.getElementById ? '已应用设置' : ''}）`);
}

// 接收消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === "generateLongImage") {
        generateLongImage(message.text);
    }
});