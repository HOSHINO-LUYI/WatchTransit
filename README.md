# WatchTransit 手表 / 手环端快应用

HyperTransit 的手表、手环端 Vela 快应用仓库，独立于手机端仓库 [HyperTransitIsland](https://github.com/HOSHINO-LUYI/HyperTransitIsland)。本仓库按设备形态分目录存放 **RPK 安装包** 与 **对应版本源码**。

## 目录结构

```
packages/
  standard-band/          # 标准版手环（小米手环 10 / 11）
  square-round-watch/     # 方屏环表（REDMI Watch 6）
sources/
  standard-band/          # 标准版手环 1.8.54 源码
  square-round-watch/     # 方屏环表 1.8.52 源码
```

## 安装包

| 分类 | 适用设备 | 版本 | versionCode | 文件 |
| --- | --- | --- | --- | --- |
| 标准版手环 | 小米手环 10 / 11 | 1.8.54 | 54 | `packages/standard-band/BandTransit.标准版手环通用包.1.8.54.rpk` |
| 方屏环表 | REDMI Watch 6 | 1.8.52 | 78 | `packages/square-round-watch/WatchTransit方屏环表通用包.1.8.52.rpk` |

SHA-256：

- `BandTransit.标准版手环通用包.1.8.54.rpk`：`4558e50ab4aceda49dc64d427d09a4d1c99b210d0c7856e2bf3698ff4b0eef8c`
- `WatchTransit方屏环表通用包.1.8.52.rpk`：`21cf8a43d0abe87f2451f0c8cbb8fb648cac8255b9e67b2f623cf25331b879a8`

> 两个包分别对应独立基线、独立版本号与独立设备档位，请勿混装。

### 安装

1. 使用支持 Vela 快应用的安装方式（如小米运动健康 / 快应用调试工具）连接手环或手表。
2. 按设备类型选择对应目录下的 `.rpk` 包安装即可。
3. 首次使用需在手机端 HyperTransit 中完成互联权限与通知授权，并保持手机端与手表端互联。

## 源码说明

- `sources/standard-band/`：小米手环 10 / 11（跑道屏）1.8.54 源码，包含开发者卡片、高清头像与手环行程页面适配。
- `sources/square-round-watch/`：REDMI Watch 6（方屏环表）1.8.52 源码，包含高铁空态火车图标、开发者卡片仓库地址单行放大排版等最新改动。
- 每个源码目录内已包含对应 `manifest.json`、`common/profile.js`（设备档位固定）与 `package.json` / `hap.config.js`，使用官方 `aiot-toolkit` 可直接构建；重新签名请替换为自己的证书目录。

## 相关仓库

- 手机端（LSPosed 模块）：https://github.com/HOSHINO-LUYI/HyperTransitIsland
- 作者：往不忆（HOSHINO-LUYI）
