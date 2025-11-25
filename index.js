// @ts-check
/** @import { ICard } from "./type" */

async function collectDebugInfo() {
  /** @type {null | { duration: -1; domComplete: -1; } | PerformanceNavigationTiming} */
  let navigation = null
  try {
    // const trackedEntry =
    // console.log("导航条目数据:", entry.duration)
    navigation = await getReliableNavigationTiming()
  } catch (err) {
    console.error("无法获取导航性能数据:", err)

    navigation = {
      duration: -1,
      domComplete: -1,
    }
  }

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
      // 使用现代的 PerformanceNavigationTiming 接口替代废弃的performance.timing
      navigation,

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
 * @param {Awaited<ReturnType<typeof collectDebugInfo>>} debugInfo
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
  const navigation = debugInfo.performance.navigation

  if (navigation) {
    // 页面加载时间 - 放宽条件，只要有一个值就显示
    performanceItems.push({
      displayName: "页面加载时间",
      attributeName: "performance.getEntriesByType('navigation')[0].duration",
      value: `${(navigation.duration).toFixed(2)} ms`,
    })

    // DOM完成时间 - 放宽条件
    performanceItems.push({
      displayName: "DOM完成时间",
      attributeName:
        "performance.getEntriesByType('navigation')[0].domComplete",
      value: `${(navigation.domComplete).toFixed(2)} ms`,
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
      labelHTML = `${item.displayName} <span class="attribute-name">${item.attributeName}</span>`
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

/**
 * @typedef {Object} ToastOptions
 * @property {'success' | 'error'} [type] - 消息类型：'success' 或 'error'
 * @property {number} [duration] - 显示时间（毫秒）
 */

/**
 * 显示提示信息
 * @param {string} message
 * @param {ToastOptions} [options] - 提示选项
 */
function showToast(message, { type, duration = 3000 } = {}) {
  const toast = document.getElementById("toast")
  const toastMessage = document.getElementById("toastMessage")
  const toastIcon = document.getElementById("toastIcon")

  // 设置图标
  if (type === "error") {
    // @ts-expect-error
    toastIcon.textContent = "❌"
  } else if (type === "success") {
    // @ts-expect-error
    toastIcon.textContent = "✅"
  } else {
    // @ts-expect-error
    toastIcon.textContent = ""
  }

  // @ts-expect-error
  toastMessage.textContent = message
  // @ts-expect-error
  toast.classList.add("show")

  setTimeout(() => {
    // @ts-expect-error
    toast.classList.remove("show")
  }, duration)
}

// 复制全部信息到剪贴板
async function copyAllInfo() {
  const debugInfo = await collectDebugInfo()
  const jsonString = JSON.stringify(debugInfo, null, 2)

  // 优先使用现代 Clipboard API
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(jsonString)
      showToast("调试信息已复制到剪贴板", { type: "success" })
      return
    } catch (err) {
      console.warn("Clipboard API 失败，尝试备用方法:", err)
    }
  }

  // 备用方法：使用 execCommand
  try {
    const textArea = document.createElement("textarea")
    textArea.value = jsonString
    textArea.style.position = "fixed"
    textArea.style.left = "-999999px"
    textArea.style.top = "-999999px"
    document.body.appendChild(textArea)
    textArea.focus()
    textArea.select()

    const successful = document.execCommand("copy")
    document.body.removeChild(textArea)

    if (successful) {
      showToast("调试信息已复制到剪贴板！", { type: "success" })
    } else {
      throw new Error("execCommand 复制失败")
    }
  } catch (err) {
    console.error("所有复制方法都失败:", err)
    // 显示友好的错误提示，并提供手动复制选项
    // @ts-expect-error
    const errorMessage = err.message || "浏览器不支持自动复制"
    showToast(`复制失败: ${errorMessage}，请手动选择文本复制`, {
      type: "error",
      duration: 5000,
    })

    setTimeout(() => {
      prompt("请自行 `Ctrl + X` 复制以下文本:", jsonString)
    }, 300)
  }
}

async function fillCards() {
  const debugInfo = await collectDebugInfo()

  console.log(
    "[fillCards] performance.navigation:",
    debugInfo.performance.navigation,
  )

  createCards(debugInfo)
}

// 主题切换功能
function toggleTheme() {
  /** @type {HTMLStyleElement} */
  // @ts-expect-error
  const themeStylesheet = document.getElementById("theme-stylesheet")
  const currentTheme = themeStylesheet.getAttribute("href")

  if (currentTheme === "index-colorful.css") {
    // 切换到shadcn主题
    themeStylesheet.setAttribute("href", "index.css")
    localStorage.setItem("theme", "shadcn")
    showToast("已切换到 shadcn 主题", { type: "success" })
  } else {
    // 切换到默认渐变主题
    themeStylesheet.setAttribute("href", "index-colorful.css")
    localStorage.setItem("theme", "colorful")
    showToast("已切换到渐变主题", { type: "success" })
  }
}

// 初始化主题
function initTheme() {
  const savedTheme = localStorage.getItem("theme")
  /** @type {HTMLStyleElement} */
  // @ts-expect-error
  const themeStylesheet = document.getElementById("theme-stylesheet")

  if (savedTheme === "shadcn") {
    themeStylesheet.setAttribute("href", "index.css")
  } else {
    themeStylesheet.setAttribute("href", "index-colorful.css")
  }
}

// 初始化页面
function initCards() {
  fillCards()

  // 绑定事件
  // @ts-expect-error
  document
    .getElementById("themeToggleBtn")
    .addEventListener("click", toggleTheme)

  // @ts-expect-error
  document.getElementById("refreshBtn").addEventListener("click", async () => {
    showToast("调试信息已刷新！", { type: "success" })
    setTimeout(() => {
      window.location.reload()
    }, 300)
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

function main() {
  initTheme()
  // 页面加载完成后初始化
  window.addEventListener("load", initCards)
}

main()

/**
 * 缓存 navigationTimingEntryPromise，避免重复请求。
 * @type {Promise<PerformanceNavigationTiming> | null}
 */
let navigationTimingEntryPromise = null

/**
 * @returns {Promise<PerformanceNavigationTiming>}
 */
function getReliableNavigationTiming() {
  if (navigationTimingEntryPromise) {
    return navigationTimingEntryPromise
  }

  navigationTimingEntryPromise = new Promise((resolve, reject) => {
    let timedOut = false
    // 超时时间设置为3秒
    setTimeout(() => {
      timedOut = true
      reject(new Error("获取 navigation duration 超时"))
    }, 3000)

    const checkNavigationTiming = () => {
      console.log("checkNavigationTiming ...")
      /** @type {PerformanceNavigationTiming | undefined} */
      // @ts-expect-error
      const entry = performance.getEntriesByType("navigation")[0]

      if (entry && entry.loadEventEnd > 0 && entry.duration > 0) {
        resolve(entry)
      } else {
        // 如果数据还没就绪，在下一帧检查
        if (!timedOut) {
          requestAnimationFrame(checkNavigationTiming)
        }
      }
    }

    checkNavigationTiming()
  })

  return navigationTimingEntryPromise
}
