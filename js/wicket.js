async function Wicket() {
    var localStorageValues = await getLocalStorageValues([
        'programDate', 'programTime', 'programTime2', 'programBackDate', 'programBackTime', 'programOnOff', 'timeDiff', 'startTimeCbx', 'startTime', 'timeTrainNumSelectVal', 'typesoftripSelectVal', 'trainGroupSelectVal', 'seatGroupSelectVal',
        'selectStartStationVal', 'selectDestinationStationVal', 'carNum', 'carBackNum', 'idNo', 'phoneNum', 'emailAddr', 'ticketNumberAdult', 'ticketNumberChild', 'ticketNumberAcb', 'ticketNumberOlder', 'olderIds']);
    var programDate = String(localStorageValues.programDate);
    var programTime = localStorageValues.programTime;
    var programTime2 = localStorageValues.programTime2;
    var programBackDate = String(localStorageValues.programBackDate);
    var programBackTime = localStorageValues.programBackTime;
    var programOnOff = localStorageValues.programOnOff;
    var timeDiff = localStorageValues.timeDiff;
    var startTimeCbx = localStorageValues.startTimeCbx;
    var startTime = localStorageValues.startTime;
    var timeTrainNumSelectVal = localStorageValues.timeTrainNumSelectVal;
    var typesoftripSelectVal = localStorageValues.typesoftripSelectVal;
    var trainGroupSelectVal = localStorageValues.trainGroupSelectVal;
    var seatGroupSelectVal = localStorageValues.seatGroupSelectVal;
    var selectStartStationVal = localStorageValues.selectStartStationVal;
    var selectDestinationStationVal = localStorageValues.selectDestinationStationVal;
    var carNum = localStorageValues.carNum;
    var carBackNum = localStorageValues.carBackNum;
    var idNo = localStorageValues.idNo;
    var phoneNum = localStorageValues.phoneNum;
    var emailAddr = localStorageValues.emailAddr;
    var ticketNumberAdult = localStorageValues.ticketNumberAdult;
    var ticketNumberChild = localStorageValues.ticketNumberChild;
    var ticketNumberAcb = localStorageValues.ticketNumberAcb;
    var ticketNumberOlder = localStorageValues.ticketNumberOlder;
    var olderIds = localStorageValues.olderIds;

    if (programOnOff) {
        let target = false;
        let link;
        let html = document.getElementsByTagName('html')[0].innerText;
        if (html.indexOf('抱歉，無法繼續提供您訂票的服務，可能發生原因及解決方法如下：') > -1) {
            location.href = `https://irs.thsrc.com.tw/IMINT/`;
            return;
        } else if (html.indexOf('預訂高鐵車票') > -1 && html.indexOf('一般訂票') > -1) {
            location.href = `https://irs.thsrc.com.tw/IMINT/`;
            return;
        } else if (html.indexOf('去程：') > -1 && html.indexOf('選擇車次') > -1) {
            let endTime = null;
            if (programTime2 == '') {
                const [hours, minutes] = programTime.split(':').map(Number);  // 將時間字串分解為小時與分鐘
                const newHours = (hours + 1) % 24;  // 增加 1 小時, 確保不超過 24 小時制
                endTime = `${newHours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;  // 將新時間格式化為字串
            } else {
                endTime = programTime2;
            }
            
            let scheduledTimes = getElementsByXpath(`//span[@id='QueryDeparture']`);
            if (scheduledTimes.length > 0) {
                let targetTimes = [];
                // 比出發時間
                for (let i = 0; i < scheduledTimes.length; i++) {
                    let scheduledTime = String(scheduledTimes[i].textContent).trim();
                    // 比對時間範圍
                    const departureTime = timeToDate(scheduledTime);
                    const start = timeToDate(programTime);
                    const end = timeToDate(endTime);
                    if (departureTime >= start && departureTime <= end) {
                        console.log(`符合範圍的出發時間: ${scheduledTime}`);
                        targetTimes.push(scheduledTime);
                    }
                }
                // 比行車時間
                if (targetTimes.length > 0) {
                    //  //span[.//div[@class="mobile-wrapper" and .//span[@id="QueryDeparture" and text()="14:11"]]]//input[@type="radio"]
                    let shortestMins = 300;  // 預設 300 分鐘
                    for (let i = 0; i < targetTimes.length; i++) {
                        let targetTime = targetTimes[i];
                        let duration = getElementByXpath(`//span[.//div[@class="mobile-wrapper" and .//span[@id="QueryDeparture" and text()="${targetTime}"]]]//div[@class="duration"]/span[contains(text(), ":")]`);
                        if (duration) {
                            let duraMins = timeStringToMinutes(String(duration.textContent).trim());
                            if (duraMins <= shortestMins) {
                                shortestMins = duraMins;
                                target = targetTime;
                            }
                        }
                    }
                    if (target) {
                        let targetRadio = getElementByXpath(`//span[.//div[@class="mobile-wrapper" and .//span[@id="QueryDeparture" and text()="${target}"]]]//input[@type="radio"]`);
                        if (targetRadio) {
                            targetRadio.click();
                            let submitBtn = getElementByXpath(`//input[@name="SubmitButton" or @value="確認車次"]`);
                            if (submitBtn) {
                                submitBtn.click();
                                return;
                            }
                        }
                    }
                } else {
                    let reloadSec = getRandomReloadSecond();
                    console.log(`預計於 ${reloadSec} 秒後重新刷新..`);
                    setTimeout(() => {
                        location.reload();
                    }, reloadSec);
                }
            }
        } else if (html.indexOf('訂位明細') > -1 && html.indexOf('取票人資訊') > -1) {
            proc = 'CHOOSE_ID_DDR';
            while (true) {
                // 確認選擇的是身分證號
                if (proc == 'CHOOSE_ID_DDR') {
                    let selectIdInputRadio = getElementByXpath(`//select[@id="idInputRadio"]`);
                    if (selectIdInputRadio) {
                        if (selectIdInputRadio.options[selectIdInputRadio.selectedIndex].textContent !== '身分證字號') {
                            let option = Array.from(selectIdInputRadio.options).find(option => option.text === '身分證字號');
                            if (option) {
                                option.selected = true;
                                selectIdInputRadio.dispatchEvent(new Event('change'));
                            }
                        }
                        proc = 'ID_MOBILE_EMAIL';
                    }
                } else if (proc == 'ID_MOBILE_EMAIL') {
                    // 輸入身分證字號、手機號碼、電子郵件
                    let filledInFieldXpaths = [
                        `//input[@id="idNumber"]`,
                        `//input[@id="mobilePhone"]`,
                        `//input[@id="email"]`
                    ]
                    let doneEmail = false;
                    for (let xpath of filledInFieldXpaths) {
                        let elem = getElementByXpath(xpath);
                        if (elem) {
                            if (xpath.indexOf('idNumber') > -1) {
                                elem.value = idNo;
                            } else if (xpath.indexOf('mobilePhone') > -1) {
                                elem.value = phoneNum;
                            } else if (xpath.indexOf('email') > -1) {
                                elem.value = emailAddr;
                                doneEmail = true;
                            }
                            elem.dispatchEvent(new Event('change'));
                        }
                    }
                    if (doneEmail) {
                        proc = 'AGREE_TERM';
                    }
                } else if (proc == 'AGREE_TERM') {
                    // 勾選同意規約
                    let agreeTerm = getElementByXpath(`//input[@name="agree" and @type="checkbox"]`);
                    if (agreeTerm) {
                        if (!agreeTerm.checked) {
                            agreeTerm.checked = true;
                            agreeTerm.dispatchEvent(new Event('change'));
                        }
                        proc = 'SPECIAL_DATA_KEYIN';
                    }
                } else if (proc == 'SPECIAL_DATA_KEYIN') {
                    // 過濾特殊身分需要輸入資料的環節
                    // 敬老票 (填寫身分證號)
                    if (ticketNumberOlder !== "0") {
                        let fields = getElementsByXpath(`//div[./h2[text()="乘客資訊"]]//div[./label/span[text()="敬老票"]]//input[@placeholder="身分證字號"]`);
                        let ids = olderIds.split(',');
                        for (let i = 0; i < fields.length; i++) {
                            let field = fields[i];
                            if (i + 1 <= ids.length) {
                                field.value = String(ids[i]).trim();
                                field.dispatchEvent(new Event('change'));
                            } else {
                                console.log(`已填寫 ${i} 個敬老票的身分證號。`);
                                break;
                            }
                        }
                    }
                    proc = 'CLICK_BTN';
                } else if (proc == 'CLICK_BTN') {
                    // 按下完成訂票按鈕
                    let finishBtn = getElementByXpath(`//input[@id="isSubmit"]`);
                    if (finishBtn) {
                        proc = '';
                        finishBtn.focus();
                        //finishBtn.click();
                    }
                } else {
                    break;
                }
                    
            }
        }
    }
}

function getRandomReloadSecond() {
    // 生成 1.0 到 3.0 之間的小數點後一位的隨機數字
    const randomDecimal = (Math.random() * 2 + 1).toFixed(1);
    return parseFloat(randomDecimal) * 1000;
}

function timeStringToMinutes(timeStr) {
    // 使用正則表達式來分割小時和分鐘部分
    const timeParts = timeStr.split(":");

    // 轉換小時和分鐘為數字，並計算總分鐘數
    const hours = parseInt(timeParts[0], 10);
    const minutes = parseInt(timeParts[1], 10);

    // 返回總分鐘數
    return (hours * 60) + minutes;
}

// 轉換時間字符串為 Date 物件
function timeToDate(timeStr) {
    const [hours, minutes] = timeStr.split(":").map(Number);
    const now = new Date();
    now.setHours(hours, minutes, 0, 0); // 設定當前日期的指定時間
    return now;
}

// 自定義 XPATH: getElementByXpath
function getElementByXpath(path) {
    return document.evaluate(path, document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
}

// 自定義 XPATH: getElementsByXpath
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

Date.prototype.addDays = function (days) {
    var date = new Date(this.valueOf());
    date.setDate(date.getDate() + days);
    return date;
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
}

// 取得 localStorage
async function gettimeDiffFromLocalStorage() {
    let localStorageValues = await getLocalStorageValues(['timeDiff']);
    return localStorageValues.timeDiff;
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

Wicket();