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
/**
 *
 * @param {ReturnType<typeof collectDebugInfo>} debugInfo
 */
function createCards(debugInfo) {
  const cardsContainer = document.getElementById("cardsContainer");
  cardsContainer.innerHTML = "";

  // 浏览器信息卡片
  const browserCard = createCard("🌐 浏览器信息", [
    {
      displayName: "User Agent",
      attributeName: "navigator.userAgent",
      value: debugInfo.userAgent,
    },
    {
      displayName: "平台",
      attributeName: "navigator.platform",
      value: debugInfo.platform,
    },
    {
      displayName: "语言",
      attributeName: "navigator.language",
      value: debugInfo.language,
    },
    {
      displayName: "支持语言",
      attributeName: "navigator.languages",
      value: debugInfo.languages.join(", "),
    },
    {
      displayName: "Cookie 支持",
      attributeName: "navigator.cookieEnabled",
      value: debugInfo.cookieEnabled ? "是" : "否",
      badge: debugInfo.cookieEnabled ? "success" : "danger",
    },
    {
      displayName: "Java 支持",
      attributeName: "navigator.javaEnabled()",
      value: debugInfo.javaEnabled ? "是" : "否",
      badge: debugInfo.javaEnabled ? "success" : "danger",
    },
  ]);

  // 视口信息卡片
  const viewportCard = createCard("📐 视口信息", [
    {
      displayName: "视口尺寸",
      attributeName: "window.innerWidth/innerHeight",
      value: `${debugInfo.viewport.width} × ${debugInfo.viewport.height}`,
    },
    {
      displayName: "设备像素比",
      attributeName: "window.devicePixelRatio",
      value: debugInfo.viewport.devicePixelRatio,
    },
    {
      displayName: "CSS 像素",
      attributeName: "window.innerWidth|innerHeight / window.devicePixelRatio",
      width: window.innerWidth,
      value: `${
        debugInfo.viewport.width / debugInfo.viewport.devicePixelRatio
      } × ${debugInfo.viewport.height / debugInfo.viewport.devicePixelRatio}`,
    },
  ]);

  // 屏幕信息卡片
  const screenCard = createCard("📱 屏幕信息", [
    {
      displayName: "屏幕尺寸",
      attributeName: "screen.width/height",
      value: `${debugInfo.screen.width} × ${debugInfo.screen.height}`,
    },
    {
      displayName: "可用尺寸",
      attributeName: "screen.availWidth/availHeight",
      value: `${debugInfo.screen.availWidth} × ${debugInfo.screen.availHeight}`,
    },
    {
      displayName: "颜色深度",
      attributeName: "screen.colorDepth",
      value: `${debugInfo.screen.colorDepth} 位`,
    },
    {
      displayName: "像素深度",
      attributeName: "screen.pixelDepth",
      value: `${debugInfo.screen.pixelDepth} 位`,
    },
  ]);

  // 网址信息卡片
  const locationCard = createCard("🔗 网址信息", [
    {
      displayName: "完整URL",
      attributeName: "window.location.href",
      value: debugInfo.location.href,
    },
    {
      displayName: "协议",
      attributeName: "window.location.protocol",
      value: debugInfo.location.protocol,
    },
    {
      displayName: "主机",
      attributeName: "window.location.host",
      value: debugInfo.location.host,
    },
    {
      displayName: "路径",
      attributeName: "window.location.pathname",
      value: debugInfo.location.pathname,
    },
    {
      displayName: "查询参数",
      attributeName: "window.location.search",
      value: debugInfo.location.search || "无",
    },
    {
      displayName: "哈希",
      attributeName: "window.location.hash",
      value: debugInfo.location.hash || "无",
    },
  ]);

  // 性能信息卡片
  const performanceItems = [];
  if (debugInfo.performance.timing) {
    const timing = debugInfo.performance.timing;
    const loadTime = timing.loadEventEnd - timing.navigationStart;
    performanceItems.push(
      {
        displayName: "页面加载时间",
        attributeName: "performance.timing",
        value: `${loadTime} ms`,
      },
      {
        displayName: "DOM完成时间",
        attributeName: "performance.timing.domComplete",
        value: `${timing.domComplete - timing.navigationStart} ms`,
      },
    );
  }

  if (debugInfo.performance.memory) {
    performanceItems.push(
      {
        displayName: "已用内存",
        attributeName: "performance.memory.usedJSHeapSize",
        value: debugInfo.performance.memory.usedJSHeapSize,
      },
      {
        displayName: "总内存",
        attributeName: "performance.memory.totalJSHeapSize",
        value: debugInfo.performance.memory.totalJSHeapSize,
      },
      {
        displayName: "内存限制",
        attributeName: "performance.memory.jsHeapSizeLimit",
        value: debugInfo.performance.memory.jsHeapSizeLimit,
      },
    );
  }

  const performanceCard = createCard("⚡ 性能信息", performanceItems);

  // 网络信息卡片
  const networkItems = [
    {
      displayName: "在线状态",
      attributeName: "navigator.onLine",
      value: debugInfo.network.onLine ? "在线" : "离线",
      badge: debugInfo.network.onLine ? "success" : "danger",
    },
  ];

  if (debugInfo.network.connection) {
    const conn = debugInfo.network.connection;
    networkItems.push(
      {
        displayName: "连接类型",
        attributeName: "navigator.connection.effectiveType",
        value: conn.effectiveType,
      },
      {
        displayName: "下行速度",
        attributeName: "navigator.connection.downlink",
        value: conn.downlink,
      },
      {
        displayName: "往返时间",
        attributeName: "navigator.connection.rtt",
        value: conn.rtt,
      },
      {
        displayName: "节省数据模式",
        attributeName: "navigator.connection.saveData",
        value: conn.saveData ? "开启" : "关闭",
        badge: conn.saveData ? "warning" : "success",
      },
    );
  }

  const networkCard = createCard("📡 网络信息", networkItems);

  // 功能支持卡片
  const featuresCard = createCard("🔧 功能支持", [
    {
      displayName: "触摸支持",
      attributeName: "ontouchstart/navigator.maxTouchPoints",
      value: debugInfo.features.touch ? "是" : "否",
      badge: debugInfo.features.touch ? "success" : "danger",
    },
    {
      displayName: "地理位置",
      attributeName: "navigator.geolocation",
      value: debugInfo.features.geolocation ? "是" : "否",
      badge: debugInfo.features.geolocation ? "success" : "danger",
    },
    {
      displayName: "Service Worker",
      attributeName: "navigator.serviceWorker",
      value: debugInfo.features.serviceWorker ? "是" : "否",
      badge: debugInfo.features.serviceWorker ? "success" : "danger",
    },
    {
      displayName: "WebGL",
      attributeName: "canvas.getContext",
      value: debugInfo.features.webGL ? "是" : "否",
      badge: debugInfo.features.webGL ? "success" : "danger",
    },
    {
      displayName: "WebRTC",
      attributeName: "navigator.getUserMedia",
      value: debugInfo.features.webRTC ? "是" : "否",
      badge: debugInfo.features.webRTC ? "success" : "danger",
    },
    {
      displayName: "WebAssembly",
      attributeName: "window.WebAssembly",
      value: debugInfo.features.webAssembly ? "是" : "否",
      badge: debugInfo.features.webAssembly ? "success" : "danger",
    },
  ]);

  // 存储信息卡片
  const storageCard = createCard("💾 存储信息", [
    {
      displayName: "Local Storage",
      attributeName: "window.localStorage",
      value: debugInfo.storage.localStorage ? "支持" : "不支持",
      badge: debugInfo.storage.localStorage ? "success" : "danger",
    },
    {
      displayName: "Session Storage",
      attributeName: "window.sessionStorage",
      value: debugInfo.storage.sessionStorage ? "支持" : "不支持",
      badge: debugInfo.storage.sessionStorage ? "success" : "danger",
    },
    {
      displayName: "Cookies",
      attributeName: "navigator.cookieEnabled",
      value: debugInfo.storage.cookies ? "支持" : "不支持",
      badge: debugInfo.storage.cookies ? "success" : "danger",
    },
  ]);

  // 将所有卡片添加到容器
  [
    browserCard,
    viewportCard,
    screenCard,
    locationCard,
    performanceCard,
    networkCard,
    featuresCard,
    storageCard,
  ].forEach((card) => cardsContainer.appendChild(card));
}

// 创建单个卡片
/**
 *
 * @param {string} title
 * @param {*} items
 * @returns
 */
function createCard(title, items) {
  const card = document.createElement("div");
  card.className = "card";

  const [icon, text] = title.split(" ");

  let cardHTML = `
    <div class="card-header">
        <h2>${text}</h2>
        <div class="card-icon">${icon}</div>
    </div>
    <div class="card-body">
  `;

  items.forEach((item) => {
    const badgeHTML = item.badge
      ? `<span class="badge badge-${item.badge}">${item.value}</span>`
      : `<span class="info-value">${item.value}</span>`;

    // 直接使用分离的displayName和attributeName
    let labelHTML = item.displayName;
    if (item.attributeName) {
      labelHTML = `${item.displayName} <span class="attribute-name">(${item.attributeName})</span>`;
    }

    cardHTML += `
                    <div class="info-item">
                        <span class="info-label">${labelHTML}</span>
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
}

// 页面加载完成后初始化
document.addEventListener("DOMContentLoaded", init);
