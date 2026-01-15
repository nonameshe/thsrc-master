// Saves options to browser.storage
function Save_options() {
    var programOnOff = document.getElementById('programOnOff').checked;
    var autoCaptcha = document.getElementById('autoCaptcha').checked;
    var startTimeCbx = document.getElementById('startTimeCbx').checked;
    var timeTrainNumSelector = document.getElementById('timeTrainNumSelector');
    var timeTrainNumSelectVal = timeTrainNumSelector.options[timeTrainNumSelector.selectedIndex].value;
    var typesoftripSelector = document.getElementById('typesoftripSelector');
    var typesoftripSelectVal = typesoftripSelector.options[typesoftripSelector.selectedIndex].value;
    var trainGroupSelector = document.getElementById('trainGroupSelector');
    var trainGroupSelectVal = trainGroupSelector.options[trainGroupSelector.selectedIndex].value;
    var seatGroupSelector = document.getElementById('seatGroupSelector');
    var seatGroupSelectVal = seatGroupSelector.options[seatGroupSelector.selectedIndex].value;
    var selectStartStation = document.getElementById('selectStartStation');
    var selectStartStationVal = selectStartStation.options[selectStartStation.selectedIndex].value;
    var selectDestinationStation = document.getElementById('selectDestinationStation');
    var selectDestinationStationVal = selectDestinationStation.options[selectDestinationStation.selectedIndex].value;
    var startTime = document.getElementById('startTime').value;
    var programDate = document.getElementById('programDate').value;
    var programTime = document.getElementById('programTime').value;
    var programTime2 = document.getElementById('programTime2').value;
    var programBackDate = document.getElementById('programBackDate').value;
    var programBackTime = document.getElementById('programBackTime').value;
    var tselectAdult = document.getElementById('ticketNumberAdult');
    var ticketNumberAdult = tselectAdult.options[tselectAdult.selectedIndex].value;
    var tselectChild = document.getElementById('ticketNumberChild');
    var ticketNumberChild = tselectChild.options[tselectChild.selectedIndex].value;
    var tselectAcb = document.getElementById('ticketNumberAcb');
    var ticketNumberAcb = tselectAcb.options[tselectAcb.selectedIndex].value;
    var tselectOlder = document.getElementById('ticketNumberOlder');
    var ticketNumberOlder = tselectOlder.options[tselectOlder.selectedIndex].value;
    var carNum = document.getElementById('carNum').value;
    var carBackNum = document.getElementById('carBackNum').value;
    var idNo = document.getElementById('idNo').value;
    var phoneNum = document.getElementById('phoneNum').value;
    var emailAddr = document.getElementById('emailAddr').value;
    var olderIds = document.getElementById('olderIds').value;

    browser.storage.local.set({
        startTimeCbx,
        startTime,
        autoCaptcha,
        programOnOff,
        programDate,
        programTime,
        programTime2,
        programBackDate,
        programBackTime,
        ticketNumberAdult,
        ticketNumberChild,
        ticketNumberAcb,
        ticketNumberOlder,
        timeTrainNumSelectVal,
        typesoftripSelectVal,
        trainGroupSelectVal,
        seatGroupSelectVal,
        selectStartStationVal,
        selectDestinationStationVal,
        carNum,
        carBackNum,
        idNo,
        phoneNum,
        emailAddr,
        olderIds
    }).then(() => {
        // Update status to let user know options were saved.
        var status = document.getElementById('status');
        status.textContent = 'Options saved.';
        setTimeout(() => {
            status.textContent = '';
            // location.reload();
        }, 750);
        });
    // 取得標準時間的設定
    AutoCountDown(startTimeCbx, startTime);
}
// Restores select box and checkbox state using the preferences stored in browser.storage.
function restore_options() {
    browser.storage.local.get({
        startTimeCbx: false,
        startTime: '00:00:00',
        autoCaptcha: false,
        programOnOff: false,
        programDate: '2024-01-01',
        programTime: '00:00',
        programTime2: '00:00',
        programBackDate: '2024-01-01',
        programBackTime: '00:00',
        ticketNumberAdult: "0",
        ticketNumberChild: "0",
        ticketNumberAcb: "0",
        ticketNumberOlder: "0",
        timeTrainNumSelectVal: '1',
        typesoftripSelectVal: '單程',
        trainGroupSelectVal: '標準車廂',
        seatGroupSelectVal: '無座位偏好',
        selectStartStationVal: '',
        selectDestinationStationVal: '',
        carNum: '',
        carBackNum: '',
        idNo: '',
        phoneNum: '',
        emailAddr: '',
        olderIds: ''
    }).then(items => {
        console.log(items);
        document.getElementById('copyrightYear').textContent = String(new Date().getFullYear());
        document.getElementById('startTimeCbx').checked = items.startTimeCbx;
        document.getElementById('programOnOff').checked = items.programOnOff;
        document.getElementById('autoCaptcha').checked = items.autoCaptcha;
        document.getElementById('startTime').value = items.startTime;
        document.getElementById('programDate').value = items.programDate;
        document.getElementById('programTime').value = items.programTime;
        document.getElementById('programTime2').value = items.programTime2;
        document.getElementById('programBackDate').value = items.programBackDate;
        document.getElementById('programBackTime').value = items.programBackTime;
        document.getElementById('ticketNumberAdult').selectedIndex = items.ticketNumberAdult;
        document.getElementById('ticketNumberChild').selectedIndex = items.ticketNumberChild;
        document.getElementById('ticketNumberAcb').selectedIndex = items.ticketNumberAcb;
        document.getElementById('ticketNumberOlder').selectedIndex = items.ticketNumberOlder;
        document.getElementById('timeTrainNumSelector').value = items.timeTrainNumSelectVal;
        document.getElementById('typesoftripSelector').value = items.typesoftripSelectVal;
        document.getElementById('trainGroupSelector').value = items.trainGroupSelectVal;
        document.getElementById('seatGroupSelector').value = items.seatGroupSelectVal;
        document.getElementById('selectStartStation').value = items.selectStartStationVal;
        document.getElementById('selectDestinationStation').value = items.selectDestinationStationVal;
        document.getElementById('carNum').value = items.carNum;
        document.getElementById('carBackNum').value = items.carBackNum;
        document.getElementById('idNo').value = items.idNo;
        document.getElementById('phoneNum').value = items.phoneNum;
        document.getElementById('emailAddr').value = items.emailAddr;
        document.getElementById('olderIds').value = items.olderIds;

        var timeSelector = document.getElementById('timeSelector');
        var trainSelector = document.getElementById('trainSelector');

        if (items.timeTrainNumSelectVal === '1') {
            // 顯示時間選擇區域，隱藏車次選擇區域
            timeSelector.style.display = 'block';
            trainSelector.style.display = 'none';
        } else if (items.timeTrainNumSelectVal === '2') {
            // 顯示車次選擇區域，隱藏時間選擇區域
            timeSelector.style.display = 'none';
            trainSelector.style.display = 'block';
        }
    });
}

// 取得 localStorage
async function getLocalStorage() {
    let localStorageValues = await getLocalStorageValues(['lastUpdateTs']);
    return localStorageValues.lastUpdateTs;
}
// 自動倒數
async function AutoCountDown(enable, startTime) {
    if (enable && startTime !== '') {
        let clientTs = new Date().getTime();
        let lastUpdateTs = await getLocalStorage();
        if (lastUpdateTs == null || lastUpdateTs == undefined || clientTs - lastUpdateTs > 86400000) {
            let resp = await getWorldTimeAPI();
            let standardTs = new Date(resp['dateTime']).getTime();
            let timeDiff = clientTs - standardTs;
            chrome.storage.local.set({
                lastUpdateTs: standardTs,  // 標準時間
                timeDiff: timeDiff  // 與標準時間的秒差
            })
        }
    } else {
        chrome.storage.local.set({
            lastUpdateTs: null,
            timeDiff: 0
        })
    }
}

// 自定義 function: getElementByXpath
function getElementByXpath(path) {
    return document.evaluate(path, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
}

// 自定義 function: getElementsByXpath
function getElementsByXpath(path) {
    const xpathResult = document.evaluate(
        path,
        document,
        null,
        XPathResult.ORDERED_NODE_ITERATOR_TYPE,
        null
    );

    const elements = [];
    let node = xpathResult.iterateNext();
    while (node) {
        elements.push(node);
        node = xpathResult.iterateNext();
    }

    return elements;
}

// 自定義 function: getElementsByXpath for HTML
function getElementsByXpath4HTML(dom, path) {
    const xpathResult = document.evaluate(
        path,
        dom,
        null,
        XPathResult.ORDERED_NODE_ITERATOR_TYPE,
        null
    );

    const elements = [];
    let node = xpathResult.iterateNext();
    while (node) {
        elements.push(node);
        node = xpathResult.iterateNext();
    }

    return elements;
}

// 重新整理 options.js
function refresh_page() {
    location.reload();
}

// Use XMLHttpRequest to send request to Google.
async function getWorldTimeAPI() {
    return fetch(encodeURI("https://timeapi.io/api/time/current/zone?timeZone=Asia/Taipei"))
        .then((response) => response.json())
        .then((responseJson) => { return responseJson })
        .catch((err) => {
            console.log(err);
        });
}

// 從 LocalStorage 取值
function getLocalStorageValues(keys) {
    return new Promise(function (resolve, reject) {
        chrome.storage.local.get(keys, function (result) {
            if (chrome.runtime.lastError) {
                reject(chrome.runtime.lastError);
            } else {
                resolve(result);
            }
        });
    });
}

// 日期加天
Date.prototype.addDays = function (days) {
    var date = new Date(this.valueOf());
    date.setDate(date.getDate() + days);
    return date;
}

// 轉換日期格式
function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

document.addEventListener('DOMContentLoaded', restore_options);
document.getElementById('save').addEventListener('click', Save_options);
document.getElementById('refreshThisPage').addEventListener('click', refresh_page)
//直接連動存檔---------------------
document.getElementById('programOnOff').addEventListener('click', Save_options);
document.getElementById('autoCaptcha').addEventListener('click', Save_options);
document.getElementById('startTimeCbx').addEventListener('click', Save_options);

// 綁定事件 --------------------------------
document.getElementById('timeTrainNumSelector').addEventListener('change', function () {
    var timeSelector = document.getElementById('timeSelector');
    var trainSelector = document.getElementById('trainSelector');

    if (this.value === '1') {
        // 顯示時間選擇區域，隱藏車次選擇區域
        timeSelector.style.display = 'block';
        trainSelector.style.display = 'none';
    } else if (this.value === '2') {
        // 顯示車次選擇區域，隱藏時間選擇區域
        timeSelector.style.display = 'none';
        trainSelector.style.display = 'block';
    }
});
document.getElementById('ver').textContent = " v" + browser.runtime.getManifest().version;