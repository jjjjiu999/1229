let moonFrames = [];
let marsFrames = [];
let venusFrames = []; // 新增：venus 精靈幀陣列
let queenFrames = []; // 新增：queen 精靈幀陣列
let rabbitFrames = []; // 新增：兔子精靈幀陣列
let catImg = null; // 新增：提示用的貓圖片
let totalImagesToLoad = 0; // 新增：預期載入總數
let imagesLoadedCount = 0; // 新增：已載入（成功或失敗）計數
let isSetup = false; // 新增：setup 是否已執行
let unifiedW = null; // 新增：紀錄統一寬度
const moonFrameDelay = 8; // 月亮動畫速度
const marsFrameDelay = 6; // 火星動畫速度（稍快一點）
const venusFrameDelay = 7; // 新增：金星動畫速度
const queenFrameDelay = 5; // 新增：queen 動畫速度（可調整）
const rabbitFrameDelay = 8; // 新增：兔子動畫速度
let moonW, moonH;
let marsW, marsH;
let venusW, venusH; // 新增：金星放大倍數（可調整）
let queenW, queenH; // 新增：queen 尺寸
let rabbitW, rabbitH; // 新增：兔子尺寸
const failedImages = []; // 新增：記錄無法載入的檔案
const moonScale = 2.25; // 放大倍數（可調整）
const moonBoost = 2.25; // 月亮額外放大倍數（2.25），以 unifiedW 為基準放大
const moonSpeed = 8; // 新增：月亮左右鍵移動速度（像素/幀）
const marsBoost = 2.0; // 新增：火星額外放大倍數（可微調）
const marsScale = 2.0; // 火星放大倍數（可調整）
const venusScale = 2.0; // 新增：金星放大倍數（可調整）
const queenBoost = 2.0; // 新增：queen 額外放大倍數（2.0）
const queenScale = 2.0; // 新增：queen 放大倍數（可調整）
const rabbitScale = 2.0; // 新增：兔子放大倍數
const rabbitBoost = 2.0; // 新增：兔子額外放大倍數
let moonPosX = null; // 新增：月亮目前位置（平滑追蹤）
let moonPosY = null;
let warnedMissingMoon = false; // 新增：避免重複警告
let imagesFinishedLoading = false; // 新增：所有預期圖片是否已嘗試載入完成
let bgImage = null; // 新增：背景圖片
const bgCandidates = ['background/back.jpg']; // 背景改為 background/back.jpg

let fireworks = []; // 新增：煙火陣列
let gravity; // 新增：重力
// 遊戲狀態與題庫變數
let gameState = 'PLAYING'; // 'PLAYING', 'QUIZ'
let currentQuestion = null;
let currentNpc = null;
let quizCooldown = 0;
let energy = 0; // 初始能量為 0（右上角顯示）
const energyMax = 100;
const energyIncreaseOnCorrect = 10; // 答對增加能量
const energyDecreaseOnWrong = 10; // 答錯扣除能量
let feedbackMsg = ""; // 回饋訊息
let feedbackTimer = 0; // 回饋顯示計時
let showHint = false; // 是否顯示提示
const npcInteractions = { mars: 0, venus: 0, queen: 0, rabbit: 0 };

// 每個 NPC 的狀態：位置、速度、是否已被啟動（active）以及 idle offset 用於待機擺動
const npcStates = {
  mars: { x: null, y: null, vx: 0, vy: 0, active: false, idleOffset: Math.random() * 1000 },
  queen: { x: null, y: null, vx: 0, vy: 0, active: false, idleOffset: Math.random() * 1000 },
  venus: { x: null, y: null, vx: 0, vy: 0, active: false, idleOffset: Math.random() * 1000 },
  rabbit: { x: null, y: null, vx: 0, vy: 0, active: false, idleOffset: Math.random() * 1000 }
};
const questionBank = [
  { q: "LMS 的全名是什麼？", options: ["Learning Management System", "Local Media Server", "Long Message Service", "Level Management System"], ans: 0, hint: "管理學習過程的系統 (Learning...)" },
  { q: "下列何者為同步教學工具？", options: ["Moodle 論壇", "Zoom", "預錄影片", "Email"], ans: 1, hint: "可以即時視訊互動的軟體" },
  { q: "MOOC 是什麼縮寫？", options: ["Massive Open Online Course", "Multi-User Online Chat", "Modern Online Open Class", "Media Open Online Center"], ans: 0, hint: "大規模開放線上課程" },
  { q: "翻轉教室 (Flipped Classroom) 的核心概念是？", options: ["老師在講台授課", "學生回家看影片，課堂做討論", "完全不使用教科書", "只在戶外上課"], ans: 1, hint: "課前自學，課中互動" },
  { q: "Gamification (遊戲化) 是指？", options: ["在課堂上打電動", "將遊戲設計元素應用於非遊戲情境", "製作教育遊戲", "禁止玩遊戲"], ans: 1, hint: "應用積分、徽章等遊戲機制" },
  { q: "下列何者屬於 AR (擴增實境) 的應用？", options: ["戴上頭盔進入虛擬世界", "寶可夢 GO (Pokemon GO)", "3D 列印", "雲端硬碟"], ans: 1, hint: "現實場景中疊加虛擬資訊" },
  { q: "STEM 教育中的 E 代表什麼？", options: ["English", "Engineering", "Economics", "Environment"], ans: 1, hint: "工程 (Engineering)" },
  { q: "下列何者不是非同步學習的特性？", options: ["時間彈性", "地點不限", "即時互動", "自我配速"], ans: 2, hint: "非同步無法做到「即時」" },
  { q: "Kahoot! 是一個什麼樣的工具？", options: ["影片剪輯軟體", "遊戲化評量平台", "程式設計工具", "3D 建模軟體"], ans: 1, hint: "課堂即時反饋與測驗遊戲" },
  { q: "下列何者是生成式 AI 工具？", options: ["ChatGPT", "Microsoft Word 2010", "小畫家", "Google Search"], ans: 0, hint: "能自動產生內容的 AI" }
];

function tryLoadBackground(index = 0, tried = []) {
  if (index >= bgCandidates.length) {
    // 全部嘗試失敗：把嘗試過的檔名一次記錄並視為已完成一個載入
    failedImages.push(...tried);
    imagesLoadedCount++;
    if (isSetup) computeSizes();
    if (imagesLoadedCount === totalImagesToLoad) {
      imagesFinishedLoading = true;
      console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + (bgImage ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
      if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
    }
    return;
  }

  const path = bgCandidates[index];
  loadImage(
    path,
    (img) => {
      bgImage = img;
      imagesLoadedCount++;
      if (isSetup) computeSizes();
      if (imagesLoadedCount === totalImagesToLoad) {
        imagesFinishedLoading = true;
        console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + (bgImage ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
        if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
      }
    },
    () => {
      // 嘗試下一個
      tried.push(path);
      tryLoadBackground(index + 1, tried);
    }
  );
}

function preload() {
  // 設定預期載入總數（moon:6, mars:5, venus:10, queen:13, background:1, rabbit:2, cat:1）
  totalImagesToLoad = 6 + 5 + 10 + 13 + 1 + 2 + 1;
  // 以序列方式嘗試載入背景檔案（只會在成功或全部失敗時將 background 的載入計數 +1）
  tryLoadBackground();
  // moon 資料夾內有 6 張獨立圖檔：5.png ~ 10.png（含失敗回呼）
  for (let i = 5; i <= 10; i++) {
    const path = `moon/${i}.png`;
    loadImage(
      path,
      (img) => {
        moonFrames.push(img);
        imagesLoadedCount++;
        if (isSetup) computeSizes();
        if (imagesLoadedCount === totalImagesToLoad) {
          imagesFinishedLoading = true;
          console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
          if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
        }
      },
      () => {
        failedImages.push(path);
        imagesLoadedCount++;
        if (isSetup) computeSizes();
        if (imagesLoadedCount === totalImagesToLoad) {
          imagesFinishedLoading = true;
          console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
          if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
        }
      }
    );
  }

  // mars 資料夾內有 5 張獨立圖檔：0.png ~ 4.png（含失敗回呼）
  for (let i = 0; i <= 4; i++) {
    const path = `mars/${i}.png`;
    loadImage(
      path,
      (img) => {
        marsFrames.push(img);
        imagesLoadedCount++;
        if (isSetup) computeSizes();
        if (imagesLoadedCount === totalImagesToLoad) {
          imagesFinishedLoading = true;
          console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
          if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
        }
      },
      () => {
        failedImages.push(path);
        imagesLoadedCount++;
        if (isSetup) computeSizes();
        if (imagesLoadedCount === totalImagesToLoad) {
          imagesFinishedLoading = true;
          console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
          if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
        }
      }
    );
  }
  // venus 資料夾內有 10 張獨立圖檔：0.png ~ 9.png（含失敗回呼）
  for (let i = 0; i <= 9; i++) {
    const path = `venus/${i}.png`;
    loadImage(
      path,
      (img) => {
        venusFrames.push(img);
        imagesLoadedCount++;
        if (isSetup) computeSizes();
        if (imagesLoadedCount === totalImagesToLoad) {
          imagesFinishedLoading = true;
          console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
          if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
        }
      },
      () => {
        failedImages.push(path);
        imagesLoadedCount++;
        if (isSetup) computeSizes();
        if (imagesLoadedCount === totalImagesToLoad) {
          imagesFinishedLoading = true;
          console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
          if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
        }
      }
    );
  }
  // queen 資料夾內有 13 張獨立圖檔：0.png ~ 12.png（含失敗回呼）
  for (let i = 0; i <= 12; i++) {
    const path = `queen/${i}.png`;
    loadImage(
      path,
      (img) => {
        queenFrames.push(img);
        imagesLoadedCount++;
        if (isSetup) computeSizes();
        if (imagesLoadedCount === totalImagesToLoad) {
          imagesFinishedLoading = true;
          console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
          if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
        }
      },
      () => {
        failedImages.push(path);
        imagesLoadedCount++;
        if (isSetup) computeSizes();
        if (imagesLoadedCount === totalImagesToLoad) {
          imagesFinishedLoading = true;
          console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
          if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
        }
      }
    );
  }
  // rabbit 資料夾內有 2 張獨立圖檔：0.png ~ 1.png（含失敗回呼）
  for (let i = 0; i <= 1; i++) {
    const path = `rabbit/${i}.png`;
    loadImage(
      path,
      (img) => {
        rabbitFrames.push(img);
        imagesLoadedCount++;
        if (isSetup) computeSizes();
        if (imagesLoadedCount === totalImagesToLoad) {
          imagesFinishedLoading = true;
          console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
          if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
        }
      },
      () => {
        failedImages.push(path);
        imagesLoadedCount++;
        if (isSetup) computeSizes();
        if (imagesLoadedCount === totalImagesToLoad) {
          imagesFinishedLoading = true;
          console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
          if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
        }
      }
    );
  }
  // 載入 cat.jpg
  loadImage(
    'cat.jpg',
    (img) => {
      catImg = img;
      imagesLoadedCount++;
      if (isSetup) computeSizes();
      if (imagesLoadedCount === totalImagesToLoad) {
        imagesFinishedLoading = true;
        console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
        if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
      }
    },
    () => {
      failedImages.push('cat.jpg');
      imagesLoadedCount++;
      if (isSetup) computeSizes();
      if (imagesLoadedCount === totalImagesToLoad) {
        imagesFinishedLoading = true;
        console.log(`圖片載入完成：成功 ${moonFrames.length + marsFrames.length + venusFrames.length + queenFrames.length + rabbitFrames.length + (bgImage ? 1 : 0) + (catImg ? 1 : 0)} 張，失敗 ${failedImages.length} 張`);
        if (failedImages.length > 0) console.warn('載入失敗檔案：', failedImages);
      }
    }
  );
}

function computeSizes() {
  // 計算各角色的候選寬度（保留原有放大與最大限制），再以最小候選寬度為統一寬度
  let candidates = [];

  if (moonFrames.length > 0) {
    const baseMoonW = moonFrames[0].width;
    const cand = min(baseMoonW * moonScale, width * 0.6);
    candidates.push({ role: 'moon', baseW: baseMoonW, baseH: moonFrames[0].height, candW: cand });
  }

  if (marsFrames.length > 0) {
    const baseMarsW = marsFrames[0].width;
    const cand = min(baseMarsW * marsScale, width * 0.36);
    candidates.push({ role: 'mars', baseW: baseMarsW, baseH: marsFrames[0].height, candW: cand });
  }

  if (venusFrames.length > 0) {
    const baseVenusW = venusFrames[0].width;
    const cand = min(baseVenusW * venusScale, width * 0.28);
    candidates.push({ role: 'venus', baseW: baseVenusW, baseH: venusFrames[0].height, candW: cand });
  }

  if (queenFrames.length > 0) {
    const baseQueenW = queenFrames[0].width;
    const cand = min(baseQueenW * queenScale, width * 0.28);
    candidates.push({ role: 'queen', baseW: baseQueenW, baseH: queenFrames[0].height, candW: cand });
  }

  if (rabbitFrames.length > 0) {
    const baseRabbitW = rabbitFrames[0].width;
    const cand = min(baseRabbitW * rabbitScale, width * 0.25);
    candidates.push({ role: 'rabbit', baseW: baseRabbitW, baseH: rabbitFrames[0].height, candW: cand });
  }

  if (candidates.length === 0) {
    // 沒有任何圖片可計算，給一個合理的預設值（避免 undefined）
    const defaultW = width * 0.15;
    unifiedW = defaultW;
    moonW = marsW = venusW = queenW = defaultW;
    moonH = marsH = venusH = queenH = defaultW; // 臨時方形預設
    return;
  }

  // 以最小候選寬度作為統一寬度（確保所有角色不會超出畫面）
  unifiedW = candidates.map(c => c.candW).reduce((a, b) => min(a, b));

  // 依角色是否存在，套用統一寬度並保持長寬比
  candidates.forEach(c => {
    if (c.role === 'moon') {
      moonW = unifiedW;
      moonH = c.baseH * (moonW / c.baseW);
    } else if (c.role === 'mars') {
      marsW = unifiedW;
      marsH = c.baseH * (marsW / c.baseW);
    } else if (c.role === 'venus') {
      venusW = unifiedW;
      venusH = c.baseH * (venusW / c.baseW);
    } else if (c.role === 'queen') {
      queenW = unifiedW;
      queenH = c.baseH * (queenW / c.baseW);
    } else if (c.role === 'rabbit') {
      rabbitW = unifiedW;
      rabbitH = c.baseH * (rabbitW / c.baseW);
    }
  });

  // 對月亮額外放大（若月亮圖片存在）：以 unifiedW 為基準放大 moonBoost，再以畫面 85% 作為上限
  if (moonFrames.length > 0) {
    const baseMoonW = moonFrames[0].width;
    const baseMoonH = moonFrames[0].height;
    // 將月亮再放大 1.5 倍
    moonW = min(unifiedW * moonBoost * 1.5, width * 0.85);
    moonH = baseMoonH * (moonW / baseMoonW);
  }

  // 對火星額外放大（若火星圖片存在），並限制最大寬度避免超出畫面
  if (marsFrames.length > 0) {
    const baseMarsW = marsFrames[0].width;
    const baseMarsH = marsFrames[0].height;
    marsW = min(marsW * marsBoost, width * 0.5); // 上限為畫面寬度的 50%
    marsH = baseMarsH * (marsW / baseMarsW);
  }

  // 對 queen 額外放大（若 queen 圖片存在）：以 unifiedW 為基準放大 queenBoost（1.5），並限制最大寬度避免過度佔空間
  if (queenFrames.length > 0) {
    const baseQueenW = queenFrames[0].width;
    const baseQueenH = queenFrames[0].height;
    queenW = min(unifiedW * queenBoost, width * 0.5); // 上限為畫面寬度的 50%
    queenH = baseQueenH * (queenW / baseQueenW);
  }

  // 對 rabbit 額外放大（若 rabbit 圖片存在）
  if (rabbitFrames.length > 0) {
    const baseRabbitW = rabbitFrames[0].width;
    const baseRabbitH = rabbitFrames[0].height;
    rabbitW = min(unifiedW * rabbitBoost, width * 0.4);
    rabbitH = baseRabbitH * (rabbitW / baseRabbitW);
  }

  // 若某角色尚未載入，仍以 unifiedW 給予預設寬度與合理高度（避免 draw 時出現 undefined）
  if (typeof moonW === 'undefined' || moonW === null) {
    moonW = unifiedW;
    moonH = unifiedW; // 方形預設（可換成其他比例）
  }
  if (typeof marsW === 'undefined' || marsW === null) {
    marsW = unifiedW;
    marsH = unifiedW;
  }
  if (typeof venusW === 'undefined' || venusW === null) {
    venusW = unifiedW;
    venusH = unifiedW;
  }
  if (typeof queenW === 'undefined' || queenW === null) {
    queenW = unifiedW;
    queenH = unifiedW;
  }
  if (typeof rabbitW === 'undefined' || rabbitW === null) {
    rabbitW = unifiedW;
    rabbitH = unifiedW;
  }
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  frameRate(60);
  imageMode(CENTER);
  isSetup = true;
  gravity = createVector(0, 0.2); // 初始化重力

  // 初始計算尺寸
  computeSizes();
  // 如果 preload 已經載完部份圖，computeSizes 會在各回呼中再次被呼叫，保證尺寸更新
  // 月亮初始位置為畫面中心
  moonPosX = width / 2;
  moonPosY = height / 2;

  // 初始化 NPC 位置（以目前計算的寬高為基準）
  const margin = 20;
  npcStates.mars.x = width * 0.30;
  npcStates.mars.y = height / 2;
  // QUEEN 初始改為左下角
  npcStates.queen.x = (queenW / 2) + margin;
  npcStates.queen.y = height - (queenH / 2) - margin;
  npcStates.rabbit.x = (rabbitW / 2) + margin;
  npcStates.rabbit.y = height - (rabbitH / 2) - margin;
  npcStates.venus.x = width - (venusW / 2) - margin;
  npcStates.venus.y = height - (venusH / 2) - margin;
}

function draw() {
  // 背景（cover）：若已載入背景圖則等比放大置中填滿畫面，否則使用預設純色
  if (bgImage) {
    // 計算 cover 的 scale（以最大倍率放大以填滿畫面）
    const s = max(width / bgImage.width, height / bgImage.height);
    const bw = bgImage.width * s;
    const bh = bgImage.height * s;
    imageMode(CENTER);
    image(bgImage, width / 2, height / 2, bw, bh);
  } else {
    background(30);
  }
  // 簡單渲染檢查：左上小綠點代表畫布有成功渲染（不含文字）
  noStroke();
  fill(0, 200, 50);
  ellipse(15, 15, 10, 10);
  stroke(0);

  // 左上角說明（改為畫面中上方粉色可愛風格）
  push();
  rectMode(CENTER);
  const infoW = 340;
  const infoH = 76;
  const infoX = width / 2;
  const infoY = 28 + infoH / 2; // 中上方
  stroke(0);
  strokeWeight(2);
  fill(255, 182, 193); // 粉色背景 (light pink)
  rect(infoX, infoY, infoW, infoH, 8);
  // 可愛字體與文字
  noStroke();
  fill(40);
  textAlign(CENTER, TOP);
  textSize(14);
  // 嘗試使用可愛字體（系統若無會回退）
  textFont('Comic Sans MS');
  textStyle(BOLD);
  const infoText = "說明：\n上下鍵：垂直移動\n左右鍵：水平平移\n按下 5：重整遊戲";
  text(infoText, infoX, infoY - infoH / 2 + 8);
  // 重置字體樣式以免影響其他文字
  textStyle(NORMAL);
  pop();

  // 如果 moon 尚未載入：顯示 placeholder（載入中不重複警告；載入完成後若仍缺 moon 則警告一次）
  if (moonFrames.length === 0) {
    if (!imagesFinishedLoading) {
      noStroke();
      fill(120, 120, 120, 140);
      ellipse(width / 2, height / 2, unifiedW || 80, unifiedW || 80);
      stroke(0);
      return;
    }
    if (!warnedMissingMoon) {
      console.warn('找不到 moon 圖片 (請確認 moon/5.png ~ 10.png 是否存在)');
      warnedMissingMoon = true;
    }
    noStroke();
    fill(120, 120, 120, 140);
    ellipse(width / 2, height / 2, unifiedW || 80, unifiedW || 80);
    stroke(0);
    return;
  }

  if (quizCooldown > 0) quizCooldown--;

  // 目標位置：上下左右鍵控制移動（平滑追蹤）
  const margin = 20; // 公用間距
  
  if (gameState === 'PLAYING') {
    let dx = 0;
    let dy = 0;
    if (keyIsDown(LEFT_ARROW)) dx -= moonSpeed;
    if (keyIsDown(RIGHT_ARROW)) dx += moonSpeed;
    if (keyIsDown(UP_ARROW)) dy -= moonSpeed;
    if (keyIsDown(DOWN_ARROW)) dy += moonSpeed;
    const ease = 0.18; // 緩動係數（0~1）
    const targetX = constrain(moonPosX + dx, moonW / 2 + margin, width - moonW / 2 - margin);
    const targetY = constrain(moonPosY + dy, moonH / 2 + margin, height - moonH / 2 - margin);
    moonPosX = lerp(moonPosX, targetX, ease);
    moonPosY = lerp(moonPosY, targetY, ease);
  }

  // 先繪製月亮（底層，位置跟著滑鼠）
  const moonIdx = floor((frameCount / moonFrameDelay) % moonFrames.length);
  image(moonFrames[moonIdx], moonPosX, moonPosY, moonW, moonH);

  // 再繪製火星（固定位置，不跟著月亮）
  const centerY = height / 2;
  let marsX = width * 0.30; // 固定在畫面 30% 寬度
  if (marsFrames.length > 0) {
    // 若未被月亮觸碰（active 為 false）：顯示第 0 幀（靜止）
    const marsIdx = npcStates.mars && npcStates.mars.active ? floor((frameCount / marsFrameDelay) % marsFrames.length) : 0;
    marsX = constrain(marsX, marsW / 2 + margin, width - marsW / 2 - margin);
    image(marsFrames[marsIdx], marsX, centerY, marsW, marsH);
  } else {
    // 若 mars 缺圖，畫一個固定位置的 placeholder（使用 unifiedW 大小）
    noStroke();
    fill(100, 100, 255, 120);
    ellipse(marsX, centerY, unifiedW || 60, unifiedW || 60);
    stroke(0);
  }
  
  // 檢查火星碰撞
  if (gameState === 'PLAYING' && quizCooldown <= 0) {
    if (dist(moonPosX, moonPosY, marsX, centerY) < (moonW / 2 + marsW / 2)) {
      triggerQuiz('mars');
    }
  }

  // 新增：繪製 queen（移到視窗左下方，循環顯示 13 張圖片）
  const queenX = (queenW / 2) + margin;
  const queenY = height - (queenH / 2) - margin;
  if (queenFrames.length > 0) {
    // 未被觸碰前保持靜止（第 0 幀），被觸碰後開始動畫
    const queenIdx = npcStates.queen && npcStates.queen.active ? floor((frameCount / queenFrameDelay) % queenFrames.length) : 0;
    image(queenFrames[queenIdx], queenX, queenY, queenW, queenH);
  } else {
    noStroke();
    fill(200, 100, 200, 120);
    ellipse(queenX, queenY, unifiedW || 50, unifiedW || 50);
    stroke(0);
  }
  
  // 檢查 Queen 碰撞
  if (gameState === 'PLAYING' && quizCooldown <= 0) {
    if (dist(moonPosX, moonPosY, queenX, queenY) < (moonW / 2 + queenW / 2)) {
      triggerQuiz('queen');
    }
  }

  // 原：繪製兔子（左下角）已移除
  // （rabbitFrames 的載入與變數仍保留，若需恢復請還原原始繪製邏輯）

  // 最後繪製 venus（移到視窗右下角）
  const venusX = width - (venusW / 2) - margin;
  const venusY = height - (venusH / 2) - margin;
  if (venusFrames.length > 0) {
    // 未被觸碰前保持靜止（第 0 幀），被觸碰後開始動畫
    const venusIdx = npcStates.venus && npcStates.venus.active ? floor((frameCount / venusFrameDelay) % venusFrames.length) : 0;
    image(venusFrames[venusIdx], venusX, venusY, venusW, venusH);
  } else {
    // 若 venus 缺圖，畫一個固定位置的 placeholder（使用 unifiedW 大小）
    noStroke();
    fill(255, 200, 100, 120);
    ellipse(venusX, venusY, unifiedW || 50, unifiedW || 50);
    stroke(0);
  }
  
  // 檢查 Venus 碰撞
  if (gameState === 'PLAYING' && quizCooldown <= 0) {
    if (dist(moonPosX, moonPosY, venusX, venusY) < (moonW / 2 + venusW / 2)) {
      triggerQuiz('venus');
    }
  }

  // 右上角能量條
  push();
  rectMode(CORNER);
  stroke(0);
  strokeWeight(2);
  fill(0, 0, 0, 150);
  const barW = 180;
  const barH = 18;
  const bx = width - 20 - barW;
  const by = 20;
  // 底框
  fill(50);
  rect(bx, by, barW, barH, 6);
  // 能量條
  const p = constrain(energy / energyMax, 0, 1);
  noStroke();
  fill(80, 200, 120);
  rect(bx + 2, by + 2, (barW - 4) * p, barH - 4, 5);
  // 文字
  fill(255);
  textSize(14);
  textAlign(RIGHT, CENTER);
  text(`能量 ${Math.round(energy)}/${energyMax}`, width - 24, by + barH / 2);
  pop();

  // 煙火特效（分數 >= 100 時觸發）
  if (energy >= energyMax) {
    if (random(1) < 0.05) {
      fireworks.push(new Firework());
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      fireworks[i].update();
      fireworks[i].show();
      if (fireworks[i].done()) {
        fireworks.splice(i, 1);
      }
    }
  }

  // 繪製問答介面
  if (gameState === 'QUIZ') drawQuizUI();
  if (gameState === 'FEEDBACK') drawFeedbackUI(); // 新增：繪製回饋介面
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  // 畫面大小改變時重新計算尺寸
  computeSizes();
  // 畫面變動時重新置中月亮位置
  moonPosX = width / 2;
  moonPosY = height / 2;
}

function triggerQuiz(npc) {
  const availableQuestions = questionBank.filter(q => !q.answered);
  if (availableQuestions.length === 0) return;
  // 將被碰觸的 NPC 設為 active（開始動畫/提問狀態）
  if (npcStates[npc]) npcStates[npc].active = true;
  gameState = 'QUIZ';
  currentNpc = npc;
  currentQuestion = random(availableQuestions);
  showHint = false; // 重置提示狀態
}

function drawQuizUI() {
  push();
  rectMode(CORNER);
  // 對話框背景（底部）
  fill(0, 0, 0, 200);
  stroke(255);
  strokeWeight(2);
  const boxH = 250;
  const boxY = height - boxH - 20;
  rect(20, boxY, width - 40, boxH, 20);
  
  fill(255);
  noStroke();
  textAlign(LEFT, TOP);
  textSize(24);
  text(`[${currentNpc}] 提問 (第 ${npcInteractions[currentNpc] + 1} 題)：`, 40, boxY + 20);
  
  textSize(28);
  text(currentQuestion.q, 40, boxY + 60);
  
  textSize(20);
  const startY = boxY + 110;
  for (let i = 0; i < currentQuestion.options.length; i++) {
    text(`${i + 1}. ${currentQuestion.options[i]}`, 60, startY + i * 30);
  }
  
  textAlign(RIGHT, BOTTOM);
  textSize(16);
  fill(200);
  if (showHint && currentQuestion.hint) {
     // 顯示 cat.jpg (若有載入)，否則顯示兔子
     if (catImg) {
       const h = 150;
       const w = catImg.width * (h / catImg.height);
       image(catImg, width - 100, height - 140, w, h);
     } else if (rabbitFrames.length > 0) {
       const rabbitIdx = floor((frameCount / rabbitFrameDelay) % rabbitFrames.length);
       image(rabbitFrames[rabbitIdx], width - 100, height - 140, rabbitW, rabbitH);
     }
     fill(255, 255, 100);
     text(`提示: ${currentQuestion.hint}`, width - 40, height - 60);
     fill(200);
  } else {
     text("按 0 顯示提示", width - 40, height - 60);
  }
  text("請按鍵盤數字鍵 1 ~ 4 選擇答案", width - 40, height - 30);
  pop();
}

function drawFeedbackUI() {
  push();
  rectMode(CENTER);
  fill(0, 0, 0, 200);
  stroke(255);
  strokeWeight(2);
  rect(width / 2, height / 2, 400, 150, 20);
  
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(32);
  text(feedbackMsg, width / 2, height / 2);
  
  feedbackTimer--;
  if (feedbackTimer <= 0) {
    gameState = 'PLAYING';
    quizCooldown = 60;
  }
  pop();
}

function keyPressed() {
  if (key === '5') {
    energy = energyMax;
    gameState = 'PLAYING';
    moonPosX = width / 2;
    moonPosY = height / 2;
    npcInteractions.mars = 0;
    npcInteractions.venus = 0;
    npcInteractions.queen = 0;
    questionBank.forEach(q => q.answered = false);
    fireworks = [];
    quizCooldown = 0;
    return;
  }
  if (key === '0' && gameState === 'QUIZ') {
    showHint = true;
    return;
  }
  if (gameState === 'QUIZ') {
    const choice = parseInt(key) - 1;
    if (choice >= 0 && choice < 4) {
      if (choice === currentQuestion.ans) {
        feedbackMsg = "恭喜答對！";
        currentQuestion.answered = true;
        // 答對：增加能量（若達到能量上限，draw() 會觸發煙火）
        energy = min(energyMax, energy + energyIncreaseOnCorrect);
      } else {
        feedbackMsg = "答錯了！";
        energy = max(0, energy - energyDecreaseOnWrong);
      }
      npcInteractions[currentNpc]++;
      gameState = 'FEEDBACK';
      feedbackTimer = 90; // 顯示 1.5 秒
    }
  }
}

// 煙火類別
function Firework() {
  this.hu = random(300, 350); // 粉紅色系
  this.firework = new Particle(width / 2, height, this.hu, true);
  this.exploded = false;
  this.particles = [];

  this.done = function() {
    if (this.exploded && this.particles.length === 0) {
      return true;
    } else {
      return false;
    }
  }

  this.update = function() {
    if (!this.exploded) {
      this.firework.applyForce(gravity);
      this.firework.update();
      if (this.firework.vel.y >= 0) {
        this.exploded = true;
        this.explode();
      }
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      this.particles[i].applyForce(gravity);
      this.particles[i].update();
      if (this.particles[i].done()) {
        this.particles.splice(i, 1);
      }
    }
  }

  this.explode = function() {
    for (let i = 0; i < 150; i++) {
      const p = new Particle(this.firework.pos.x, this.firework.pos.y, this.hu, false);
      
      // 愛心形狀擴散
      const a = map(i, 0, 150, 0, TWO_PI);
      const x = 16 * pow(sin(a), 3);
      const y = -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a));
      p.vel = createVector(x, y).mult(random(0.1, 0.4));
      
      this.particles.push(p);
    }
  }

  this.show = function() {
    if (!this.exploded) {
      this.firework.show();
    }
    for (let i = 0; i < this.particles.length; i++) {
      this.particles[i].show();
    }
  }
}

function Particle(x, y, hu, firework) {
  this.pos = createVector(x, y);
  this.firework = firework;
  this.lifespan = 255;
  this.hu = hu;
  this.acc = createVector(0, 0);

  if (this.firework) {
    this.vel = createVector(0, random(-12, -8));
  } else {
    this.vel = p5.Vector.random2D();
    this.vel.mult(random(2, 10));
  }

  this.applyForce = function(force) {
    this.acc.add(force);
  }

  this.update = function() {
    if (!this.firework) {
      this.vel.mult(0.9);
      this.lifespan -= 3;
    }
    this.vel.add(this.acc);
    this.pos.add(this.vel);
    this.acc.mult(0);
  }

  this.done = function() {
    return this.lifespan < 0;
  }

  this.show = function() {
    push();
    colorMode(HSB);
    if (!this.firework) {
      strokeWeight(6);
      stroke(this.hu, 255, 255, this.lifespan);
    } else {
      strokeWeight(8);
      stroke(this.hu, 255, 255);
    }
    point(this.pos.x, this.pos.y);
    pop();
  }
}
