// options.js
const defaultSettings = {
    fontSize: 36,
    fontFamily: '"Noto Sans SC", "Microsoft YaHei", "PingFang SC", sans-serif'
};

async function loadSettings() {
    const data = await chrome.storage.local.get(['fontSize', 'fontFamily']);
    document.getElementById('fontSize').value = data.fontSize || defaultSettings.fontSize;
    document.getElementById('fontFamily').value = data.fontFamily || defaultSettings.fontFamily;
}

async function saveSettings() {
    const fontSize = parseInt(document.getElementById('fontSize').value);
    const fontFamily = document.getElementById('fontFamily').value;

    await chrome.storage.local.set({ fontSize, fontFamily });
    
    const btn = document.getElementById('save');
    const originalText = btn.textContent;
    btn.textContent = '✅ 已保存';
    btn.style.background = '#10b981';
    
    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
    }, 1500);
}

document.getElementById('save').addEventListener('click', saveSettings);
document.addEventListener('DOMContentLoaded', loadSettings);