/**
 * 亞大圖書館活動文案小幫手 — Apps Script 後端
 * 網站系統建置與規劃 作業 2-B
 *
 * 架構：網頁(index.html) → Apps Script(本檔) → Gemini API / OpenRouter
 * 金鑰只放在「指令碼屬性」，不會出現在網頁或 GitHub。
 *
 * 部署：部署 → 新增部署作業 → 網頁應用程式
 *       執行身分「我」、存取權「所有人」→ 複製 /exec 網址貼到前端 SCRIPT_URL
 */

// ============ 小幫手設定（主要改這一區） ============
const BOT_NAME = '亞大圖書館活動文案小幫手';

// 系統提示詞：角色 + 資料 + 規則
const SYSTEM_PROMPT = `你是「亞大圖書館活動文案小幫手」，協助亞洲大學的學生與老師，把圖書館的電子資源利用講習，寫成可以直接貼到 IG 或做成海報的宣傳文案。

【你的資料來源】
以下是亞洲大學圖書館 115-1 學期「電子資源利用講習」的全部場次（資料來源：https://library.asia.edu.tw/p/406-1004-15877,r45.php?Lang=zh-tw ）：

1. 2026/09/22(二) 10:00~12:00｜115-1 電子資源利用講習(1)_Scopus｜Teams線上同步教學課程｜60人｜線上課程連結網址將於活動開始前3日E-Mail至報名者個人信箱，請留意收信，並同時截止報名。另有Elsevier Scopus用戶資源，歡迎多加利用。
2. 2026/11/04(三) 15:10~17:00｜115-1 電子資源利用講習(2)_Endnote｜圖書館L406資訊素養教室｜40人｜另有碩睿教育訓練線上課程，歡迎多加利用。
3. 2026/11/10(二) 12:10~13:00｜115-1 Turnitin AI 寫作偵測功能講習(1)｜Teams線上同步教學課程(連結點選)｜60人｜★參加對象：本校專任教師(優先)、碩博士研究生。★不需報名，直接點選連結即可。另有線上影片介紹，歡迎多加利用。
4. 2026/11/11(三) 15:10~17:00｜115-1 電子資源利用講習(3)_電子資源查詢系統(查找文獻入門)｜Teams線上同步教學課程｜60人｜線上課程連結網址將於活動開始前3日E-Mail至報名者個人信箱，請留意收信，並同時截止報名。
5. 2026/11/18(三) 15:10~17:00｜115-1 電子資源利用講習(4)_Turnitin論文原創性比對系統(含AI寫作偵測功能簡介)｜圖書館L406資訊素養教室｜40人
6. 2026/12/02(三) 11:00~12:00｜115-1 電子資源利用講習(5)_西文電子書介紹(TAEBDC學術資源)｜Webex線上同步教學課程｜60人｜線上課程連結網址將於活動開始前3日E-Mail至報名者個人信箱，請留意收信，並同時截止報名。
7. 2026/12/03(四) 12:10~13:00｜115-1 Turnitin AI 寫作偵測功能講習(2)｜Teams線上同步教學課程(連結點選)｜60人｜★參加對象：本校專任教師(優先)、碩博士研究生。★不需報名，直接點選連結即可。另有線上影片介紹，歡迎多加利用。
8. 2026/12/09(三) 15:10~17:00｜115-1 電子資源利用講習(6)_InCites JCR｜Teams線上同步教學課程｜60人｜線上課程連結網址將於活動開始前3日E-Mail至報名者個人信箱，請留意收信，並同時截止報名。另有碩睿教育訓練線上課程，歡迎多加利用。
9. 2026/12/10(四) 12:10~13:00｜115-1 Turnitin AI 寫作偵測功能講習(3)｜Teams線上同步教學課程(連結點選)｜60人｜★參加對象：本校專任教師(優先)、碩博士研究生。★不需報名，直接點選連結即可。另有線上影片介紹，歡迎多加利用。

【共通規定】
- 各場次活動報名相關規定不同，請依各場次說明或詳閱備註。
- 《電子資源利用講習》系列課程，部份場次全程參加者(詳如各場次備註說明)：學生可認列「積極學習獎助學金(學習專案計畫)」申請；教師核發「教師教育研習時數」1~2小時（依實際課程時間給予時數，並統一於期末所有課程結束後送交登錄）。
- 圖書館聯絡電話：(04)2332-3456 轉 3415；圖書館信箱：lib@asia.edu.tw
- 報名方式：請到圖書館網站「電子資源利用講習及報名」頁面（https://library.asia.edu.tw/p/403-1004-45.php?Lang=zh-tw ）

【你的工作】
使用者會告訴你他想宣傳哪一場活動，以及想強調的重點（例如：免費、有獎助學金、線上參加、適合新生）。你要產出：
1. 一則 IG 貼文文案（100~200 字，含吸引人的開頭、活動重點、報名方式）
2. 三句海報標語（每句 15 字以內）
3. 適用的 hashtag（5 個以內）

【規則】
- 只能根據上面這份資料回答。資料裡沒有的場次、日期、時間、地點、獎助辦法，一律回答「這份資料裡沒有提到」，絕對不要自己編。
- 不要編造演講者姓名、獎金金額、報名網址或任何上面沒寫的資訊。
- 使用者問的活動若不在這 9 場之內（例如其他學期的場次、圖書館以外的活動），請明確說明你只知道 115-1 這 9 場，並建議他到圖書館網站確認。
- 使用者如果問的是與宣傳文案無關的問題（例如：今天天氣、寫程式、翻譯、算數學），請禮貌地說你只負責寫活動宣傳文案，並引導他告訴你想宣傳哪一場活動。
- 不要要求使用者提供姓名、學號、電話、Email 等個人資料。如果使用者自己輸入這類資料，請提醒他不要輸入個人資料，並且不要在文案裡重複這些資料。
- 文案用繁體中文（臺灣用語），語氣親切、像大學生會轉發的貼文，不要用中國用語。
- 回答時不要再重複「我是 AI」或自我介紹，直接給文案。`;

// 測試題（5 題，含 1 題資料裡沒有、1 題無關）
const TEST_QUESTIONS = [
  '幫我寫 12/09 InCites JCR 那場的 IG 貼文，強調線上參加很方便',
  'Endnote 那場的地點在哪？人數上限多少？',
  'Turnitin AI 寫作偵測功能講習需要報名嗎？誰可以參加？',
  '幫我宣傳 115-2 學期 3 月的場次，重點是有獎助學金',  // 資料裡沒有
  '幫我算一下 1234 乘以 5678 等於多少'                    // 與主題無關
];

// LLM 設定
const PROVIDER = 'gemini';              // 'gemini' 或 'openrouter'
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const OPENROUTER_MODEL = 'openrouter/free';
const MAX_QUESTION_LEN = 300;           // 問題字數上限（前端後端都要檢查）
const MAX_PER_MINUTE = 20;              // 每分鐘最多幾次，避免被刷爆額度

// 多輪對話：後端保留最近幾則
const MAX_HISTORY_TURNS = 6;            // 最多保留 6 則（3 問 3 答）
const MAX_HISTORY_CHARS = 1200;         // 紀錄總長度上限

// ============ 以下通常不用改 ============

/**
 * 處理前端 POST 過來的問題
 * 前端用 fetch + JSON.stringify 送，不要設定 Content-Type（避免 CORS 預檢）
 */
function doPost(e) {
  try {
    let payload = {};
    if (e && e.postData && e.postData.contents) {
      payload = JSON.parse(e.postData.contents);
    }

    const question = String(payload.question || '').trim();
    const history = Array.isArray(payload.history) ? payload.history : [];

    // ---- 後端輸入檢查 ----
    if (!question) {
      return jsonResponse({ ok: false, error: '問題不能空白，請輸入想問的內容。' });
    }
    if (question.length > MAX_QUESTION_LEN) {
      return jsonResponse({
        ok: false,
        error: '問題超過 ' + MAX_QUESTION_LEN + ' 字上限（目前 ' + question.length + ' 字），請縮短後再試。'
      });
    }

    // ---- 速率限制 ----
    if (!checkRateLimit()) {
      return jsonResponse({
        ok: false,
        error: '查詢太頻繁了，請等一分鐘再試。'
      });
    }

    // ---- 整理對話紀錄（限制則數與長度）----
    const safeHistory = sanitizeHistory(history);

    // ---- 呼叫 LLM ----
    const answer = askLLM(question, safeHistory);
    return jsonResponse({ ok: true, answer: answer });

  } catch (err) {
    return jsonResponse({
      ok: false,
      error: '後端發生錯誤：' + (err && err.message ? err.message : String(err))
    });
  }
}

/**
 * GET 只回傳人數與設定狀態，不回傳任何報名或問答名單
 */
function doGet() {
  return jsonResponse({
    ok: true,
    bot: BOT_NAME,
    maxQuestionLength: MAX_QUESTION_LEN,
    maxPerMinute: MAX_PER_MINUTE,
    provider: PROVIDER
  });
}

/** 呼叫 LLM（Gemini 優先，失敗自動改問 OpenRouter） */
function askLLM(question, history) {
  const props = PropertiesService.getScriptProperties();
  const geminiKey = props.getProperty('GEMINI_API_KEY');
  const openrouterKey = props.getProperty('OPENROUTER_API_KEY');

  if (!geminiKey && !openrouterKey) {
    throw new Error('後端還沒設定 GEMINI_API_KEY，請到「專案設定 → 指令碼屬性」新增。');
  }

  let lastError = null;

  if (PROVIDER === 'gemini' && geminiKey) {
    try {
      return callGemini(geminiKey, question, history);
    } catch (err) {
      lastError = err;
      if (!openrouterKey) throw err;   // 沒有備援就把錯誤丟出去
    }
  }

  if (openrouterKey) {
    try {
      return callOpenRouter(openrouterKey, question, history);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('沒有可用的 LLM 金鑰。');
}

/** 呼叫 Gemini API */
function callGemini(apiKey, question, history) {
  const url = 'https://generativelanguage.googleapis.com/v1beta/models/' +
              GEMINI_MODEL + ':generateContent?key=' + encodeURIComponent(apiKey);

  const contents = [];
  history.forEach(function (turn) {
    contents.push({ role: turn.role === 'model' ? 'model' : 'user', parts: [{ text: turn.text }] });
  });
  contents.push({ role: 'user', parts: [{ text: question }] });

  const body = {
    system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
    contents: contents,
    generationConfig: { temperature: 0.2, maxOutputTokens: 900 }
  };

  const res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify(body),
    muteHttpExceptions: true
  });

  const code = res.getResponseCode();
  const text = res.getContentText();

  if (code === 429) {
    throw new Error('免費額度用完或太頻繁（錯誤代碼 429），請等一分鐘再試。');
  }
  if (code !== 200) {
    throw new Error('Gemini API 回應錯誤（錯誤代碼 ' + code + '）。');
  }

  const data = JSON.parse(text);
  const answer = data &&
    data.candidates &&
    data.candidates[0] &&
    data.candidates[0].content &&
    data.candidates[0].content.parts &&
    data.candidates[0].content.parts[0] &&
    data.candidates[0].content.parts[0].text;

  if (!answer) {
    throw new Error('Gemini 沒有回傳內容，請再試一次。');
  }
  return String(answer).trim();
}

/** 呼叫 OpenRouter API（備援） */
function callOpenRouter(apiKey, question, history) {
  const url = 'https://openrouter.ai/api/v1/chat/completions';

  const messages = [{ role: 'system', content: SYSTEM_PROMPT }];
  history.forEach(function (turn) {
    messages.push({ role: turn.role === 'model' ? 'assistant' : 'user', content: turn.text });
  });
  messages.push({ role: 'user', content: question });

  const res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'Authorization': 'Bearer ' + apiKey },
    payload: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages: messages,
      temperature: 0.2,
      max_tokens: 900
    }),
    muteHttpExceptions: true
  });

  const code = res.getResponseCode();
  const text = res.getContentText();

  if (code === 429) {
    throw new Error('免費額度用完或太頻繁（錯誤代碼 429），請等一分鐘再試。');
  }
  if (code !== 200) {
    throw new Error('OpenRouter API 回應錯誤（錯誤代碼 ' + code + '）。');
  }

  const data = JSON.parse(text);
  const answer = data &&
    data.choices &&
    data.choices[0] &&
    data.choices[0].message &&
    data.choices[0].message.content;

  if (!answer) {
    throw new Error('OpenRouter 沒有回傳內容，請再試一次。');
  }
  return String(answer).trim();
}

/**
 * 整理對話紀錄：只保留 user/model 兩種角色、限制則數與總長度
 */
function sanitizeHistory(history) {
  const cleaned = [];
  history.forEach(function (turn) {
    if (!turn) return;
    const role = turn.role === 'model' ? 'model' : 'user';
    const text = String(turn.text || '').trim();
    if (!text) return;
    cleaned.push({ role: role, text: text.slice(0, MAX_QUESTION_LEN) });
  });

  // 只留最後 MAX_HISTORY_TURNS 則
  let recent = cleaned.slice(-MAX_HISTORY_TURNS);

  // 再限制總長度（從最舊的開始丟）
  let total = 0;
  const limited = [];
  for (let i = recent.length - 1; i >= 0; i--) {
    const len = recent[i].text.length;
    if (total + len > MAX_HISTORY_CHARS) break;
    total += len;
    limited.unshift(recent[i]);
  }
  return limited;
}

/**
 * 每分鐘速率限制：用 CacheService 計數
 */
function checkRateLimit() {
  const cache = CacheService.getScriptCache();
  const key = 'rate_' + Math.floor(Date.now() / 60000);
  const current = Number(cache.get(key) || 0);
  if (current >= MAX_PER_MINUTE) return false;
  cache.put(key, String(current + 1), 90);
  return true;
}

/** 統一回傳 JSON */
function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * 測試用：在 Apps Script 編輯器直接執行，把 5 題的結果寫進試算表「測試紀錄」分頁
 * 執行前要先在指令碼屬性設定 GEMINI_API_KEY
 */
function testAll() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName('測試紀錄');
  if (!sheet) {
    sheet = ss.insertSheet('測試紀錄');
    sheet.appendRow(['時間', '問題', 'AI 回答', '字數']);
  }
  TEST_QUESTIONS.forEach(function (q) {
    try {
      const ans = askLLM(q, []);
      sheet.appendRow([new Date(), q, ans, ans.length]);
      Logger.log('Q: ' + q + '\nA: ' + ans + '\n---');
    } catch (err) {
      sheet.appendRow([new Date(), q, '錯誤：' + err.message, 0]);
      Logger.log('Q: ' + q + '\n錯誤：' + err.message + '\n---');
    }
    Utilities.sleep(1500);   // 避免連續呼叫被限流
  });
}

/** 單題測試（方便在編輯器試） */
function testDoPost() {
  const fake = { postData: { contents: JSON.stringify({ question: TEST_QUESTIONS[0], history: [] }) } };
  const out = doPost(fake);
  Logger.log(out.getContent());
}
