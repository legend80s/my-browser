// 收集调试信息
function collectDebugInfo() {
  const info = {
    timestamp: new Date().toISOString(),
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    languages: navigator.languages,
    cookieEnabled: navigator.cookieEnabled,
    javaEnabled: navigator.javaEnabled ? navigator.javaEnabled() : false,

    screen: {
      width: screen.width,
      height: screen.height,
      availWidth: screen.availWidth,
      availHeight: screen.availHeight,
      colorDepth: screen.colorDepth,
      pixelDepth: screen.pixelDepth,
    },

    viewport: {
      width: window.innerWidth,
      height: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
    },

    location: {
      href: window.location.href,
      origin: window.location.origin,
      protocol: window.location.protocol,
      host: window.location.host,
      hostname: window.location.hostname,
      port: window.location.port,
      pathname: window.location.pathname,
      search: window.location.search,
      hash: window.location.hash,
    },

    performance: {
      timing: performance.timing
        ? {
            navigationStart: performance.timing.navigationStart,
            loadEventEnd: performance.timing.loadEventEnd,
            domComplete: performance.timing.domComplete,
            domContentLoadedEventEnd:
              performance.timing.domContentLoadedEventEnd,
          }
        : null,
      memory: performance.memory
        ? {
            usedJSHeapSize:
              Math.round(performance.memory.usedJSHeapSize / 1048576) + " MB",
            totalJSHeapSize:
              Math.round(performance.memory.totalJSHeapSize / 1048576) + " MB",
            jsHeapSizeLimit:
              Math.round(performance.memory.jsHeapSizeLimit / 1048576) + " MB",
          }
        : null,
    },

    network: {
      connection: navigator.connection
        ? {
            effectiveType: navigator.connection.effectiveType,
            downlink: navigator.connection.downlink + " Mbps",
            rtt: navigator.connection.rtt + " ms",
            saveData: navigator.connection.saveData,
          }
        : null,
      onLine: navigator.onLine,
    },

    storage: {
      localStorage: !!window.localStorage,
      sessionStorage: !!window.sessionStorage,
      cookies: navigator.cookieEnabled,
    },

    features: {
      touch: "ontouchstart" in window || navigator.maxTouchPoints > 0,
      geolocation: "geolocation" in navigator,
      serviceWorker: "serviceWorker" in navigator,
      webGL: (() => {
        try {
          const canvas = document.createElement("canvas");
          return !!(
            window.WebGLRenderingContext &&
            (canvas.getContext("webgl") ||
              canvas.getContext("experimental-webgl"))
          );
        } catch (e) {
          return false;
        }
      })(),
      webRTC: !!(
        navigator.getUserMedia ||
        navigator.webkitGetUserMedia ||
        navigator.mozGetUserMedia ||
        navigator.msGetUserMedia
      ),
      webAssembly: "WebAssembly" in window,
    },
  };

  return info;
}

// 创建卡片
function createCards(debugInfo) {
  const cardsContainer = document.getElementById("cardsContainer");
  cardsContainer.innerHTML = "";

  // 浏览器信息卡片
  const browserCard = createCard("🌐 浏览器信息", [
    { label: "User Agent", value: debugInfo.userAgent },
    { label: "平台", value: debugInfo.platform },
    { label: "语言", value: debugInfo.language },
    { label: "支持语言", value: debugInfo.languages.join(", ") },
    {
      label: "Cookie 支持",
      value: debugInfo.cookieEnabled ? "是" : "否",
      badge: debugInfo.cookieEnabled ? "success" : "danger",
    },
    {
      label: "Java 支持",
      value: debugInfo.javaEnabled ? "是" : "否",
      badge: debugInfo.javaEnabled ? "success" : "danger",
    },
  ]);

  // 屏幕信息卡片
  const screenCard = createCard("📱 屏幕信息", [
    {
      label: "屏幕尺寸",
      value: `${debugInfo.screen.width} × ${debugInfo.screen.height}`,
    },
    {
      label: "可用尺寸",
      value: `${debugInfo.screen.availWidth} × ${debugInfo.screen.availHeight}`,
    },
    { label: "颜色深度", value: `${debugInfo.screen.colorDepth} 位` },
    { label: "像素深度", value: `${debugInfo.screen.pixelDepth} 位` },
  ]);

  // 视口信息卡片
  const viewportCard = createCard("📐 视口信息", [
    {
      label: "视口尺寸",
      value: `${debugInfo.viewport.width} × ${debugInfo.viewport.height}`,
    },
    { label: "设备像素比", value: debugInfo.viewport.devicePixelRatio },
    {
      label: "CSS像素",
      value: `${
        debugInfo.viewport.width / debugInfo.viewport.devicePixelRatio
      } × ${debugInfo.viewport.height / debugInfo.viewport.devicePixelRatio}`,
    },
  ]);

  // 网址信息卡片
  const locationCard = createCard("🔗 网址信息", [
    { label: "完整URL", value: debugInfo.location.href },
    { label: "协议", value: debugInfo.location.protocol },
    { label: "主机", value: debugInfo.location.host },
    { label: "路径", value: debugInfo.location.pathname },
    { label: "查询参数", value: debugInfo.location.search || "无" },
    { label: "哈希", value: debugInfo.location.hash || "无" },
  ]);

  // 性能信息卡片
  const performanceItems = [];
  if (debugInfo.performance.timing) {
    const timing = debugInfo.performance.timing;
    const loadTime = timing.loadEventEnd - timing.navigationStart;
    performanceItems.push(
      { label: "页面加载时间", value: `${loadTime} ms` },
      {
        label: "DOM完成时间",
        value: `${timing.domComplete - timing.navigationStart} ms`,
      },
    );
  }

  if (debugInfo.performance.memory) {
    performanceItems.push(
      {
        label: "已用内存",
        value: debugInfo.performance.memory.usedJSHeapSize,
      },
      {
        label: "总内存",
        value: debugInfo.performance.memory.totalJSHeapSize,
      },
      {
        label: "内存限制",
        value: debugInfo.performance.memory.jsHeapSizeLimit,
      },
    );
  }

  const performanceCard = createCard("⚡ 性能信息", performanceItems);

  // 网络信息卡片
  const networkItems = [
    {
      label: "在线状态",
      value: debugInfo.network.onLine ? "在线" : "离线",
      badge: debugInfo.network.onLine ? "success" : "danger",
    },
  ];

  if (debugInfo.network.connection) {
    const conn = debugInfo.network.connection;
    networkItems.push(
      { label: "连接类型", value: conn.effectiveType },
      { label: "下行速度", value: conn.downlink },
      { label: "往返时间", value: conn.rtt },
      {
        label: "节省数据模式",
        value: conn.saveData ? "开启" : "关闭",
        badge: conn.saveData ? "warning" : "success",
      },
    );
  }

  const networkCard = createCard("📡 网络信息", networkItems);

  // 功能支持卡片
  const featuresCard = createCard("🔧 功能支持", [
    {
      label: "触摸支持",
      value: debugInfo.features.touch ? "是" : "否",
      badge: debugInfo.features.touch ? "success" : "danger",
    },
    {
      label: "地理位置",
      value: debugInfo.features.geolocation ? "是" : "否",
      badge: debugInfo.features.geolocation ? "success" : "danger",
    },
    {
      label: "Service Worker",
      value: debugInfo.features.serviceWorker ? "是" : "否",
      badge: debugInfo.features.serviceWorker ? "success" : "danger",
    },
    {
      label: "WebGL",
      value: debugInfo.features.webGL ? "是" : "否",
      badge: debugInfo.features.webGL ? "success" : "danger",
    },
    {
      label: "WebRTC",
      value: debugInfo.features.webRTC ? "是" : "否",
      badge: debugInfo.features.webRTC ? "success" : "danger",
    },
    {
      label: "WebAssembly",
      value: debugInfo.features.webAssembly ? "是" : "否",
      badge: debugInfo.features.webAssembly ? "success" : "danger",
    },
  ]);

  // 存储信息卡片
  const storageCard = createCard("💾 存储信息", [
    {
      label: "Local Storage",
      value: debugInfo.storage.localStorage ? "支持" : "不支持",
      badge: debugInfo.storage.localStorage ? "success" : "danger",
    },
    {
      label: "Session Storage",
      value: debugInfo.storage.sessionStorage ? "支持" : "不支持",
      badge: debugInfo.storage.sessionStorage ? "success" : "danger",
    },
    {
      label: "Cookies",
      value: debugInfo.storage.cookies ? "支持" : "不支持",
      badge: debugInfo.storage.cookies ? "success" : "danger",
    },
  ]);

  // 将所有卡片添加到容器
  [
    browserCard,
    screenCard,
    viewportCard,
    locationCard,
    performanceCard,
    networkCard,
    featuresCard,
    storageCard,
  ].forEach((card) => cardsContainer.appendChild(card));
}

// 创建单个卡片
function createCard(title, items) {
  const card = document.createElement("div");
  card.className = "card";

  let cardHTML = `
                <div class="card-header">
                    <h2>${title}</h2>
                    <div class="card-icon">${title.split(" ")[0]}</div>
                </div>
                <div class="card-body">
            `;

  items.forEach((item) => {
    const badgeHTML = item.badge
      ? `<span class="badge badge-${item.badge}">${item.value}</span>`
      : `<span class="info-value">${item.value}</span>`;

    cardHTML += `
                    <div class="info-item">
                        <span class="info-label">${item.label}</span>
                        ${badgeHTML}
                    </div>
                `;
  });

  cardHTML += `</div>`;
  card.innerHTML = cardHTML;

  return card;
}

// 显示提示信息
function showToast(message) {
  const toast = document.getElementById("toast");
  const toastMessage = document.getElementById("toastMessage");

  toastMessage.textContent = message;
  toast.classList.add("show");

  setTimeout(() => {
    toast.classList.remove("show");
  }, 3000);
}

// 复制全部信息到剪贴板
function copyAllInfo() {
  const debugInfo = collectDebugInfo();
  const jsonString = JSON.stringify(debugInfo, null, 2);

  navigator.clipboard
    .writeText(jsonString)
    .then(() => {
      showToast("调试信息已复制到剪贴板！");
    })
    .catch((err) => {
      console.error("复制失败:", err);
      showToast("复制失败，请手动复制");
    });
}

// 显示JSON模态框
function showJsonModal() {
  const debugInfo = collectDebugInfo();
  const jsonString = JSON.stringify(debugInfo, null, 2);

  document.getElementById("jsonContent").textContent = jsonString;
  document.getElementById("jsonModal").style.display = "flex";
}

// 初始化页面
function init() {
  const debugInfo = collectDebugInfo();
  createCards(debugInfo);

  // 绑定事件
  document.getElementById("refreshBtn").addEventListener("click", () => {
    const debugInfo = collectDebugInfo();
    createCards(debugInfo);
    showToast("调试信息已刷新！");
  });

  document.getElementById("exportBtn").addEventListener("click", copyAllInfo);

  document.querySelector(".close-modal").addEventListener("click", () => {
    document.getElementById("jsonModal").style.display = "none";
  });

  document.getElementById("jsonModal").addEventListener("click", (e) => {
    if (e.target === document.getElementById("jsonModal")) {
      document.getElementById("jsonModal").style.display = "none";
    }
  });

  // 搜索功能
  document.getElementById("searchInput").addEventListener("input", (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const cards = document.querySelectorAll(".card");

    cards.forEach((card) => {
      const cardText = card.textContent.toLowerCase();
      if (cardText.includes(searchTerm)) {
        card.style.display = "block";
      } else {
        card.style.display = "none";
      }
    });
  });

  // 双击body显示JSON模态框
  document.body.addEventListener("dblclick", showJsonModal);
}

// 页面加载完成后初始化
document.addEventListener("DOMContentLoaded", init);
