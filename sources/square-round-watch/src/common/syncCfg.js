/**
 * v1.7.11：手机端下发的同步/查询间隔（1~5 秒，默认 1 秒）。
 * 手机端通过 sync_config / trip_info 帧携带 syncSec；任一页面收到后更新本内存值并重启轮询。
 * 值为进程级共享，后续切换页面沿用同一间隔，避免各页各自为政。
 */
var curSec = 1

function clampSec(v) {
  var n = Number(v)
  if (isNaN(n)) return 1
  n = Math.round(n)
  if (n < 1) n = 1
  if (n > 5) n = 5
  return n
}

export default {
  sec() {
    return curSec
  },
  ms() {
    return curSec * 1000
  },
  applyMsg(msg) {
    if (!msg || msg.syncSec === undefined || msg.syncSec === null || msg.syncSec === '') {
      return false
    }
    var n = clampSec(msg.syncSec)
    if (n === curSec) return false
    curSec = n
    return true
  }
}
