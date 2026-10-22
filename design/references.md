# 设计参考与素材来源

## 2026-10-22 · 用户实际截图

商业案例的官网背景图已由用户提供的轨道交通、复杂拾取、排放及 TESS MESO 截图替换，ImagePlayer 增加玩偶、摄影和网上示例示例影像三张运行画面。保留原水印，仅裁切、遮盖路径/附带文字并转 WebP；未生成或改写软件输出。对应关系、复现脚本与使用边界见 [本轮素材说明](../docs/08-module-screenshots.md)。以下为历史素材记录。

日期：2026-10-21。

| 来源 | 使用方式 |
| --- | --- |
| [Dribbble Stealth Mode](https://dribbble.com/shots/27640312--Stealth-Mode-Backend-Developer-Portfolio) | 深色层级与架构优先的信息组织参考；未下载或嵌入该设计图片 |
| [Awwwards Giats Portfolio](https://www.awwwards.com/sites/https-giats-me) | 项目详情、首屏和页面衔接的方向参考；未复用代码或素材 |
| [MotionSites](https://motionsites.ai/) | 局部入场与悬停效果的参考目录；本阶段无动效代码，不复制模板 |
| [Godly](https://godly.website/) | 当前跳转 recent.design；作为补充目录，本稿未嵌入其资产 |
| [GPUView timeline](https://github.com/STDwang/GPUView/blob/main/assets/screenshots/timeline.png) | 本人公开项目实际截图；保存原图，SVG 中裁切展示 |
| [Dreamscape 实机截图](https://dreamscape-cat.app.workbuddy.host/screenshots/latest_ingame.png) | 本人 README 引用的实际截图；保存原图，SVG 中裁切展示 |

首屏道路、车辆、检查点、轨道站点、图层和微中观示意均为本项目重新绘制，不是公司软件运行截图。代码、模型或图形资料的私有副本不作为公开素材。图片原始文件保存在 `design/assets/`，SVG 内嵌原图以支持独立打开。

字体使用本机 Microsoft YaHei 与 Consolas，仅用于渲染，不复制或分发字体文件。正式网页采用系统字体栈。

## 2026-10-21 · 本轮 UI 修订

- [lovelyyoshino](https://lovelyyoshino.github.io/index.html)：参考身份聚焦、终端式个人简介、作品大图、项目标签与悬停反馈；不复制代码、头像、项目画面、履历或量化指标。本站保留深色青绿工程视觉，不加入阻塞阅读的开机动画、技能百分比、自动轮播或远程粒子脚本。
- [济达交通软件特色](https://www.jidatraffic.com/features)：引用下列公开画面，只作为参与研发的产品上下文。官网画面不能证明个人独立完成整套产品或画面对应模块；所有卡片和详情都显示图注、来源及个人贡献边界。

| 本地文件 | 原始资源 | 展示方式 |
| --- | --- | --- |
| `code/public/images/tessng-editor.webp` | `https://www.jidatraffic.com/assets/features2-Ci3pNOSS.png` | 官网公开三维窗口；缩放、WebP 压缩。首屏及图层案例背景，不冒充图层功能截图 |
| `code/public/images/tessng-network.webp` | `https://www.jidatraffic.com/assets/features3-B4Aztl3V.png` | 官网公开二维路网；缩放、WebP 压缩。轨道案例背景，不冒充轨道模块截图 |
| `code/public/images/tessng-analysis.webp` | `https://www.jidatraffic.com/assets/swiper3-vFt0OLFr.jpg` | 官网公开路网热力图；WebP 压缩。协同案例背景，不冒充 TESS MESO 实机或个人测量结果 |
| `code/public/images/mistloop.webp` | `https://stdwang.github.io/mistloop/` | 浏览器实际打开 Demo、点击“进入林子”后截图；不作亮度增强或概念替换，仅转 WebP。经过代理，未验收完整玩法 |

图片采集于 2026-10-21。济达素材版权归原权利人，公开访问不等于开源许可或取得公司背书；不将其作为可自由复用的素材分发。若不适宜继续展示，可按内容文件中的路径替换，不影响正文或原创结构图。官方旧文档中查阅的低分辨率界面、报错示例未用于网站，也未纳入公开源码。
