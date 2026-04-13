// background.js
function createContextMenu() {
    chrome.contextMenus.removeAll(() => {
        chrome.contextMenus.create({
            id: "generateLongImage",
            title: "生成手机阅读长图",
            contexts: ["selection"]
        });
    });
}

chrome.runtime.onInstalled.addListener(createContextMenu);
chrome.runtime.onStartup.addListener(createContextMenu);
createContextMenu();

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "generateLongImage" && info.selectionText && tab?.id) {
        console.log("📤 菜单被点击，准备发送消息给 content script");
        console.log("选中文本长度：", info.selectionText.length);

        chrome.tabs.sendMessage(tab.id, {
            action: "generateLongImage",
            text: info.selectionText
        }, (response) => {
            if (chrome.runtime.lastError) {
                console.error("❌ 发送消息失败：", chrome.runtime.lastError.message);
            } else {
                console.log("✅ 消息已成功发送给 content script");
            }
        });
    }
});