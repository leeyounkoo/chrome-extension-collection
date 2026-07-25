/**
 * 복사 버튼을 생성하고 반환합니다.
 * @param {*} buttonText 
 */
function createCopyButton(buttonText = "복사") {
    // 1. 버튼 생성
    const Btn = document.createElement("button");
    Btn.id = "bilibili-copy-btn";
    Btn.textContent = buttonText;
    // Btn.style.marginLeft = "8px";
    Btn.style.marginRight = "8px";
    Btn.style.padding = "2px 8px";
    Btn.style.fontSize = "12px";
    Btn.style.cursor = "pointer";
    Btn.style.border = "1px solid #00A1D6";
    Btn.style.borderRadius = "4px";
    Btn.style.backgroundColor = "#00A1D6";
    Btn.style.color = "#fff";
    Btn.style.verticalAlign = "middle";
    return Btn;
}

/**
 * 댓글 확장 버튼을 생성하고 반환합니다.
 * @param {*} buttonText 
 */
function createExpandCommentsButton(buttonText = "댓글 확장") {
    // 1. 버튼 생성
    const Btn = document.createElement("button");
    Btn.id = "bilibili-expand-comments-btn";
    Btn.textContent = buttonText;
    // Btn.style.marginLeft = "8px";
    Btn.style.marginRight = "8px";
    Btn.style.padding = "2px 8px";
    Btn.style.fontSize = "12px";
    Btn.style.cursor = "pointer";
    Btn.style.border = "1px solid #00A1D6";
    Btn.style.borderRadius = "4px";
    Btn.style.backgroundColor = "#00A1D6";
    Btn.style.color = "#fff";
    Btn.style.verticalAlign = "middle";
    return Btn;
}

/**
 * BiliBili video 페이지에서 비디오 코드 추출 및 복사 버튼을 페이지에 추가합니다.
 * @param {URL} hostname 
 */
function addCopyButton_Bilibili(hostname) {
    let videoCode = extractBVCode(hostname);
    const targetSelector = "#viewbox_report .video-info-title";

    navigator.clipboard.writeText(videoCode);   // 페이지 로딩 시점에 클립보드에 복사합니다.

    const observer = new MutationObserver(() => {
        const titleContainer = document.querySelector("#viewbox_report > div.video-info-title > div");
        const h1 = document.querySelector("#viewbox_report > div.video-info-title > div > h1");
        if (!h1 || !titleContainer) return;

        if (document.getElementById("bilibili-copy-btn")) return; // 이미 있으면 패스

        const copyBtn = createCopyButton("영상 코드 복사");

        // 2. 클릭 시 클립보드에 element.innerText 저장
        copyBtn.addEventListener("click", async () => {
            try {
                copyToClipboard(videoCode);

                // 0.5초 뒤에 탭 닫기 요청
                setTimeout(() => {
                    chrome.runtime.sendMessage({ action: "closeTab" });
                }, 500);
            } catch (err) {
                console.error("클립보드 복사 실패:", err);
            }
        });
        h1.insertAdjacentElement('beforebegin', copyBtn);  // h1의 부모가 아니라, 더 안정적인 titleContainer에 넣거나, h1 뒤에 넣어도 observer가 다시 복구해줌

    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 10000); // SPA 이동시 observer가 계속 돌지 않게 10초 후 disconnect 하는 것도 추천
}

/**
 * BiliBili video 페이지에서 댓글확장 버튼을 추가합니다.
 * @param {URL} hostname 
 */
function addExpandCommentsButton_Bilibili(hostname) {
    const targetSelector = "#commentapp";

    const observer = new MutationObserver(() => {
        const frame = document.querySelector(targetSelector);
        if (!frame) return;

        if (document.getElementById("bilibili-expand-comments-btn")) return; // 이미 있으면 패스

        const Btn = createExpandCommentsButton("댓글 확장");

        // 2. 클릭 시 클립보드에 element.innerText 저장
        Btn.addEventListener("click", async () => {
            clickBiliViewMoreButtons();
        });
        const addFrame = frame.querySelector('bili-comments');
        if (!addFrame) return;

        addFrame.insertAdjacentElement('beforebegin', Btn);  // h1의 부모가 아니라, 더 안정적인 titleContainer에 넣거나, h1 뒤에 넣어도 observer가 다시 복구해줌
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 10000); // SPA 이동시 observer가 계속 돌지 않게 10초 후 disconnect 하는 것도 추천
}

/**
 * BiliBili Owner 페이지에서 오너의 정보를 추출
 * @param {string} hostname - location.href 같은 URL 문자열
 */
function addTarget_BilibiliOwnerPage(hostname) {
    let ownerIdMatch = hostname.match(/space\.bilibili\.com\/(\d+)/);
    if (!ownerIdMatch) return;
    const ownerId = ownerIdMatch[1];

    const observer = new MutationObserver(() => {
        const selector = "#app > div.header.space-header > div.upinfo.header-upinfo > div.upinfo__main > div.upinfo-detail > div.upinfo-detail__top > div.nickname";
        const element = document.querySelector(selector);
        if (!element) {
            // console.warn("Bilibili owner element를 찾지 못했습니다.");
            return;
        }
        const ownerInfo = ownerId + ", '" + element.innerText + "');";  // 업로더 정보

        // 이미 버튼이 있으면 중복 생성 방지
        if (document.getElementById("bilibili-copy-btn")) return;

        const copyBtn = createCopyButton("업로더 정보 복사");

        // 2. 클릭 시 클립보드에 element.innerText 저장
        copyBtn.addEventListener("click", async () => {
            try {
                copyToClipboard(ownerInfo);
                // 0.5초 뒤에 탭 닫기 요청
                setTimeout(() => {
                    chrome.runtime.sendMessage({ action: "closeTab" });
                }, 500);
            } catch (err) {
                console.error("클립보드 복사 실패:", err);
            }
        });

        element.insertAdjacentElement('beforebegin', copyBtn);  // h1의 부모가 아니라, 더 안정적인 titleContainer에 넣거나, h1 뒤에 넣어도 observer가 다시 복구해줌
    });

    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 30000); // SPA 이동시 observer가 계속 돌지 않게 30초 후 disconnect 하는 것도 추천
}


/**
 * 빌리빌리 URL에서 비디오 코드를 추출하고 반환합니다.
 * @param {*} url 
 * @returns 
 */
function extractBVCode(url) {
    const match = url.match(/\/(BV[0-9A-Za-z]+)\//);
    if (match) {
        return match[1];
    }
    return null;
}

/**
 * 클립보드에 문자열을 복사합니다.
 * @param {} text 
 */
function copyToClipboard(text) {
    try {
        navigator.clipboard.writeText(text);
        console.log("클립보드에 복사됨:", text);
    } catch (err) {
        console.error("클립보드 복사 실패:", err);
        // fallback 방식 (구형 브라우저/권한 문제시)
        const textarea = document.createElement("textarea");
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
    }
}

/**
 * BiliBili 게시물에서 모든 댓글 펼치기 버튼을 클릭합니다.
 * @returns 
 */
function clickBiliViewMoreButtons() {
    // 메인 댓글 컨테이너 탐색
    const mainComments = document.querySelector('bili-comments');
    let mainShadow = mainComments?.shadowRoot;
    if (!mainShadow) {
        return;
    }

    mainShadow = mainShadow.querySelector('#contents');
    let feed = mainShadow.querySelector('#feed');
    // 각 댓글 스레드 내의 답글 렌더러들을 탐색
    const replyRenderers = mainShadow.querySelectorAll('bili-comment-thread-renderer');
    replyRenderers.forEach(renderer => {
        const replyShadow = renderer.shadowRoot;
        if (!replyShadow) {
            return;
        }
        let replies = replyShadow.querySelector('#replies');
        let repliesRender = replies.querySelector('bili-comment-replies-renderer');

        const shadow = repliesRender.shadowRoot;
        const textButtons = shadow.querySelectorAll('bili-text-button');    // 텍스트 버튼 탐색

        textButtons.forEach(btn => {
            // 버튼의 텍스트가 '댓글 확장'인지 검사
            if (btn.textContent.includes('点击查看')) {
                const btnShadow = btn.shadowRoot;
                const actualClickTarget = btnShadow?.querySelector('button.button');
                // 버튼 내부의 실제 클릭 가능한 button 요소에 접근
                if (actualClickTarget) {
                    actualClickTarget.click();
                    console.log('답글 보기 버튼을 클릭했습니다.');
                }
            }
        });
    });
}

// -------------------------------------------------------------------------------------------------------------------------------------


if (document.location.href.indexOf('bilibili.com/video/') > -1) {
    addCopyButton_Bilibili(document.location.href);
    addExpandCommentsButton_Bilibili(document.location.href);
}
else if (document.location.href.indexOf('space.bilibili.com') > -1) {
    addTarget_BilibiliOwnerPage(document.location.href);
}
