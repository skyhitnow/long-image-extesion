// generate.js
document.addEventListener('DOMContentLoaded', async () => {
    const container = document.getElementById('container');
    
    // 初始加载界面
    container.innerHTML = `
        <div class="loading">
            <h1>正在生成手机阅读长图...</h1>
            <p>已选择文字正在渲染为竖版长图</p>
            <p style="font-size:13px;color:#999;margin-top:8px;">宽720px • 适合手机竖屏阅读</p>
        </div>
    `;

    try {
        // 获取选中的文字
        const data = await chrome.storage.local.get(['selectedText']);
        let text = data.selectedText || '';
        
        // 清理存储
        await chrome.storage.local.remove('selectedText');

        if (!text || !text.trim()) {
            throw new Error('没有检测到选中的文字');
        }

        // ==================== 生成长图 ====================
        const WIDTH = 720;           // 适合手机阅读的宽度（720px 清晰且不失真）
        const PADDING = 60;
        const FONT_SIZE = 36;
        const LINE_HEIGHT = 54;      // 舒适行距
        
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { alpha: true });
        
        // 设置字体（优先使用中文字体）
        ctx.font = `${FONT_SIZE}px "Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif`;
        
        // 将文字按段落拆分（保留原始换行）
        const paragraphs = text.split(/\r?\n/);
        let lines = [];
        
        for (let i = 0; i < paragraphs.length; i++) {
            const para = paragraphs[i];
            
            // 空行保留（段落间距）
            if (para.trim() === '') {
                lines.push('');
                continue;
            }
            
            let currentLine = '';
            const chars = [...para];  // 支持 emoji 和所有 Unicode
            
            for (let char of chars) {
                const testLine = currentLine + char;
                const metrics = ctx.measureText(testLine);
                
                if (metrics.width > WIDTH - PADDING * 2 && currentLine.length > 0) {
                    lines.push(currentLine);
                    currentLine = char;
                } else {
                    currentLine = testLine;
                }
            }
            
            if (currentLine) lines.push(currentLine);
            
            // 段落之间增加一个空行（更美观的段落间距）
            if (i < paragraphs.length - 1) {
                lines.push('');
            }
        }
        
        // 计算画布高度
        const contentHeight = lines.length * LINE_HEIGHT;
        const HEIGHT = contentHeight + PADDING * 2;
        
        // 设置画布尺寸
        canvas.width = WIDTH;
        canvas.height = HEIGHT;
        
        // 重新设置绘制属性（canvas resize 会重置 ctx）
        ctx.font = `${FONT_SIZE}px "Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif`;
        ctx.textBaseline = 'top';
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, WIDTH, HEIGHT);
        
        // 绘制文字
        ctx.fillStyle = '#1f2937';
        lines.forEach((line, index) => {
            if (line === '') return; // 空行不绘制文字，但保留高度
            ctx.fillText(line, PADDING, PADDING + index * LINE_HEIGHT);
        });
        
        // 可选：添加轻微底纹（更像手机阅读卡片）
        ctx.strokeStyle = 'rgba(0,0,0,0.03)';
        ctx.lineWidth = 1;
        ctx.strokeRect(PADDING - 10, PADDING - 10, WIDTH - PADDING * 2 + 20, HEIGHT - PADDING * 2 + 20);
        
        // 生成图片并自动下载
        const dataURL = canvas.toDataURL('image/png', 0.95);
        
        const link = document.createElement('a');
        link.download = `手机阅读长图_${new Date().toISOString().slice(0,19).replace(/[:T]/g, '-')}.png`;
        link.href = dataURL;
        link.click();
        
        // 显示成功界面
        container.innerHTML = `
            <div class="success">
                <h1>✅ 生成完成！</h1>
                <p>长图已自动下载到您的「下载」文件夹</p>
                <p style="font-size:14px;color:#666;margin:16px 0 24px 0;">
                    尺寸：${WIDTH}×${HEIGHT}px<br>
                    适合手机竖屏阅读，可直接发微信/朋友圈
                </p>
                <button onclick="window.close()">关闭页面</button>
            </div>
        `;
        
    } catch (err) {
        container.innerHTML = `
            <h1 style="color:#ef4444;">生成失败</h1>
            <p>${err.message}</p>
            <button onclick="window.close()">关闭</button>
        `;
        console.error(err);
    }
});