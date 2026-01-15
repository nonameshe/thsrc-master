// Called when the user clicks on the browser action.
chrome.action.onClicked.addListener(tab => {
    chrome.tabs.create({
        url: chrome.runtime.getURL("options.html")
    })
});

// OCR
async function ocr_jeffrey(data_url, image_data, tabId) {
    //console.log("data_url:"+data_url);
    let params = {
        'captchaData': image_data
    }
    const queryString = new URLSearchParams(params).toString();
    data_url = `${data_url}?${queryString}`;

    try {
        const response = await fetch(data_url, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        if (!response.ok) {
            return { answer: "", fail: response.status === 404 ? 'error 404' : response.status };
        }

        const data = await response.json();
        return data;  // �^�ǵ� content script
    } catch (error) {
        return { answer: "", fail: error.toString() };
    }
}

// OCR listener
// OCR listener
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    let request_json = request;
    let result_json = { "answer": "pong from background" };
    //if (request_json.action == "decrypt") {
    //    //console.log(typeof crypto_decrypt);
    //    let answer = "";
    //    if (typeof crypto_decrypt === 'function') {
    //        answer = crypto_decrypt(request_json.data.text, request_json.data.key, request_json.data.iv);
    //    }
    //    result_json = { "answer": answer };
    //    sendResponse(result_json);
    //}

    if (request_json.action == "ocr") {
        const tabId = sender.tab.id;
        ocr_jeffrey(request.data.url, request.data.image_data, tabId)
            .then(result => {
                sendResponse(result);  // 回傳資料給 content script
            })
            .catch(error => {
                sendResponse({ answer: "", fail: error.toString() });
            });
        return true;  // 告訴 Chrome：這是 async 回應
    }

    //if (request_json.action == "post") {
    //    const tabId = sender.tab.id;
    //    post(request_json.data.url, request_json.data.post_data, tabId);
    //}

    //if (request_json.action == "playsound") {
    //    const tabId = sender.tab.id;
    //    playSoundOffscreen();
    //}

    //if (request_json.action == "status") {
    //    result_json = { "status": answer };
    //    const tabId = sender.tab.id;
    //    chrome.tabs.sendMessage(tabId, result_json);
    //}

});