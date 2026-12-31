const path = require('path')

module.exports = {
  verbose: true,
  // 快应用联盟 hap-toolkit 工程约定：源码位于 src/，签名位于 sign/debug 与 sign/release
  // 手表 Vela 快应用与联盟 rpk 结构一致，直接用默认构建即可
  compiler: {
    // 可选：产物输出目录
    // output: 'dist'
  }
}
