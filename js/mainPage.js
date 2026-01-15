var proc = 'TYPE_OF_TRIP';
var viceProc = 'CLICK_INPUT_FIELD';
async function GameMain() {
    var localStorageValues = await getLocalStorageValues([
        'programDate', 'programTime', 'programBackDate', 'programBackTime', 'programOnOff', 'timeDiff', 'startTimeCbx', 'startTime', 'timeTrainNumSelectVal', 'typesoftripSelectVal', 'trainGroupSelectVal', 'seatGroupSelectVal',
        'selectStartStationVal', 'selectDestinationStationVal', 'carNum', 'carBackNum', 'idNo', 'phoneNum', 'emailAddr', 'ticketNumberAdult', 'ticketNumberChild', 'ticketNumberAcb', 'ticketNumberOlder']);
    var programDate = String(localStorageValues.programDate);
    var programTime = localStorageValues.programTime;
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
    var ticketNumberAdult = localStorageValues.ticketNumberAdult;
    var ticketNumberChild = localStorageValues.ticketNumberChild;
    var ticketNumberAcb = localStorageValues.ticketNumberAcb;
    var ticketNumberOlder = localStorageValues.ticketNumberOlder;

    if (programOnOff) {
        let target = false;
        let link;
        // 自動倒數
        if (startTimeCbx && startTime !== '') {
            let startTs;
            if (startTime == '00:00:00') {
                startTs = new Date(`${formatDate(new Date().addDays(1))} ${startTime}`).getTime();
            } else {
                startTs = new Date(`${formatDate(new Date())} ${startTime}`).getTime();
            }
            let clientTs = new Date().getTime();
            let countDownSec = (startTs - clientTs + timeDiff);
            if (countDownSec > 0) {
                setTimeout(() => {
                    chrome.storage.local.set({
                        startTime: '',
                        startTimeCbx: false
                    })
                    location.reload();
                }, countDownSec);
                if (countDownSec > 10000) {
                    let alertTxt = `【倒數計時】剩餘 ${countDownSec / 1000} 秒後，會自動刷新頁面`;
                    alertTxt += `，請按 [確定] 按鈕後稍待節目開賣，感謝您的使用。`;
                    alert(alertTxt);
                }
            } else {
                console.log(`早已超過指定等待時間，清除設定。`);
                chrome.storage.local.set({
                    startTime: '',
                    startTimeCbx: false
                })
                location.reload();
            }
            return;
        }

        // 監測錯誤訊息
        var errorMsgMonitor = setInterval(function () {
            let errorFields = getElementByXpath(`//div[@id="feedMSG"]`);  //span[@class="feedbackPanelERROR"]
            if (errorFields) {
                let errorMsg = errorFields.textContent.replaceAll(`\n`, '').replaceAll(' ', '');;
                if (errorMsg.indexOf('檢測碼輸入錯誤') > -1) {
                    clearInterval(errorMsgMonitor);
                    location.href = `https://irs.thsrc.com.tw/IMINT`;
                } else if (errorMsg.indexOf(`去程您所選擇的日期超過目前開放預訂之日期`) > -1) {
                    clearInterval(errorMsgMonitor);
                    location.href = `https://irs.thsrc.com.tw/IMINT`;
                }
            }
        }, 250)

        // 自動填入
        var autofillIntv = setInterval(function () {
            if (proc == 'TYPE_OF_TRIP') {
                let selectTypsoftrip = getElementByXpath(`//select[@id="BookingS1Form_tripCon_typesoftrip"]`);
                if (selectTypsoftrip) {
                    if (selectTypsoftrip.options[selectTypsoftrip.selectedIndex].textContent !== typesoftripSelectVal) {
                        let option = Array.from(selectTypsoftrip.options).find(option => option.text === typesoftripSelectVal);
                        if (option) {
                            console.log(`已選擇 [${typesoftripSelectVal}] 車票`);
                            option.selected = true;
                            selectTypsoftrip.dispatchEvent(new Event('change'));
                        }
                    }
                    proc = 'TRAIN_GROUP';
                }
            } else if (proc == 'TRAIN_GROUP') {
                let selectTrainGroup = getElementByXpath(`//select[@id="BookingS1Form_trainCon_trainRadioGroup"]`);
                if (selectTrainGroup) {
                    if (selectTrainGroup.options[selectTrainGroup.selectedIndex].textContent !== trainGroupSelectVal) {
                        let option = Array.from(selectTrainGroup.options).find(option => option.text === trainGroupSelectVal);
                        if (option) {
                            console.log(`已選擇 [${trainGroupSelectVal}]`);
                            option.selected = true;
                            selectTrainGroup.dispatchEvent(new Event('change'));
                        }
                    }
                    proc = 'SEAT_GROUP';
                }
            } else if (proc == 'SEAT_GROUP') {
                let selectSeatGroup = getElementByXpath(`//select[@id="BookingS1Form_seatCon_seatRadioGroup"]`);
                if (selectSeatGroup) {
                    if (selectSeatGroup.options[selectSeatGroup.selectedIndex].textContent !== seatGroupSelectVal) {
                        let option = Array.from(selectSeatGroup.options).find(option => option.text === seatGroupSelectVal);
                        if (option) {
                            console.log(`已選擇 [${seatGroupSelectVal}]`);
                            option.selected = true;
                            selectSeatGroup.dispatchEvent(new Event('change'));
                        }
                    }
                    proc = 'BOOKING_METHOD';
                }
            } else if (proc == 'BOOKING_METHOD') {
                let radio = getElementByXpath(`//input[@data-target="search-by-${searchByDict(timeTrainNumSelectVal)}"]`);
                if (radio) {
                    if (!radio.checked) {
                        radio.checked = true;
                    }
                    proc = 'START_STATION';
                }
            } else if (proc == 'START_STATION') {
                let selectStartStation = getElementByXpath(`//select[@name="selectStartStation"]`);
                if (selectStartStation) {
                    if (selectStartStation.options[selectStartStation.selectedIndex].textContent !== selectStartStationVal) {
                        let option = Array.from(selectStartStation.options).find(option => option.text === selectStartStationVal);
                        if (option) {
                            option.selected = true;
                            selectStartStation.dispatchEvent(new Event('change'));
                        }
                    }
                    proc = 'DEST_STATION';
                }
            } else if (proc == 'DEST_STATION') {
                let selectDestinationStation = getElementByXpath(`//select[@name="selectDestinationStation"]`);
                if (selectDestinationStation) {
                    if (selectDestinationStation.options[selectDestinationStation.selectedIndex].textContent !== selectDestinationStationVal) {
                        let option = Array.from(selectDestinationStation.options).find(option => option.text === selectDestinationStationVal);
                        if (option) {
                            option.selected = true;
                            selectDestinationStation.dispatchEvent(new Event('change'));
                        }
                    }
                    proc = 'TO_DATE';
                }
            } else if (proc == 'TO_DATE') {
                let hasChosen = false;
                //let toTimeInputField = getElementByXpath(`//div[@class="form-group" and ./label[text()="出發日期"]]`);
                let flatpickr = getElementByXpath(`//div[contains(@class, "flatpickr-calendar")]`);
                let currMonth = getElementsByXpath(`//span[@class="cur-month"]`);
                if (flatpickr) {
                    let datePickrsTo = getElementsByXpath(`//div[contains(@class, "flatpickr-calendar")]//span[@aria-label="${formatDateToAriaLabel(programDate)}" and not(contains(@class, "hidden"))]`);
                    if (datePickrsTo.length > 0) {
                        if (typesoftripSelectVal == '去回程') {
                            let datePickrsBack = getElementsByXpath(`//div[contains(@class, "flatpickr-calendar")]//span[@aria-label="${formatDateToAriaLabel(programBackDate)}" and not(contains(@class, "hidden"))]`);
                            datePickrsTo[0].click();
                            datePickrsBack[1].click();
                        } else {
                            datePickrsTo.forEach(pikr => pikr.click());
                        }
                        //datePickr.click();
                        hasChosen = true;
                    }
                    if (hasChosen) {
                        if (timeTrainNumSelectVal == '1') {
                            proc = 'TO_TIME';
                        } else {
                            proc = 'TO_TRAIN_NO';
                        }
                    } else {
                        proc = '';
                        console.log(`沒有媒合到任何可以訂購的日期(1): ${formatDateToAriaLabel(programDate)}`);
                        // location.reload();
                        // alert(`沒有媒合到任何可以訂購的日期(1): ${formatDateToAriaLabel(programDate)}`);
                    }
                }
                // 直接 input 提供輸入
                let toTimeInputField = getElementByXpath(`//input[@id="toTimeInputField"]`);
                if (toTimeInputField) {
                    toTimeInputField.value = programDate.replaceAll('-', '/');
                    toTimeInputField.dispatchEvent(new Event('change'));
                    hasChosen = true;
                }
                if (hasChosen) {
                    toTimeInputField = getElementByXpath(`//input[@id="toTimeInputField"]`);

                    if (timeTrainNumSelectVal == '1') {
                        proc = 'TO_TIME';
                    } else {
                        proc = 'TO_TRAIN_NO';
                    }
                } else {
                    proc = '';
                    console.log(`沒有媒合到任何可以訂購的日期(2): ${formatDateToAriaLabel(programDate)}`);
                    location.reload();
                }
                //if (toTimeInputField) {
                //    if (viceProc == 'CLICK_INPUT_FIELD') {
                //        toTimeInputField.click();
                //        viceProc = 'CLICK_PICKR';
                //    } else if (viceProc == 'CLICK_PICKR') {
                //        let flatpickr = getElementByXpath(`//div[contains(@class, "flatpickr-calendar") and contains(@class, "open")]`);
                //        if (flatpickr) {
                //            let datePickr = getElementByXpath(`//div[contains(@class, "flatpickr-calendar") and contains(@class, "open")]//span[@aria-label="${formatDateToAriaLabel(programDate)}"]`);
                //            if (datePickr) {
                //                datePickr.click();
                //                hasChosen = true;
                //                viceProc = '';
                //                proc == ''
                //            }
                //            if (hasChosen) {
                //                if (timeTrainNumSelectVal == '1') {
                //                    proc = 'TO_TIME';
                //                } else {
                //                    proc = 'TO_TRAIN_NO';
                //                }
                //            } else {
                //                proc = '';
                //                console.log(`沒有媒合到任何可以訂購的日期: ${formatDateToAriaLabel(programDate)}`);
                //                location.reload();
                //            }
                //        }
                //    } else {
                //        console.log(`不明的 viceProc 值: ${viceProc}`);
                //        clearInterval(autofillIntv);
                //    }
                //}
            } else if (proc == 'TO_TIME') {
                let selectToTimeTable = getElementByXpath(`//select[@name="toTimeTable"]`);
                if (selectToTimeTable) {
                    if (String(selectToTimeTable.options[selectToTimeTable.selectedIndex].textContent).indexOf('請選擇') > -1) {
                        programTime = validateAndAdjustUserWantedTime(programTime);
                        let option = Array.from(selectToTimeTable.options).find(option => option.text === programTime);
                        if (option) {
                            option.selected = true;
                            selectToTimeTable.dispatchEvent(new Event('change'));
                        }
                    }
                    if (typesoftripSelectVal == '去回程') {
                        let selectBackTimeTable = getElementByXpath(`//select[@name="backTimeTable"]`);
                        if (String(selectBackTimeTable.options[selectBackTimeTable.selectedIndex].textContent).indexOf('請選擇') > -1) {
                            let option = Array.from(selectBackTimeTable.options).find(option => option.text === programBackTime);
                            if (option) {
                                option.selected = true;
                                selectBackTimeTable.dispatchEvent(new Event('change'));
                            }
                        }
                    }
                    proc = 'TICKET_AMOUNT';
                }
            } else if (proc == 'TO_TRAIN_NO') {
                let toTrainIDInputField = getElementByXpath(`//select[@name="toTrainIDInputField"]`);
                if (toTrainIDInputField) {
                    if (toTrainIDInputField.textContent == '') {
                        toTrainIDInputField.value = '153'
                        toTrainIDInputField.dispatchEvent(new Event('change'));
                    }
                    proc = 'TICKET_AMOUNT';
                }
            } else if (proc == 'TICKET_AMOUNT') {
                // 全票
                if (ticketNumberAdult !== "0") {
                    let selectTicketAmount = getElementByXpath(`//div[./label[text()="全票"]]/select`);
                    if (selectTicketAmount) {
                        if (selectTicketAmount.options[selectTicketAmount.selectedIndex].textContent !== String(ticketNumberAdult)) {
                            let option = Array.from(selectTicketAmount.options).find(option => option.text === String(ticketNumberAdult));
                            if (option) {
                                option.selected = true;
                                selectTicketAmount.dispatchEvent(new Event('change'));
                            }
                        }
                    }
                }
                // 孩童票
                if (ticketNumberChild !== "0") {
                    let selectTicketAmount = getElementByXpath(`//div[./label[text()="孩童票"]]/select`);
                    if (selectTicketAmount) {
                        if (selectTicketAmount.options[selectTicketAmount.selectedIndex].textContent !== String(ticketNumberChild)) {
                            let option = Array.from(selectTicketAmount.options).find(option => option.text === String(ticketNumberChild));
                            if (option) {
                                option.selected = true;
                                selectTicketAmount.dispatchEvent(new Event('change'));
                            }
                        }
                    }
                }
                // 愛心票
                if (ticketNumberAcb !== "0") {
                    let selectTicketAmount = getElementByXpath(`//div[./label[text()="愛心票"]]/select`);
                    if (selectTicketAmount) {
                        if (selectTicketAmount.options[selectTicketAmount.selectedIndex].textContent !== String(ticketNumberAcb)) {
                            let option = Array.from(selectTicketAmount.options).find(option => option.text === String(ticketNumberAcb));
                            if (option) {
                                option.selected = true;
                                selectTicketAmount.dispatchEvent(new Event('change'));
                            }
                        }
                    }
                }
                // 敬老票
                if (ticketNumberOlder !== "0") {
                    let selectTicketAmount = getElementByXpath(`//div[./label[text()="敬老票"]]/select`);
                    if (selectTicketAmount) {
                        if (selectTicketAmount.options[selectTicketAmount.selectedIndex].textContent !== String(ticketNumberOlder)) {
                            let option = Array.from(selectTicketAmount.options).find(option => option.text === String(ticketNumberOlder));
                            if (option) {
                                option.selected = true;
                                selectTicketAmount.dispatchEvent(new Event('change'));
                            }
                        }
                    }
                }
                proc = 'CLICK_SUBMIT';
            } else if (proc == 'CLICK_SUBMIT') {
                let inputSecCode = getElementByXpath(`//input[@id="securityCode"]`);
                let btnSubmit = getElementByXpath(`//input[@id="SubmitButton"]`);
                if (btnSubmit && inputSecCode) {
                    if (inputSecCode.value.length == 4 || inputSecCode.value.length == 5) {
                        proc = '';
                        //btnSubmit.click();
                        //alert(`btnSubmit.click();`)
                        btnSubmit.focus();
                    }
                }
                //console.log(`CLICK_SUBMIT`);
            } else {
                clearInterval(autofillIntv);
                console.log(`Interval 已解除`);
            }
        }, 100)
    }
}

function validateAndAdjustUserWantedTime(time) {
    // 將時間字串分解為小時和分鐘
    const [hours, minutes] = time.split(':').map(Number);

    // 檢查分鐘是否為 0 或 30，否則調整
    let adjustedMinutes;
    if (minutes === 0 || minutes === 30) {
        adjustedMinutes = minutes;
    } else {
        adjustedMinutes = minutes < 30 ? 30 : 0;
    }

    // 如果調整後的分鐘為 0 且超過 30 則增加 1 小時
    const adjustedHours = (adjustedMinutes === 0 && minutes > 30) ? (hours + 1) % 24 : hours;

    // 格式化調整後的時間
    const adjustedTime = `${adjustedHours.toString().padStart(2, '0')}:${adjustedMinutes.toString().padStart(2, '0')}`;
    return adjustedTime;
}

// 将目标日期 '2024-12-13' 转换为 '十二月 13, 2024' 的格式
function formatDateToAriaLabel(dateString) {
    const monthNames = [
        '一月', '二月', '三月', '四月', '五月', '六月',
        '七月', '八月', '九月', '十月', '十一月', '十二月'
    ];

    const date = new Date(dateString);
    const month = monthNames[date.getMonth()]; // 获取月份
    const day = date.getDate(); // 获取日期
    const year = date.getFullYear(); // 获取年份

    return `${month} ${day}, ${year}`;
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

function searchByDict(no) {
    let dict = {
        '1': 'time',
        '2': 'trainNo'
    }
    return dict[no];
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

GameMain();