/**
 * v1.8.0：码号卡片数据整形（品牌识别 / 主题色 / 文案拆分）。
 *
 * 手机端下发的原始快照字段（见 MemoryStore / VoiceAssistantHook）：
 *   scene        pickup_drink | pickup_food | delivery | queue | locker | calendar
 *   code         码号（大号码）
 *   label        卡片中部文案（取餐码场景是商品名，其余是"取件码/排队码/寄存柜"）
 *   subtitle     "品牌·门店"（如「顺丰快递·财富广场」）
 *   brandName    品牌名（部分场景为空，需从 subtitle 前段推断）
 *   productNames 商品名数组
 *   actionText   动作按钮文案（已取餐/已取件/已完成）
 *   fp           手机端算好的业务指纹（手表端删除/关闭都按它定位）
 */
import brands from './memBrands'

var PICKUP_SCENES = { pickup_drink: true, pickup_food: true }

/** 关键词匹配品牌；匹配不到返回 null（走场景兜底素材与配色） */
export function findBrand(text) {
  if (!text) return null
  var list = (brands && brands.brands) || []
  for (var i = 0; i < list.length; i++) {
    var keys = list[i].keys || []
    for (var k = 0; k < keys.length; k++) {
      if (text.indexOf(keys[k]) >= 0) return list[i]
    }
  }
  return null
}

/** 本地兜底指纹（手机端未下发 fp 时使用，口径与手机端一致） */
export function fingerprint(item) {
  if (!item) return ''
  if (item.fp) return String(item.fp)
  var products = item.productNames || []
  var joined = []
  for (var i = 0; i < products.length; i++) {
    var p = String(products[i] || '')
    if (p) joined.push(p)
  }
  return [
    String(item.scene || ''),
    String(item.code || ''),
    String(item.label || item.title || ''),
    String(item.subtitle || ''),
    String(item.brandName || ''),
    joined.join(','),
    String(item.actionText || '')
  ].join('|')
}

function defaultAction(scene) {
  if (PICKUP_SCENES[scene]) return '已取餐'
  if (scene === 'delivery' || scene === 'locker') return '已取件'
  if (scene === 'queue') return '已完成'
  if (scene === 'calendar') return '添加日程'
  return '已处理'
}

/** 品类前缀：首页/码号卡副标题统一「取件码 11-5-1178」口径 */
export function scenePrefix(scene) {
  switch (scene) {
    case 'pickup_drink':
    case 'pickup_food':
      return '取餐码'
    case 'delivery':
      return '取件码'
    case 'locker':
      return '寄存柜'
    case 'queue':
      return '排队码'
    case 'calendar':
      return '日程'
    default:
      return '码号'
  }
}

function sceneConfig(scene) {
  var scenes = (brands && brands.scenes) || {}
  return scenes[scene] || scenes.delivery || {
    icon: '/common/mem_v57/icon_delivery.png',
    card: '/common/mem_v57/card_delivery.png',
    cardSm: '/common/mem_v57/cardsm_delivery.png',
    c1: '#2E3440',
    c2: '#14171C'
  }
}

/** 无码号时码号卡默认图标（超级小爱 App 图标） */
export function xiaoaiLogo() {
  return (brands && brands.xiaoai) || '/common/icon.png'
}

/** 行程卡左侧图标：有行程时用发起导航的地图 App 图标 */
export function mapAppLogo(source) {
  var apps = (brands && brands.apps) || {}
  if (source === 'amap' && apps.amap) return apps.amap
  if (source === 'baidu' && apps.baidu) return apps.baidu
  return '/common/icon.png'
}

/**
 * 把一条原始快照整形成码号卡片可直接渲染的结构。
 * 卡片版式（v1.8.5，对齐参考包「票灵阁」真机可用写法）：
 *   渐变卡底 = 烘焙 PNG（card / cardSm）+ 右侧圆形品牌图标
 *   文字列：大号码 → 虚线 → 商品名/品牌 → 门店
 * 号码字号类名由页面按「长度 + 是否展开」自己算（见 memory.ux），
 * 这里只出数据，不出类名，避免页面与工具库两套口径。
 */
export function buildCard(item) {
  var scene = String(item.scene || '')
  var code = String(item.code || '')
  var label = String(item.label || item.title || '')
  var subtitle = String(item.subtitle || '')
  var brandName = String(item.brandName || '')
  var products = item.productNames || []

  // subtitle 形如「品牌·门店」：前段是品牌，后段是门店
  var brandText = brandName
  var store = ''
  var dot = subtitle.indexOf('·')
  if (dot >= 0) {
    if (!brandText) brandText = subtitle.substring(0, dot)
    store = subtitle.substring(dot + 1)
  } else if (!brandText) {
    brandText = subtitle
  }

  var brand = findBrand(brandText) || findBrand(subtitle) || findBrand(label)
  var cfg = sceneConfig(scene)
  var fixed = (brands && brands.fixed && brands.fixed[scene]) || null

  var c1 = fixed ? fixed[0] : (brand ? brand.c1 : cfg.c1)
  var c2 = fixed ? fixed[1] : (brand ? brand.c2 : cfg.c2)
  var brandIcon = (brand && brand.icon) ? brand.icon : ''
  var sceneIcon = cfg.icon
  // 1.8.15：场景彩色 LOGO（主页入口图标用；寄存柜/排队等素材包自带彩色小图）
  var sceneLogo = cfg.logo || ''
  // 左侧写实插画：1.8.16 优先单品品类图（按品牌隔离匹配中文名）；
  // 无品类图回落品牌通用实杯 → 品牌圆标 → 场景 large / 场景圆标。
  // 1.8.17：品类表为 [名, 路径] 数组（中文不能做对象键，编译后裸标识符会炸手表引擎）
  var prodList = (brands && brands.products && brand && brands.products[brand.id]) || null
  var pname = (products.length > 0) ? String(products[0] || '').replace(/\s+/g, '') : ''
  var productArt = ''
  if (prodList && pname) {
    for (var pi = 0; pi < prodList.length; pi++) {
      if (prodList[pi][0] === pname) { productArt = prodList[pi][1]; break }
    }
  }
  var art = productArt || (brand && brand.art) || (brand && brand.icon) || cfg.art || sceneIcon
  var cardSrc = (brand && brand.card) ? brand.card : cfg.card
  var cardSmSrc = (brand && brand.cardSm) ? brand.cardSm : cfg.cardSm

  // 取餐类：首行显示商品名（参考模板「冰鲜柠檬水 / 万盛自如广场店」）
  // 其余：首行显示品牌（参考模板「顺丰快递 / 财富广场」）
  var line1 = ''
  if (PICKUP_SCENES[scene] && products.length > 0 && String(products[0] || '')) {
    line1 = String(products[0])
  } else if (brandText) {
    line1 = brandText
  } else {
    line1 = label
  }
  var line2 = store || subtitle

  return {
    fp: fingerprint(item),
    code: code,
    scene: scene,
    sceneLabel: String(item.sceneLabel || ''),
    prefix: scenePrefix(scene),
    line1: line1,
    line2: line2,
    icon: sceneIcon,
    sceneIcon: sceneIcon,
    art: art,
    brandIcon: brandIcon,
    sceneLogo: sceneLogo,
    homeLogo: cfg.homeLogo || '',
    cardSrc: cardSrc,
    cardSmSrc: cardSmSrc,
    c1: c1,
    c2: c2,
    actionText: String(item.actionText || '') || defaultAction(scene),
    updatedAt: String(item.updatedAt || '')
  }
}

/** 列表整形（新 → 旧顺序由手机端保证） */
export function buildCards(items) {
  var out = []
  if (!items || !items.length) return out
  for (var i = 0; i < items.length; i++) {
    var item = items[i]
    if (!item) continue
    if (!String(item.code || '')) continue
    out.push(buildCard(item))
  }
  return out
}

// ─────────────────────────── 列表增删（纯函数） ───────────────────────────

/** 取列表帧里的 items；单条帧（memory_info）包成单元素数组 */
export function itemsOfFrame(msg) {
  if (!msg) return []
  if (msg.type === 'memory_list') {
    var arr = msg.items || []
    return arr.length ? arr : []
  }
  if (msg.type === 'memory_info') {
    return String(msg.code || '') ? [msg] : []
  }
  return []
}

export function indexOfFp(items, fp) {
  if (!items || !fp) return -1
  for (var i = 0; i < items.length; i++) {
    if (fingerprint(items[i]) === fp) return i
  }
  return -1
}

/** 按指纹去重插入：新指纹排最前，已存在则原地替换（保持顺序） */
export function upsert(items, item) {
  var list = (items || []).slice()
  if (!item || !String(item.code || '')) return list
  var fp = fingerprint(item)
  var at = indexOfFp(list, fp)
  if (at >= 0) {
    list[at] = item
    return list
  }
  list.unshift(item)
  return list
}

export function removeByFp(items, fp) {
  var list = []
  for (var i = 0; i < (items || []).length; i++) {
    if (fingerprint(items[i]) === fp) continue
    list.push(items[i])
  }
  return list
}

export function removeByCode(items, code, scene) {
  var list = []
  var hit = false
  for (var i = 0; i < (items || []).length; i++) {
    var item = items[i]
    var same = String(item.code || '') === String(code || '')
      && (!scene || String(item.scene || '') === String(scene))
    if (same && !hit) {
      hit = true
      continue
    }
    list.push(item)
  }
  return list
}

export function fpsOf(items) {
  var out = {}
  for (var i = 0; i < (items || []).length; i++) {
    out[fingerprint(items[i])] = true
  }
  return out
}

// ─────────────────────────── 已知指纹（跨页面共享） ───────────────────────────
// 三个页面共用同一个 JS global：谁先见到某条码号都记一笔，
// 避免用户从码号页返回首页后，同一条码号又被当成"新码号"再次弹页。

export function knownMap() {
  try {
    if (typeof global !== 'undefined') {
      if (!global.__memKnown) global.__memKnown = {}
      return global.__memKnown
    }
  } catch (e) {}
  return {}
}

export function isKnown(fp) {
  if (!fp) return false
  return !!knownMap()[fp]
}

export function markKnown(fp) {
  if (!fp) return
  knownMap()[fp] = true
}

/** 当前可见页（只有可见页才允许落盘，避免后台旧页面覆盖新数据） */
export function isCurrentPage(uri) {
  try {
    if (typeof global !== 'undefined') {
      var cur = global.__currentPage || ''
      // 还没有任何页面 onShow 过（App 刚启动、onInit 阶段）：视为可见，允许落盘
      return cur === '' || cur === uri
    }
  } catch (e) {}
  return true
}

// 页面统一用 `import mem from '../../common/memUtil'`（默认导入）。
// 本文件此前只有具名导出、没有 default，编译后 _memUtil.default 为 undefined，
// 页面 data 里调用 mem.xiaoaiLogo() 直接抛错 —— 这就是 1.8.0 首版打开黑屏的根因。
export default {
  findBrand: findBrand,
  fingerprint: fingerprint,
  xiaoaiLogo: xiaoaiLogo,
  mapAppLogo: mapAppLogo,
  scenePrefix: scenePrefix,
  buildCard: buildCard,
  buildCards: buildCards,
  itemsOfFrame: itemsOfFrame,
  indexOfFp: indexOfFp,
  upsert: upsert,
  removeByFp: removeByFp,
  removeByCode: removeByCode,
  fpsOf: fpsOf,
  knownMap: knownMap,
  isKnown: isKnown,
  markKnown: markKnown,
  isCurrentPage: isCurrentPage
}

