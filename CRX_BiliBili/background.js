
/**
 * 탭 닫기 메시지를 수신하고 탭을 닫습니다.
 */
chrome.runtime.onMessage.addListener((message, sender) => {
    if (message.action === "closeTab" && sender.tab) {
        chrome.tabs.remove(sender.tab.id);
    }
});





