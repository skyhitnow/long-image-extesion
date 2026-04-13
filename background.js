// background.js
// 修复版：菜单每次启动都创建 + 点击后正常打开生成页面

function createContextMenu() {
    chrome.contextMenus.removeAll(() => {
        chrome.contextMenus.create({
            id: "generateLongImage",
            title: "生成手机阅读长图",
            contexts: ["selection"]
        }, () => {
            if (chrome.runtime.lastError) {
                console.log("菜单创建提示：", chrome.runtime.lastError.message);
            } else {
                console.log("✅ 右键菜单创建成功");
            }
        });
    });
}

// 安装时创建
chrome.runtime.onInstalled.addListener(createContextMenu);
// 浏览器启动时也创建
chrome.runtime.onStartup.addListener(createContextMenu);
// 立即创建一次
createContextMenu();

// ==================== 【关键】点击菜单后的处理 ====================
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "generateLongImage" && info.selectionText) {
        console.log("📋 检测到选中文字，正在生成长图...", info.selectionText.substring(0, 50) + "...");

        // 保存选中的文字
        chrome.storage.local.set({
            selectedText: info.selectionText
        }, () => {
            // 打开生成页面（会自动生成并下载长图）
            chrome.tabs.create({
                url: chrome.runtime.getURL("generate.html")
            });
        });
    }
});