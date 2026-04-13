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

function generateLongImage(text) {
    console.log("🎨 content script 开始生成长图，文字长度：", text.length);
    // ...（后面的代码保持不变，我就不重复贴了，保持你之前的那段 generateLongImage 函数即可）
    if (!text || !text.trim()) {
        console.warn("⚠️ 没有文字内容");
        return;
    }

    const WIDTH = 720;
    const PADDING = 60;
    const FONT_SIZE = 36;
    const LINE_HEIGHT = 54;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    ctx.font = `${FONT_SIZE}px "Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif`;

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

    ctx.font = `${FONT_SIZE}px "Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif`;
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

    createToast('✅ 长图已生成并下载！（720px 宽，适合手机阅读）');
    console.log("✅ 长图生成完成并触发下载");
}

// 接收消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log("📥 content script 收到消息：", message);
    if (message.action === "generateLongImage") {
        generateLongImage(message.text);
    }
});