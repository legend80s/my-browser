/** @import { ICard } from "./type" */

// @ts-check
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
      // 使用现代的PerformanceNavigationTiming接口替代废弃的performance.timing
      navigation: (async () => {
        try {
          const entry = await getReliableNavigationTiming()
          // console.log("导航条目数据:", entry.duration)
          return {
            duration: entry.duration || 0,
            domComplete: entry.domComplete || 0,
            domContentLoadedEventEnd: entry.domContentLoadedEventEnd || 0,
            loadEventEnd: entry.loadEventEnd || 0,
            // 保留旧名称以兼容后续代码
            navigationStart: entry.startTime || 0,
          }
        } catch (e) {
          console.warn("无法获取导航性能数据:", e)
        }
        return null
      })(),

      // @ts-expect-error
      memory: performance.memory
        ? {
            usedJSHeapSize:
              // @ts-expect-error
              `${Math.round(performance.memory.usedJSHeapSize / 1048576)} MB`,
            totalJSHeapSize:
              // @ts-expect-error
              `${Math.round(performance.memory.totalJSHeapSize / 1048576)} MB`,
            jsHeapSizeLimit:
              // @ts-expect-error
              `${Math.round(performance.memory.jsHeapSizeLimit / 1048576)} MB`,
          }
        : null,
    },

    network: {
      // @ts-expect-error
      connection: navigator.connection
        ? {
            // @ts-expect-error
            effectiveType: navigator.connection.effectiveType,
            // @ts-expect-error
            downlink: `${navigator.connection.downlink} Mbps`,
            // @ts-expect-error
            rtt: `${navigator.connection.rtt} ms`,
            // @ts-expect-error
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
          const canvas = document.createElement("canvas")
          return !!(
            window.WebGLRenderingContext &&
            (canvas.getContext("webgl") ||
              canvas.getContext("experimental-webgl"))
          )
        } catch (e) {
          return false
        }
      })(),
      webRTC: checkWebRTCSupport(),
      webAssembly: "WebAssembly" in window,
    },
  }

  return info
}

/**
 *
 * @returns {true | string}
 */
function checkWebRTCSupport() {
  // 基础检测
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    return "缺少 mediaDevices.getUserMedia"
  }
  // 进阶检测
  if (!window.RTCPeerConnection) {
    return "缺少 RTCPeerConnection"
  }

  return true
  // 这里可以进一步尝试获取设备列表等
}

// 创建卡片
/**
 *
 * @param {ReturnType<typeof collectDebugInfo>} debugInfo
 */
function createCards(debugInfo) {
  const cardsContainer = document.getElementById("cardsContainer")
  // @ts-expect-error cardsContainer 一定能找到
  cardsContainer.innerHTML = ""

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
  ])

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
      value: `${
        debugInfo.viewport.width / debugInfo.viewport.devicePixelRatio
      } × ${debugInfo.viewport.height / debugInfo.viewport.devicePixelRatio}`,
    },
  ])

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
  ])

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
  ])

  // 性能信息卡片
  const performanceItems = []

  // 优化的性能信息显示逻辑 - 更宽松的条件判断，确保始终显示信息
  // 1. 尝试使用现代API
  if (debugInfo.performance.navigation) {
    const navigation = debugInfo.performance.navigation

    // 页面加载时间 - 放宽条件，只要有一个值就显示
    performanceItems.push({
      displayName: "页面加载时间",
      attributeName: "performance.getEntriesByType('navigation')[0].duration",
      value: `${Math.round(navigation.duration || 0)} ms`,
    })

    // DOM完成时间 - 放宽条件
    performanceItems.push({
      displayName: "DOM完成时间",
      attributeName:
        "performance.getEntriesByType('navigation')[0].domComplete",
      value: `${Math.round(navigation.domComplete)} ms`,
    })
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
    )
  }

  const performanceCard = createCard("⚡ 性能信息", performanceItems)

  // 网络信息卡片
  /** @type {ICard[]} */
  const networkItems = [
    {
      displayName: "在线状态",
      attributeName: "navigator.onLine",
      value: debugInfo.network.onLine ? "在线" : "离线",
      badge: debugInfo.network.onLine ? "success" : "danger",
    },
  ]

  if (debugInfo.network.connection) {
    const conn = debugInfo.network.connection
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
    )
  }

  const networkCard = createCard("📡 网络信息", networkItems)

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
      attributeName: "canvas.getContext('webgl')",
      value: debugInfo.features.webGL ? "是" : "否",
      badge: debugInfo.features.webGL ? "success" : "danger",
    },
    {
      displayName: "WebRTC",
      attributeName: "navigator.mediaDevices.getUserMedia",
      value:
        debugInfo.features.webRTC === true ? "是" : debugInfo.features.webRTC,
      badge: debugInfo.features.webRTC === true ? "success" : "danger",
    },
    {
      displayName: "WebAssembly",
      attributeName: "window.WebAssembly",
      value: debugInfo.features.webAssembly ? "是" : "否",
      badge: debugInfo.features.webAssembly ? "success" : "danger",
    },
  ])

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
  ])

  // 将所有卡片添加到容器
  ;[
    browserCard,
    viewportCard,
    screenCard,
    locationCard,
    performanceCard,
    networkCard,
    featuresCard,
    storageCard,
  ].forEach(card =>
    // @ts-expect-error
    cardsContainer.appendChild(card),
  )
}

// 创建单个卡片
/**
 *
 * @param {string} title
 * @param {ICard[]} items
 * @returns
 */
function createCard(title, items) {
  const card = document.createElement("div")
  card.className = "card"

  const [icon, text] = title.split(" ")

  let cardHTML = `
    <div class="card-header">
        <h2>${text}</h2>
        <div class="card-icon">${icon}</div>
    </div>
    <div class="card-body">
  `

  items.forEach(item => {
    const badgeHTML = item.badge
      ? `<span class="badge badge-${item.badge}">${item.value}</span>`
      : `<span class="info-value">${item.value}</span>`

    // 直接使用分离的displayName和attributeName
    let labelHTML = item.displayName
    if (item.attributeName) {
      labelHTML = `${item.displayName} <span class="attribute-name">(${item.attributeName})</span>`
    }

    cardHTML += `
                    <div class="info-item">
                        <span class="info-label">${labelHTML}</span>
                        ${badgeHTML}
                    </div>
                `
  })

  cardHTML += `</div>`
  card.innerHTML = cardHTML

  return card
}

// 显示提示信息
/**
 *
 * @param {string} message
 */
function showToast(message) {
  const toast = document.getElementById("toast")
  const toastMessage = document.getElementById("toastMessage")

  // @ts-expect-error
  toastMessage.textContent = message
  // @ts-expect-error
  toast.classList.add("show")

  setTimeout(() => {
    // @ts-expect-error
    toast.classList.remove("show")
  }, 3000)
}

// 复制全部信息到剪贴板
function copyAllInfo() {
  const debugInfo = collectDebugInfo()
  const jsonString = JSON.stringify(debugInfo, null, 2)

  navigator.clipboard
    .writeText(jsonString)
    .then(() => {
      showToast("调试信息已复制到剪贴板！")
    })
    .catch(err => {
      console.error("复制失败:", err)
      showToast("复制失败，请手动复制")
    })
}

// 初始化页面
function init() {
  const debugInfo = collectDebugInfo()
  createCards(debugInfo)

  // 绑定事件
  // @ts-expect-error
  document.getElementById("refreshBtn").addEventListener("click", () => {
    const debugInfo = collectDebugInfo()
    createCards(debugInfo)
    showToast("调试信息已刷新！")
  })

  // @ts-expect-error
  document.getElementById("exportBtn").addEventListener("click", copyAllInfo)

  // 搜索功能
  // @ts-expect-error
  document.getElementById("searchInput").addEventListener("input", e => {
    // @ts-expect-error
    const searchTerm = e.target.value.toLowerCase()
    const cards = document.querySelectorAll(".card")

    cards.forEach(card => {
      const cardText = card.textContent.toLowerCase()
      if (cardText.includes(searchTerm)) {
        // @ts-expect-error
        card.style.display = "block"
      } else {
        // @ts-expect-error
        card.style.display = "none"
      }
    })
  })
}

// 页面加载完成后初始化
window.addEventListener("load", init)

window.addEventListener("load", () => {
  const navigationEntry = performance.getEntriesByType("navigation")[0]
  console.log(
    "页面加载完成耗时1:",
    navigationEntry.duration,
    document.readyState,
  )

  setTimeout(() => {
    console.log(
      "页面加载完成耗时 after 100ms:",
      navigationEntry.duration,
      document.readyState,
    )
  }, 100)

  setTimeout(() => {
    console.log(
      "页面加载完成耗时 after 1000ms:",
      navigationEntry.duration,
      document.readyState,
    )
  }, 1000)

  setTimeout(() => {
    console.log(
      "页面加载完成耗时 after 3000ms:",
      navigationEntry.duration,
      document.readyState,
    )
  }, 3000)

  requestAnimationFrame(() => {
    console.log(
      "页面加载完成耗时 using requestAnimationFrame:",
      navigationEntry.duration,
      document.readyState,
    )
  })
})

/**
 * @returns {Promise<PerformanceNavigationTiming>}
 */
function getReliableNavigationTiming() {
  return new Promise((resolve, reject) => {
    // 超时时间设置为3秒
    setTimeout(() => {
      reject(new Error("获取 navigation duration 超时"))
    }, 3000)

    const checkNavigationTiming = () => {
      /** @type {PerformanceNavigationTiming | undefined} */
      // @ts-expect-error
      const entry = performance.getEntriesByType("navigation")[0]

      if (entry && entry.loadEventEnd > 0 && entry.duration > 0) {
        resolve(entry)
      } else {
        // 如果数据还没就绪，在下一帧检查
        requestAnimationFrame(checkNavigationTiming)
      }
    }

    window.addEventListener("load", checkNavigationTiming)
  })
}

// 使用方式
getReliableNavigationTiming().then(entry => {
  console.log("可靠的加载时间:", entry.duration)
})
