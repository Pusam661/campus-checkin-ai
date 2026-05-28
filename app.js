const spots = [
  {
    id: "luobi-square",
    name: "落笔广场",
    icon: "🏛️",
    season: "全年",
    type: "地标建筑",
    bestTime: "上午 9 点前或傍晚 5 点后",
    reason: "地图中心位置的大广场，视野开阔，建筑正面和道路纵深都很适合拍校园地标照。",
    location: "学校主轴线中心，靠近行政楼与主干道",
    tips: ["站在广场入口拍对称构图", "傍晚光线更柔和", "适合拍合照和入学纪念照"],
    tags: ["三亚学院", "落笔广场", "打卡", "拍照", "推荐", "最美", "地标", "广场"]
  },
  {
    id: "shushan-library",
    name: "书山馆",
    icon: "📚",
    season: "全年",
    type: "学习建筑",
    bestTime: "上午或夜间亮灯后",
    reason: "地图上书山馆位于主干道旁，建筑体量醒目，适合拍学习氛围和校园建筑感照片。",
    location: "落笔广场附近，主干道旁",
    tips: ["从道路对面取景更完整", "可把树木作为前景", "夜间亮灯后更有氛围"],
    tags: ["三亚学院", "书山馆", "图书馆", "学习", "建筑", "打卡", "拍照", "推荐"]
  },
  {
    id: "bailu-creek",
    name: "白鹭溪",
    icon: "🦢",
    season: "全年",
    type: "自然风光",
    bestTime: "日落前 30 分钟",
    reason: "地图中白鹭溪贯穿校园绿地，水岸、白鹭和树荫很出片，适合拍自然风景和散步照。",
    location: "校园中部偏南，沿溪水景观带",
    tips: ["沿水岸斜线构图", "晴天拍水面反光", "傍晚拍剪影和暖色天空"],
    tags: ["三亚学院", "白鹭溪", "白鹭", "风景", "自然", "日落", "打卡", "拍照", "推荐"]
  },
  {
    id: "east-stadium",
    name: "东区田径场",
    icon: "🏟️",
    season: "全年",
    type: "活力校园",
    bestTime: "下午 4-6 点",
    reason: "地图右侧的东区田径场颜色鲜明，跑道、看台和开阔天空适合拍青春运动感照片。",
    location: "校园东区，靠近东区教学与生活区",
    tips: ["顺着跑道弧线拍更有动感", "连拍跑步或跳跃动作", "夕阳逆光下人物轮廓更清楚"],
    tags: ["三亚学院", "东区田径场", "操场", "运动", "青春", "打卡", "拍照", "推荐"]
  },
  {
    id: "campus-library",
    name: "图书馆",
    icon: "🏫",
    season: "全年",
    type: "人文建筑",
    bestTime: "晴天上午或雨后",
    reason: "地图北侧标注的图书馆周边建筑密集，适合拍安静、文艺、学习感的校园照片。",
    location: "校园北区，靠近北区教学楼群",
    tips: ["正面拍建筑线条", "雨后利用地面倒影", "搭配书本或电脑更有学习氛围"],
    tags: ["三亚学院", "图书馆", "北区", "建筑", "学习", "打卡", "拍照", "推荐"]
  },
  {
    id: "confucius-square",
    name: "孔子广场",
    icon: "🌿",
    season: "全年",
    type: "文化景观",
    bestTime: "上午 8-10 点",
    reason: "地图左下区域有孔子广场景观，周围绿植丰富，适合拍传统文化感和校园纪念照。",
    location: "校园西南侧绿地区域",
    tips: ["用绿植做前景", "保持画面留白突出雕像", "适合穿素色衣服拍人像"],
    tags: ["三亚学院", "孔子广场", "文化", "绿地", "风景", "打卡", "拍照", "推荐"]
  }
];

const filters = [
  { label: "全部", value: "all" },
  { label: "地标", value: "地标" },
  { label: "建筑", value: "建筑" },
  { label: "自然", value: "自然风光" },
  { label: "运动", value: "运动" },
  { label: "文化", value: "文化" },
  { label: "日落", value: "日落" }
];

const moods = ["开心", "治愈", "惊喜", "想再来"];
const suggestions = ["傍晚适合去哪拍照？", "想拍人像，推荐哪个点？", "第一次来校园怎么安排路线？", "雨后有什么出片建议？", "怎么记录我的打卡？"];
const storageKey = "campusBeautyCheckinsWeb";
const configStorageKey = "campusBeautyConfig";
let activeFilter = "all";
let selectedMood = "开心";
let selectedPhoto = "";
let mapScale = 1;
let mapOffsetX = 0;
let mapOffsetY = 0;
let mapDragging = false;
let mapDragStartX = 0;
let mapDragStartY = 0;
let mapStartX = 0;
let mapStartY = 0;

const MODEL_NAMES = {
  doubao: "豆包",
  deepseek: "DeepSeek",
  local: "本地规则"
};

let currentConfig = {
  model: "local"
};

const $ = (selector) => document.querySelector(selector);

function updateMapTransform() {
  const image = $("#mapZoomImage");
  image.style.transform = `translate(${mapOffsetX}px, ${mapOffsetY}px) scale(${mapScale})`;
}

function resetMapZoom() {
  mapScale = 1;
  mapOffsetX = 0;
  mapOffsetY = 0;
  updateMapTransform();
}

function setMapScale(nextScale, originX = 0, originY = 0) {
  const previousScale = mapScale;
  const boundedScale = Math.min(4, Math.max(0.65, nextScale));
  if (boundedScale === previousScale) return;
  const ratio = boundedScale / previousScale;
  mapOffsetX = originX - (originX - mapOffsetX) * ratio;
  mapOffsetY = originY - (originY - mapOffsetY) * ratio;
  mapScale = boundedScale;
  updateMapTransform();
}

function openMapModal() {
  $("#mapModal").classList.add("open");
  $("#mapModal").setAttribute("aria-hidden", "false");
  resetMapZoom();
}

function closeMapModal() {
  $("#mapModal").classList.remove("open");
  $("#mapModal").setAttribute("aria-hidden", "true");
}

spots.push(
  {
    id: "yacht-wharf",
    name: "游艇码头",
    icon: "⛵",
    season: "晴天",
    type: "湖景地标",
    bestTime: "上午 9-11 点或傍晚",
    reason: "地图下方的水岸和码头区域很有度假感，船只、栈桥和开阔水面适合拍横构图照片。",
    location: "校园南侧水岸，靠近码头与环湖步道",
    tips: ["用栈桥线条做引导线", "晴天适合拍蓝天和水面反光", "傍晚可以拍剪影和暖色天空"],
    tags: ["三亚学院", "游艇码头", "码头", "湖景", "水岸", "自然", "日落", "打卡", "拍照", "推荐"]
  },
  {
    id: "north-teaching-buildings",
    name: "北区教学楼群",
    icon: "🏫",
    season: "全年",
    type: "学习建筑",
    bestTime: "晴天上午或雨后",
    reason: "地图北侧建筑密集，适合拍教学楼、道路纵深和校园学习氛围的照片。",
    location: "校园北区，图书馆与主干道周边",
    tips: ["站在道路交汇处拍建筑纵深", "雨后地面反光更干净", "适合搭配书本、电脑等学习元素"],
    tags: ["三亚学院", "北区", "教学楼", "图书馆", "学习", "建筑", "打卡", "拍照", "推荐"]
  },
  {
    id: "main-avenue",
    name: "校园主干道",
    icon: "🛣️",
    season: "全年",
    type: "地标建筑",
    bestTime: "上午 8-10 点或傍晚",
    reason: "地图中部道路贯穿多个地标，路牌、树影和道路透视很适合拍校园行走感照片。",
    location: "落笔广场、书山馆与图书馆之间的主轴道路",
    tips: ["顺着道路透视线拍远景", "让人物从画面边缘走入更自然", "避开正午强光更出片"],
    tags: ["三亚学院", "主干道", "道路", "地标", "建筑", "人像", "打卡", "拍照", "推荐"]
  },
  {
    id: "waterfront-walk",
    name: "环湖步道",
    icon: "🌿",
    season: "全年",
    type: "自然风光",
    bestTime: "傍晚或阴天",
    reason: "地图下方和白鹭溪相连的水岸步道适合拍散步、树影、水面和轻松生活感。",
    location: "校园南侧水岸与白鹭溪周边步道",
    tips: ["沿水岸找斜线构图", "人物可以背对镜头慢走", "阴天适合拍柔和人像"],
    tags: ["三亚学院", "环湖步道", "水岸", "散步", "自然", "白鹭溪", "日落", "打卡", "拍照", "推荐"]
  },
  {
    id: "green-valley",
    name: "中央绿谷",
    icon: "🌳",
    season: "全年",
    type: "自然风光",
    bestTime: "上午或下午 4 点后",
    reason: "地图中央大片绿地和树荫很有层次，适合拍草木、阳光、校园小路和治愈感照片。",
    location: "校园中部绿地，靠近白鹭溪与主干道",
    tips: ["用树荫遮掉强光", "低机位拍草地和人物更有氛围", "适合拍轻松的日常照片"],
    tags: ["三亚学院", "中央绿谷", "绿地", "树荫", "自然", "治愈", "打卡", "拍照", "推荐"]
  },
  {
    id: "student-living-area",
    name: "学生生活区",
    icon: "🏘️",
    season: "全年",
    type: "生活建筑",
    bestTime: "下午或夜间亮灯后",
    reason: "地图上宿舍与生活建筑分布明显，适合拍真实的校园生活、路牌和归寝路上的日常感。",
    location: "校园东南侧与北侧的学生生活建筑周边",
    tips: ["傍晚拍生活区灯光更温暖", "可以拍路牌和建筑局部", "适合记录日常而不是正式摆拍"],
    tags: ["三亚学院", "学生生活区", "宿舍", "生活", "建筑", "夜景", "打卡", "拍照", "推荐"]
  },
  {
    id: "campus-gate",
    name: "校园入口",
    icon: "🚏",
    season: "全年",
    type: "地标建筑",
    bestTime: "上午 9 点前或傍晚",
    reason: "地图下方入口和校名标识辨识度高，适合作为来校第一张或离校纪念照。",
    location: "校园南侧入口与校名标识附近",
    tips: ["把校名标识放进画面", "适合拍入学纪念照", "广角拍入口会更完整"],
    tags: ["三亚学院", "校园入口", "校门", "地标", "纪念", "打卡", "拍照", "推荐"]
  },
  {
    id: "hill-viewpoint",
    name: "山景观景点",
    icon: "⛰️",
    season: "晴天",
    type: "自然风光",
    bestTime: "清晨或傍晚",
    reason: "地图上方和左侧有明显山体与高差景观，适合拍远景、校园全貌和层次感照片。",
    location: "校园西北侧山体与绿地附近",
    tips: ["晴天能拍到更清楚的远景", "用树木做前景更有层次", "傍晚适合拍暖色校园全景"],
    tags: ["三亚学院", "山景", "观景", "远景", "自然", "日落", "打卡", "拍照", "推荐"]
  },
  {
    id: "signpost-corner",
    name: "路牌打卡角",
    icon: "🪧",
    season: "全年",
    type: "文化景观",
    bestTime: "上午或下午",
    reason: "地图里散布很多木质路牌，适合拍带有校园导览感和趣味感的近景照片。",
    location: "主干道、白鹭溪和建筑节点附近的路牌区域",
    tips: ["路牌可以当前景", "用浅景深突出地点名称", "适合做组图封面或旅行感照片"],
    tags: ["三亚学院", "路牌", "导览", "文化", "趣味", "校园地图", "打卡", "拍照", "推荐"]
  }
);

filters.push(
  { label: "湖景", value: "湖景" },
  { label: "生活", value: "生活" },
  { label: "人像", value: "人像" }
);

suggestions.push(
  "想拍湖景和码头，推荐哪几个点？",
  "按地图安排一条完整打卡路线",
  "生活区和校园入口适合怎么拍？"
);

const normalizedSpotIndex = spots.map((spot) => ({
  spot,
  text: [spot.name, spot.type, spot.season, spot.bestTime, spot.reason, spot.location, ...spot.tips, ...spot.tags].join(" ").toLowerCase()
}));

const intentMap = [
  { key: "time", keywords: ["几点", "时间", "上午", "下午", "傍晚", "日落", "晚上", "夜景", "光线"] },
  { key: "portrait", keywords: ["人像", "自拍", "合照", "穿搭", "姿势", "拍人", "照片"] },
  { key: "quiet", keywords: ["安静", "学习", "文艺", "雨后", "图书馆", "书"] },
  { key: "nature", keywords: ["自然", "风景", "散步", "白鹭", "水", "溪", "树", "绿"] },
  { key: "sport", keywords: ["运动", "青春", "跑步", "操场", "田径", "活力"] },
  { key: "checkin", keywords: ["打卡", "记录", "保存", "怎么用", "流程"] },
  { key: "route", keywords: ["路线", "先去", "顺路", "安排", "半天", "一下午", "第一次", "逛"] },
  { key: "weather", keywords: ["下雨", "雨天", "雨后", "阴天", "晴天", "天气", "太晒"] }
];

function init() {
  loadConfig();
  renderFilters();
  renderSpots();
  renderSpotOptions();
  renderMoods();
  renderSuggestions();
  bindEvents();
  bindConfigEvents();
  
  const modelName = MODEL_NAMES[currentConfig.model] || "本地规则";
  appendMessage("assistant", `你好，我是三亚学院美景问答助手！当前使用${modelName}模式。你可以直接问我“现在适合去哪拍”“想拍青春感怎么选”“白鹭溪怎么拍更出片”。`);
  
  renderRecords();
}

function loadConfig() {
  try {
    const saved = localStorage.getItem(configStorageKey);
    if (saved) {
      currentConfig = JSON.parse(saved);
      updateConfigUI();
    }
  } catch (e) {
    console.log("加载配置失败", e);
  }
}

function saveConfig() {
  currentConfig.model = $("#modelSelect").value;
  localStorage.setItem(configStorageKey, JSON.stringify(currentConfig));
  showToast("配置已保存");
}

function updateConfigUI() {
  $("#modelSelect").value = currentConfig.model;
}

function bindConfigEvents() {
  $("#modelSelect").addEventListener("change", () => {
    saveConfig();
  });
}

async function callBackendApi(question) {
  if (currentConfig.model === "local") {
    return null;
  }

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        question,
        model: currentConfig.model
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "未知错误" }));
      throw new Error(errorData.error || `请求失败: ${response.status}`);
    }

    const data = await response.json();
    return data.answer || null;
  } catch (error) {
    console.error("后端API调用错误:", error);
    return null;
  }
}

function extractSpotsFromAnswer(answer) {
  const foundSpots = [];
  for (const spot of spots) {
    if (answer.includes(spot.name)) {
      foundSpots.push(spot);
      if (foundSpots.length >= 4) break;
    }
  }
  return foundSpots;
}

function bindEvents() {
  $("#keywordInput").addEventListener("input", renderSpots);
  $("#clearKeywordBtn").addEventListener("click", () => {
    $("#keywordInput").value = "";
    renderSpots();
  });
  $("#randomBtn").addEventListener("click", pickRandom);
  $("#previewMapBtn").addEventListener("click", openMapModal);
  $("#closeMapBtn").addEventListener("click", closeMapModal);
  $("#mapModal").addEventListener("click", (event) => {
    if (event.target.id === "mapModal") closeMapModal();
  });
  $("#mapViewer").addEventListener("wheel", handleMapWheel, { passive: false });
  $("#mapViewer").addEventListener("pointerdown", handleMapPointerDown);
  $("#mapViewer").addEventListener("pointermove", handleMapPointerMove);
  $("#mapViewer").addEventListener("pointerup", handleMapPointerUp);
  $("#mapViewer").addEventListener("pointercancel", handleMapPointerUp);
  $("#mapViewer").addEventListener("dblclick", resetMapZoom);
  $("#zoomOutBtn").addEventListener("click", () => setMapScale(mapScale - 0.25));
  $("#zoomResetBtn").addEventListener("click", resetMapZoom);
  $("#zoomInBtn").addEventListener("click", () => setMapScale(mapScale + 0.25));
  $("#closePhotoBtn").addEventListener("click", closeRecordPhoto);
  $("#photoModal").addEventListener("click", (event) => {
    if (event.target.id === "photoModal") closeRecordPhoto();
  });
  document.querySelectorAll("[data-nav]").forEach((button) => {
    button.addEventListener("click", () => switchView(button.dataset.nav));
  });
  $("#photoInput").addEventListener("change", handlePhoto);
  $("#checkinForm").addEventListener("submit", saveCheckin);
  $("#chatForm").addEventListener("submit", sendQuestion);
}

function handleMapWheel(event) {
  event.preventDefault();
  const rect = $("#mapViewer").getBoundingClientRect();
  const originX = event.clientX - rect.left - rect.width / 2;
  const originY = event.clientY - rect.top - rect.height / 2;
  const direction = event.deltaY > 0 ? -1 : 1;
  setMapScale(mapScale + direction * 0.18, originX, originY);
}

function handleMapPointerDown(event) {
  mapDragging = true;
  mapDragStartX = event.clientX;
  mapDragStartY = event.clientY;
  mapStartX = mapOffsetX;
  mapStartY = mapOffsetY;
  $("#mapViewer").classList.add("dragging");
  $("#mapViewer").setPointerCapture(event.pointerId);
}

function handleMapPointerMove(event) {
  if (!mapDragging) return;
  mapOffsetX = mapStartX + event.clientX - mapDragStartX;
  mapOffsetY = mapStartY + event.clientY - mapDragStartY;
  updateMapTransform();
}

function handleMapPointerUp(event) {
  if (!mapDragging) return;
  mapDragging = false;
  $("#mapViewer").classList.remove("dragging");
  if ($("#mapViewer").hasPointerCapture(event.pointerId)) {
    $("#mapViewer").releasePointerCapture(event.pointerId);
  }
}

function switchView(name) {
  const viewId = `${name}View`;
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === viewId));
  document.querySelectorAll(".tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.nav === name));
  if (name === "records") renderRecords();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderFilters() {
  $("#filterRow").innerHTML = filters
    .map((item) => `<button class="filter-pill ${activeFilter === item.value ? "active" : ""}" type="button" data-value="${item.value}">${item.label}</button>`)
    .join("");
  $("#filterRow").querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.value;
      renderFilters();
      renderSpots();
    });
  });
}

function getFilteredSpots() {
  const keyword = $("#keywordInput").value.trim().toLowerCase();
  return spots.filter((spot) => {
    const haystack = [spot.name, spot.season, spot.type, spot.bestTime, spot.reason, spot.location, ...spot.tags].join(" ").toLowerCase();
    const keywordMatched = !keyword || haystack.includes(keyword);
    const filterMatched = activeFilter === "all" || haystack.includes(activeFilter.toLowerCase());
    return keywordMatched && filterMatched;
  });
}

function renderSpots() {
  const list = getFilteredSpots();
  $("#spotCount").textContent = `共 ${list.length} 个地点`;
  if (!list.length) {
    $("#spotList").innerHTML = `<div class="empty card">暂时没找到匹配地点，换个关键词试试。</div>`;
    return;
  }
  $("#spotList").innerHTML = list.map(renderSpotCard).join("");
  $("#spotList").querySelectorAll(".spot-card").forEach((card) => {
    card.addEventListener("click", () => openSpot(card.dataset.id));
  });
}

function renderSpotCard(spot) {
  return `
    <button class="card spot-card" type="button" data-id="${spot.id}">
      <span class="spot-icon">${spot.icon}</span>
      <span class="spot-main">
        <span class="spot-head">
          <span class="spot-name">${spot.name}</span>
          <span class="spot-season">${spot.season}</span>
        </span>
        <span class="spot-reason">${spot.reason}</span>
        <span class="tag-row">
          <span class="tag">${spot.type}</span>
          <span class="tag">${spot.bestTime}</span>
        </span>
      </span>
    </button>`;
}

function openSpot(id) {
  const spot = spots.find((item) => item.id === id) || spots[0];
  $("#detailPage").innerHTML = `
    <div class="detail-hero">
      <div class="big-icon">${spot.icon}</div>
      <span class="detail-title">${spot.name}</span>
      <span class="detail-meta">${spot.type} · ${spot.season}</span>
    </div>
    ${infoCard("推荐理由", spot.reason)}
    ${infoCard("拍照时间", spot.bestTime)}
    ${infoCard("地点位置", spot.location)}
    <h2 class="section-title">拍照小建议</h2>
    <div class="card tips">
      ${spot.tips.map((tip) => `<div class="tip-item"><span class="dot"></span><span>${tip}</span></div>`).join("")}
    </div>
    <button class="primary-btn fixed-btn" id="detailCheckinBtn" type="button">记录这个打卡点</button>
  `;
  $("#detailCheckinBtn").addEventListener("click", () => {
    $("#spotSelect").value = spot.id;
    switchView("checkin");
  });
  switchView("detail");
}

function infoCard(label, body) {
  return `<div class="card info-card"><span class="label">${label}</span><span class="body">${body}</span></div>`;
}

function pickRandom() {
  const list = getFilteredSpots().length ? getFilteredSpots() : spots;
  const spot = list[Math.floor(Math.random() * list.length)];
  if (confirm(`${spot.icon} ${spot.name}\n\n${spot.reason}\n\n最佳时间：${spot.bestTime}\n\n要去看详情吗？`)) {
    openSpot(spot.id);
  }
}

function renderSpotOptions() {
  $("#spotSelect").innerHTML = spots.map((spot) => `<option value="${spot.id}">${spot.icon} ${spot.name}</option>`).join("");
}

function renderMoods() {
  $("#moodRow").innerHTML = moods.map((mood) => `<button class="mood ${mood === selectedMood ? "active" : ""}" type="button" data-mood="${mood}">${mood}</button>`).join("");
  $("#moodRow").querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      selectedMood = button.dataset.mood;
      renderMoods();
    });
  });
}

function handlePhoto(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    selectedPhoto = reader.result;
    $("#photoPreview").src = selectedPhoto;
    $(".photo-box").classList.add("has-photo");
  };
  reader.readAsDataURL(file);
}

function saveCheckin(event) {
  event.preventDefault();
  if (!selectedPhoto) {
    showToast("请先添加照片");
    return;
  }
  const spot = spots.find((item) => item.id === $("#spotSelect").value) || spots[0];
  const records = getRecords();
  records.unshift({
    id: `${Date.now()}`,
    createdAt: formatTime(new Date()),
    spotId: spot.id,
    spotName: spot.name,
    spotIcon: spot.icon,
    location: spot.location,
    photo: selectedPhoto,
    note: $("#noteInput").value.trim() || "今天也收集了一处校园美景。",
    mood: selectedMood
  });
  localStorage.setItem(storageKey, JSON.stringify(records));
  selectedPhoto = "";
  selectedMood = "开心";
  $("#photoInput").value = "";
  $("#noteInput").value = "";
  $(".photo-box").classList.remove("has-photo");
  renderMoods();
  showToast("已保存");
  setTimeout(() => switchView("records"), 450);
}

function getRecords() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch (error) {
    return [];
  }
}

function renderRecords() {
  const records = getRecords();
  $("#recordsSubtitle").textContent = `已记录 ${records.length} 次校园美景，继续收集属于你的校园地图。`;
  if (!records.length) {
    $("#recordsContent").innerHTML = `
      <div class="card empty records-empty">
        <span class="empty-title">还没有打卡记录</span>
        <span class="muted">去推荐页找一个校园美景，上传照片后会显示在这里。</span>
        <button class="primary-btn" data-empty-checkin type="button">马上打卡</button>
      </div>`;
    $("[data-empty-checkin]").addEventListener("click", () => switchView("checkin"));
    return;
  }
  $("#recordsContent").innerHTML = `
    <div class="records-head">
      <div>
        <span class="eyebrow">Campus Album</span>
        <h2 class="section-title">最近打卡</h2>
      </div>
      <button class="ghost-btn" data-record-checkin type="button">继续打卡</button>
    </div>
    <div class="records-gallery">
      ${records
        .map(
          (item) => `
          <article class="card record-card">
            <button class="record-photo-btn" type="button" data-view-photo="${item.id}" aria-label="查看${item.spotName}打卡照片">
              <img class="record-photo" src="${item.photo}" alt="${item.spotName}打卡照片" />
              <span class="view-photo">查看大图</span>
            </button>
            <div class="record-content">
              <div class="record-head">
                <span class="record-title">${item.spotIcon} ${item.spotName}</span>
                <span class="record-mood">${item.mood}</span>
              </div>
              <span class="record-note">${item.note}</span>
              <span class="record-meta">${item.location}</span>
              <div class="record-foot">
                <span>${item.createdAt}</span>
                <span class="record-actions">
                  <button class="download-link" type="button" data-download="${item.id}">下载图片</button>
                  <button class="delete" type="button" data-delete="${item.id}">删除</button>
                </span>
              </div>
            </div>
          </article>`
        )
        .join("")}
    </div>`;
  $("[data-record-checkin]").addEventListener("click", () => switchView("checkin"));
  $("#recordsContent").querySelectorAll("[data-view-photo]").forEach((button) => {
    button.addEventListener("click", () => openRecordPhoto(button.dataset.viewPhoto));
  });
  $("#recordsContent").querySelectorAll("[data-download]").forEach((button) => {
    button.addEventListener("click", () => downloadRecordPhoto(button.dataset.download));
  });
  $("#recordsContent").querySelectorAll("[data-delete]").forEach((button) => {
    button.addEventListener("click", () => deleteRecord(button.dataset.delete));
  });
}

function deleteRecord(id) {
  if (!confirm("确定删除这条打卡记录吗？")) return;
  localStorage.setItem(storageKey, JSON.stringify(getRecords().filter((item) => item.id !== id)));
  renderRecords();
}

function openRecordPhoto(id) {
  const item = getRecords().find((record) => record.id === id);
  if (!item) return;
  $("#recordPhotoLarge").src = item.photo;
  $("#recordPhotoTitle").textContent = `${item.spotIcon} ${item.spotName}`;
  $("#recordPhotoMeta").textContent = `${item.createdAt} · ${item.note}`;
  $("#recordPhotoDownload").href = item.photo;
  $("#recordPhotoDownload").download = `${item.spotName}-${item.createdAt.replace(/[\s:]/g, "-")}.jpg`;
  $("#photoModal").classList.add("open");
  $("#photoModal").setAttribute("aria-hidden", "false");
}

function closeRecordPhoto() {
  $("#photoModal").classList.remove("open");
  $("#photoModal").setAttribute("aria-hidden", "true");
}

function downloadRecordPhoto(id) {
  const item = getRecords().find((record) => record.id === id);
  if (!item) return;
  const link = document.createElement("a");
  link.href = item.photo;
  link.download = `${item.spotName}-${item.createdAt.replace(/[\s:]/g, "-")}.jpg`;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function renderSuggestions() {
  $("#suggestionRow").innerHTML = suggestions.map((text) => `<button class="suggestion-pill" type="button">${text}</button>`).join("");
  $("#suggestionRow").querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      $("#questionInput").value = button.textContent;
      sendQuestion(new Event("submit"));
    });
  });
}

async function sendQuestion(event) {
  event.preventDefault();
  const question = $("#questionInput").value.trim();
  if (!question) {
    showToast("先输入一个问题吧");
    return;
  }
  appendMessage("user", question);
  $("#questionInput").value = "";

  const loadingId = Date.now();
  appendMessage("assistant", "正在思考中...", [], loadingId);

  let answer = null;
  let linkedSpots = [];

  if (currentConfig.model !== "local") {
    answer = await callBackendApi(question);
    if (answer) {
      linkedSpots = extractSpotsFromAnswer(answer);
    }
  }

  if (!answer) {
    const localAnswer = buildAnswer(question);
    answer = localAnswer.content;
    linkedSpots = localAnswer.spots;
  }

  removeMessage(loadingId);
  appendMessage("assistant", answer, linkedSpots);
}

function appendMessage(role, content, linkedSpots = [], id = null) {
  const row = document.createElement("div");
  row.className = `message-row ${role}`;
  if (id) row.dataset.id = id;
  
  const links = linkedSpots.length
    ? `<div class="spot-links">${linkedSpots
        .map((spot) => `<button class="spot-chip" type="button" data-chat-spot="${spot.id}"><span>${spot.icon} ${spot.name}</span><span class="chip-arrow">去看看</span></button>`)
        .join("")}</div>`
    : "";
  row.innerHTML = `<div class="bubble"><div class="message-text">${escapeHtml(content)}</div>${links}</div>`;
  $("#messages").appendChild(row);
  row.querySelectorAll("[data-chat-spot]").forEach((button) => button.addEventListener("click", () => openSpot(button.dataset.chatSpot)));
  $("#messages").scrollTop = $("#messages").scrollHeight;
}

function removeMessage(id) {
  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) el.remove();
}

function buildAnswer(question) {
  const query = question.toLowerCase();
  if (isGreeting(query)) {
    return {
      content: "你好呀，我可以帮你做校园拍照和打卡决策。你可以问我：\n\n1. 傍晚适合去哪拍？\n2. 想拍人像怎么选地点？\n3. 第一次来校园怎么安排路线？\n4. 雨后哪里更出片？\n5. 怎么保存打卡记录？\n\n在服务器的 .env 文件中配置 API Key 后，可以使用豆包或 DeepSeek 获得更智能的回答！",
      spots: []
    };
  }
  const intent = detectIntent(query);
  if (intent.key === "checkin") return buildCheckinAnswer();
  if (intent.key === "route") return buildRouteAnswer();
  const ranked = rankSpots(query, intent).slice(0, 3);
  const chosen = ranked.length ? ranked : [spots[0], spots[2], spots[1]];
  const opening = getOpening(intent, chosen[0]);
  const spotLines = chosen.map((spot, index) => `${index + 1}. ${spot.name}：${spot.reason} 推荐时间是${spot.bestTime}。`).join("\n");
  const tips = getTips(intent, chosen);
  return {
    content: `${opening}\n\n${spotLines}\n\n${tips}\n\n如果你想直接行动，可以先点下面的地点卡片看详情；决定好以后去“打卡”页上传照片和心情。`,
    spots: chosen
  };
}

function detectIntent(query) {
  let best = intentMap[1];
  let bestScore = 0;
  intentMap.forEach((intent) => {
    const score = intent.keywords.reduce((sum, word) => sum + (query.includes(word) ? 1 : 0), 0);
    if (score > bestScore) {
      best = intent;
      bestScore = score;
    }
  });
  return best;
}

function isGreeting(query) {
  return ["你好", "hi", "hello", "在吗", "你是谁", "能干嘛", "帮助"].some((word) => query.includes(word));
}

function rankSpots(query, intent) {
  const directWords = query.split(/[\s,，。？?！!、]+/).map((word) => word.trim()).filter((word) => word.length > 1);
  return normalizedSpotIndex
    .map(({ spot, text }) => {
      let score = 0;
      intent.keywords.forEach((word) => {
        if (text.includes(word)) score += 3;
      });
      directWords.forEach((word) => {
        if (text.includes(word)) score += 4;
      });
      if (query.includes(spot.name.toLowerCase())) score += 12;
      if ((query.includes("傍晚") || query.includes("日落")) && (spot.bestTime.includes("傍晚") || spot.bestTime.includes("日落") || spot.bestTime.includes("下午"))) score += 5;
      if (query.includes("雨后") && spot.tips.join("").includes("雨后")) score += 6;
      return { spot, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((item) => item.spot);
}

function getOpening(intent, main) {
  const lines = {
    time: `如果你主要在意光线，我会优先推荐${main.name}。校园拍照最稳的是上午和傍晚，太阳太硬的时候可以选有树荫或建筑线条的地方。`,
    portrait: `想拍人像的话，可以先选背景干净、线条明确的地方。${main.name}比较适合当主场景，人物不会被环境吃掉。`,
    quiet: `如果你想要安静、文艺一点的照片，可以避开人流高峰，选建筑或书卷气更强的点位。${main.name}会比较贴这个感觉。`,
    nature: `自然风景的问题，我会把水岸、树荫和开阔天空放在前面考虑。${main.name}比较容易拍出轻松、治愈的校园感。`,
    sport: `想拍青春运动感，就要找颜色鲜明、空间开阔、能做动作的地方。${main.name}会比纯建筑背景更有动势。`,
    weather: `天气会直接影响出片方式。结合校园点位，我会先看${main.name}，再根据光线决定是拍大景、人像还是细节。`
  };
  return lines[intent.key] || `这个问题可以从“地点氛围”和“拍照目的”两头看。综合网页里的点位信息，我比较建议你先看${main.name}。`;
}

function getTips(intent, chosen) {
  if (intent.key === "time") return "小建议：上午适合拍清爽明亮的校园照，傍晚适合拍暖色、剪影和合照。中午光线比较硬，可以把树荫、建筑门廊或侧逆光当辅助。";
  if (intent.key === "portrait") return `拍法建议：先让人物站在画面三分线附近，背景留一点校园标识；如果在${chosen[0].name}，可以试一张全身环境照，再补一张半身表情照。`;
  if (intent.key === "quiet") return "拍法建议：画面里少放杂物，多用建筑线条、书本、电脑或雨后倒影。人物动作不用太大，低头看书、走路回头都比较自然。";
  if (intent.key === "nature") return "拍法建议：沿着水岸或树影找斜线构图，晴天拍反光，傍晚拍暖色天空。照片里保留一点路或栏杆，会更有“正在散步”的故事感。";
  if (intent.key === "sport") return "拍法建议：打开连拍，试跑步、跳跃、回头这些动作；构图可以顺着跑道弧线走，让画面看起来更有速度。";
  if (intent.key === "weather") return "天气建议：晴天避开正午，优先傍晚和树荫；阴天适合拍人像和建筑线条；雨后可以利用地面倒影，让画面更干净。";
  return "拍法建议：先拍一张交代环境的大景，再拍人物或细节。这样发记录的时候，照片和文字会更完整。";
}

function buildRouteAnswer() {
  const route = [
    spots.find((spot) => spot.id === "campus-gate") || spots[0],
    spots.find((spot) => spot.id === "luobi-square") || spots[0],
    spots.find((spot) => spot.id === "main-avenue") || spots[0],
    spots.find((spot) => spot.id === "shushan-library") || spots[1],
    spots.find((spot) => spot.id === "bailu-creek") || spots[2],
    spots.find((spot) => spot.id === "waterfront-walk") || spots[2],
    spots.find((spot) => spot.id === "yacht-wharf") || spots[2],
    spots.find((spot) => spot.id === "east-stadium") || spots[3]
  ];
  return {
    content: `现在网页里一共有 ${spots.length} 个可选打卡点。如果是第一次按地图逛校园，我建议走一条“入口纪念 -> 地标建筑 -> 学习建筑 -> 自然水岸 -> 运动生活”的横向路线：\n\n1. 校园入口：先拍一张带校名或入口标识的纪念照。\n2. 落笔广场：补一张最有校园地标感的大场景。\n3. 校园主干道：用道路透视拍行走感，适合作为组图过渡。\n4. 书山馆 / 图书馆：拍学习氛围和建筑线条。\n5. 白鹭溪 / 环湖步道：傍晚拍水面、树影和散步感。\n6. 游艇码头：晴天或傍晚拍水岸、栈桥和度假感。\n7. 东区田径场：最后拍青春运动感，照片风格更完整。\n\n时间不多的话，选“落笔广场 + 白鹭溪 + 游艇码头”三点就够；想拍完整校园故事，就按上面路线走。`,
    spots: route
  };
}

function buildCheckinAnswer() {
  const records = getRecords();
  const recordText = records.length
    ? `你现在已经有 ${records.length} 条打卡记录。可以继续补不同风格的点位，比如地标、湖景、建筑、生活区各来一张。`
    : `你现在还没有保存打卡记录，可以先从首页 ${spots.length} 个点位里随机推荐一个开始。`;
  return {
    content: `${recordText}\n\n使用流程很简单：\n1. 在首页、详情页或问答里选一个想去的地点。\n2. 到“打卡”页选择地点，上传照片，写一句当天感受。\n3. 保存后去“记录”页查看大图，也可以下载照片或删除不满意的记录。\n\n如果不知道先去哪：地标感选落笔广场，水岸感选白鹭溪或游艇码头，学习氛围选书山馆/图书馆，青春运动感选东区田径场，日常生活感选学生生活区。`,
    spots: [
      spots.find((spot) => spot.id === "luobi-square") || spots[0],
      spots.find((spot) => spot.id === "bailu-creek") || spots[2],
      spots.find((spot) => spot.id === "yacht-wharf") || spots[0],
      spots.find((spot) => spot.id === "student-living-area") || spots[0]
    ]
  };
}

function formatTime(date) {
  const pad = (number) => `${number}`.padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function escapeHtml(text) {
  return text.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
}

function showToast(text) {
  const toast = $("#toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1600);
}

init();
