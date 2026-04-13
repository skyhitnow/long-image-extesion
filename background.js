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
    if (info.menuItemId === "generateLongImage" && tab?.id) {
        console.log("📤 右键菜单被点击，通知 content script 获取原始选中文字");

        chrome.tabs.sendMessage(tab.id, {
            action: "generateLongImage"
        }).catch(err => {
            console.error("发送消息失败：", err.message);
        });
    }
});