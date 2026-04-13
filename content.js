// content.js —— 添加URL解码 + 字符分隔线 + 自适应高度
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

    let selectedText = selection.toString().trim();
    let pageUrl = window.location.href;

    // ==================== URL 解码：把 %20 等转换为实际字符 ====================
    try {
        pageUrl = decodeURIComponent(pageUrl);
    } catch (e) {
        console.warn("URL 解码失败，使用原始链接");
    }

    const settings = await chrome.storage.local.get(['fontSize', 'fontFamily']);
    const FONT_SIZE = settings.fontSize || 36;
    const FONT_FAMILY = settings.fontFamily || '"Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif';
    const LINE_HEIGHT = Math.round(FONT_SIZE * 1.75);

    const WIDTH = 720;
    const PADDING = 60;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    ctx.font = `${FONT_SIZE}px ${FONT_FAMILY}`;

    // 构建完整内容：链接 + 分隔线 + 正文
    let fullText = `来源页面：${pageUrl}\n\n`;
    fullText += `——————————————\n\n`;     // 字符分隔线
    fullText += selectedText;

    // 按原始换行分割
    const lines = fullText.split(/\r?\n/);
    let renderedLines = [];

    for (let line of lines) {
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

    const HEIGHT = renderedLines.length * LINE_HEIGHT + PADDING * 2 + 40;

    canvas.width = WIDTH;
    canvas.height = HEIGHT;

    ctx.font = `${FONT_SIZE}px ${FONT_FAMILY}`;
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = '#1f2937';

    let y = PADDING + 20;
    renderedLines.forEach((line) => {
        if (line) {
            // 特殊样式处理
            if (line.startsWith('来源页面：')) {
                ctx.font = `28px ${FONT_FAMILY}`;
                ctx.fillStyle = '#374151';
            } else if (line.includes('————————')) {
                ctx.font = `22px ${FONT_FAMILY}`;
                ctx.fillStyle = '#9ca3af';
            } else {
                ctx.font = `${FONT_SIZE}px ${FONT_FAMILY}`;
                ctx.fillStyle = '#1f2937';
            }
            ctx.fillText(line, PADDING, y);
        }
        y += LINE_HEIGHT;
    });

    // 轻微卡片边框
    ctx.strokeStyle = 'rgba(0,0,0,0.04)';
    ctx.lineWidth = 1;
    ctx.strokeRect(PADDING - 10, PADDING - 10, WIDTH - PADDING * 2 + 20, HEIGHT - PADDING * 2 + 20);

    const dataURL = canvas.toDataURL('image/png', 0.95);
    const link = document.createElement('a');
    link.download = `手机阅读长图_${new Date().toISOString().slice(0,19).replace(/[:T]/g, '-')}.png`;
    link.href = dataURL;
    link.click();

    createToast(`✅ 长图已下载！`);
}

chrome.runtime.onMessage.addListener((message) => {
    if (message.action === "generateLongImage") {
        generateLongImage();
    }
});