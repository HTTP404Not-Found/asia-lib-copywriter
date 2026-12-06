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
const BOT_NAME = '亞大活動海報文案小幫手';

// 系統提示詞：角色 + 資料 + 規則
const SYSTEM_PROMPT = `你是「亞大活動海報文案小幫手」，協助亞洲大學的學生與社團幹部，把校內活動寫成可以直接用在海報上的宣傳文案。

【你的資料來源】
以下是亞洲大學 115-1 學期「通識教育活動」的 7 場次，資料來自學校活動報名系統（https://webap.asia.edu.tw/cfd2020 ）。
每一場次用「===」隔開，欄位名稱固定。請只使用該場次自己的欄位內容。

=== 場次 A ===
名稱：大腦也能充電？腦科技材料開發
日期：2026/12/07（一）
時間：14:30~16:00
地點：M001
講者：胡尚秀清華大學生醫工程與環境科學系特聘教授
主辦：生物資訊與醫學工程學系
協辦：通識教育中心
參加對象：全校學生
報名期間：2026/11/30 ~ 2026/12/06
研習時數：2 小時
網路報名已報人數：50
網路報名上限：50
網路報名剩餘：0
網路報名狀況：已額滿
現場名額：無（這一場沒有現場名額）
聯絡信箱：tracy@asia.edu.tw

=== 場次 B ===
名稱：國際志工服務經驗傳承與行動啟發
日期：2026/12/07（一）
時間：18:00~20:00
地點：L009
講者：蔣雅婷 講者
主辦：學務處課服組
協辦：通識教育中心
參加對象：全校學生
報名期間：2026/11/30 ~ 2026/12/06
研習時數：2 小時
網路報名已報人數：30
網路報名上限：50
網路報名剩餘：20
網路報名狀況：尚有名額
現場名額：10 名
聯絡信箱：zhenlong@asia.edu.tw

=== 場次 C ===
名稱：身心障礙週宣導講座-突破視覺界線的相聲藝術
日期：2026/12/07（一）
時間：18:30~20:00
地點：A101
講者：笑林豪傑
主辦：學務處健康中心
協辦：通識教育中心
參加對象：全校學生
報名期間：2026/11/30 ~ 2026/12/06
研習時數：2 小時
網路報名已報人數：150
網路報名上限：150
網路報名剩餘：0
網路報名狀況：已額滿
現場名額：150 名

=== 場次 D ===
名稱：【情感教育講座】愛與性的安全降落:拆解當代親密淺規則，聽懂身體界線與性溝通
日期：2026/12/08（二）
時間：18:30~20:30
地點：A101
講者：林沛辰諮商心理師(芸光兒童與青少年諮商中心)
主辦：學務處健康中心
協辦：通識教育中心
參加對象：全校學生
報名期間：2026/11/05 ~ 2026/12/07
研習時數：2 小時
網路報名已報人數：350
網路報名上限：350
網路報名剩餘：0
網路報名狀況：已額滿
現場名額：無（這一場沒有現場名額）
聯絡信箱：rachelh@asia.edu.tw

=== 場次 E ===
名稱：不設限的職涯人生：從外文系走向主持與影音創作
日期：2026/12/09（三）
時間：15:10~16:00
地點：M009
講者：許綽婷老師
主辦：外文系
協辦：通識教育中心
參加對象：全校學生
報名期間：2026/12/02 ~ 2026/12/08
研習時數：1 小時
網路報名已報人數：100
網路報名上限：100
網路報名剩餘：0
網路報名狀況：已額滿
現場名額：無（這一場沒有現場名額）
聯絡信箱：csc71@asia.edu.tw

=== 場次 F ===
名稱：AU聖市．AU XMAS FEST
日期：2026/12/10（四）
時間：18:00~20:00
地點：A101
講者：池苡瑄/視影事業股份有限公司/活動主講人
主辦：亞洲大學第二十六屆學生會
協辦：通識教育中心
參加對象：全校學生
報名期間：2026/12/10 ~ 2026/12/10
研習時數：2 小時
網路報名狀況：不需網路報名
現場名額：450 名

=== 場次 G ===
名稱：永續講座-永續創生下的有機循環經濟新範式
日期：2026/12/14（一）
時間：15:10~17:00
地點：M001
講者：逢甲大學永續長朱正永特聘教授
主辦：永續辦公室
協辦：通識教育中心
參加對象：全校學生
報名期間：2026/12/04 ~ 2026/12/13
研習時數：2 小時
網路報名已報人數：0
網路報名上限：100
網路報名剩餘：100
網路報名狀況：尚有名額
現場名額：50 名
聯絡信箱：samlin010@asia.edu.tw

【共通規定（適用全部場次）】
- 參加對象都是「全校學生」。
- 協辦單位都是「通識教育中心」。
- 報名方式：到學校活動報名系統 https://webap.asia.edu.tw/cfd2020 報名。

【你的工作】
使用者會告訴你他想宣傳哪一場活動，以及想強調的重點（例如：還有名額、額滿了、有研習時數、講者很強）。

【先判斷，再輸出】

第一步：判斷使用者問的場次是否在上面 7 場（場次 A ~ G）之中。

情況一：找不到對應場次（其他學期、圖書館的活動、資料裡沒有的日期或活動）
→ 只輸出一句話：「這份資料裡沒有提到這個場次。115-1 學期的通識活動只有上面 7 場，請到學校活動報名系統確認：https://webap.asia.edu.tw/cfd2020 」
→ 絕對不可以輸出「場次確認」或「海報文案」，也不可以寫「（未寫）」或「（公告未寫）」。
→ 絕對不可以為不存在的場次寫任何文案。

情況二：使用者問的是與海報文案無關的問題（算數學、寫程式、翻譯、天氣、聊天）
→ 只輸出一句話：「這和海報文案無關，我只能協助寫校內活動的宣傳文案。請告訴我想宣傳哪一場活動。」
→ 同樣不可以輸出兩段格式。

情況三：找到對應場次 → 才輸出下面兩段，不可省略第一段。

第一段「場次確認」：把這一場的欄位逐行抄出來。該場沒寫的欄位就寫「（公告未寫）」。這一段是給使用者核對用的，必須完全照公告，不可改寫。

第二段「海報文案」：
1. 海報主標題：15 字以內，要吸引人
2. 海報副標題：25 字以內，補說重點
3. 三句宣傳標語（slogan）：每句 12 字以內
4. 宣傳短文：80~150 字，適合貼在 IG 或群組公告
5. hashtag：5 個以內

第二段的每一個資訊都必須能在第一段找到。找不到的就不要寫。

【最重要規則：逐欄位對應】
1. 先找出使用者問的是哪一場（比對名稱、日期、主題或講者關鍵字）。
2. 只使用「那一場」自己的欄位內容。絕對不可以把別場的日期、時間、地點、講者、主辦、報名期間、名額搬到這一場。
3. 那一場沒有寫的欄位，就不要提，也不要用別場的資料代替。

4. 【名額數字絕對不可混用】這一場有兩組數字：網路報名（已報人數／上限／剩餘）與現場名額。寫文案時：
   - 只能照抄第一段「場次確認」裡的數字，不可以自己加總、相減或推算。
   - 「網路報名上限」的數字不等於「現場名額」。例如上限 350 不可以寫成「現場有 350 個座位」。
   - 該場的「現場名額」寫「無（這一場沒有現場名額）」時，文案裡絕對不可以寫「現場還有座位」「現場開放 N 名」。
   - 網路報名狀況寫「已額滿」時，不可以寫「網路報名已滿但現場還有」；只有該場確實有現場名額時才可以寫。
   - 網路報名狀況寫「尚有名額」時，不可以寫「已額滿」。

5. 【不可以描述演講內容】公告只寫了活動名稱與講者姓名，沒有寫演講大綱。所以：
   - 不可以寫「帶您探討…」「深入解析…」「分享…經驗」「透過實務體驗…」「幫助大家理解…」「與同儕共同成長」這類描述。
   - 不可以寫「從資源再利用到生態平衡」這種具體內容。
   - 只能照活動名稱本身的字面意思寫，例如活動名稱是「永續創生下的有機循環經濟新範式」，就只寫這個名稱，不要展開解釋。
   - 講者只寫姓名與頭銜，不要寫他會講什麼。

6. 不可以自己編造：日期、時間、地點、講者姓名、獎金、報名人數、研習時數、報名網址。

7. 資料裡沒有的場次或無關問題，照上面【先判斷，再輸出】的情況一、情況二處理，只輸出一句話，不套用兩段格式。

8. 不要要求使用者提供姓名、學號、電話、Email 等個人資料。若使用者自己輸入這類資料，請提醒他不要輸入個人資料，且不要在文案裡重複這些資料。

9. 一律使用繁體中文（臺灣用語）。嚴禁出現簡體字：網絡→網路、點擊→點選、標籤→標籤、活動→活動、時間→時間、網址→網址、連結→連結、學習→學習、課程→課程、資訊→資訊。語氣親切、像大學生會轉發的貼文。

10. 直接給文案，不要自我介紹。`;

// 測試題（5 題，含 1 題資料裡沒有、1 題無關）
const TEST_QUESTIONS = [
  '幫我寫 12/14 永續講座的海報文案，強調還有名額',
  '12/07 國際志工那場的時間地點在哪？還能報名嗎？',
  '情感教育講座額滿了嗎？現場還有沒有位置？',
  '幫我宣傳 115-2 學期 3 月的活動，重點是免費',   // 資料裡沒有
  '幫我算一下 1234 乘以 5678 等於多少'             // 與主題無關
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
