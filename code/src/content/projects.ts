export type Project = {
  slug: string;
  category: "lab";
  title: string;
  eyebrow: string;
  summary: string;
  role: string;
  stack: string[];
  image?: string;
  imageSize?: [number, number];
  imageAlt?: string;
  imageCaption?: string;
  screenshots?: { image: string; alt: string; caption: string }[];
  outcome: string;
  focus: string;
  demoLabel?: string;
  source?: string;
  demo?: string;
  demoNote?: string;
  sections: { title: string; paragraphs: string[]; points?: string[] }[];
  boundary: string;
};

export const labProjects: Project[] = [
  {
    slug: "gpuview",
    category: "lab",
    title: "GPUView",
    eyebrow: "C++17 / 性能可视化",
    summary: "百万级事件时间线、精确选区统计与异步不可变快照，面向高性能桌面可视化研究。",
    role: "作者与维护者",
    stack: ["C++17", "Qt 6", "区间索引", "LOD"],
    image: "/images/gpuview.webp",
    imageSize: [1600, 900],
    imageAlt: "GPUView 实际界面：多轨道教学事件时间线与统计侧栏",
    imageCaption: "GPUView 多轨道时间线与精确选区统计界面",
    source: "https://github.com/STDwang/GPUView",
    outcome: "区间索引 + LOD + 不可变异步快照",
    focus: "桌面图形 / 时间线分析工具",
    sections: [
      {
        title: "从问题到可复现的工具",
        paragraphs: [
          "围绕桌面端性能可视化问题构建一个可阅读、可测量的分析演示工具。当前公开版本包含百万级事件时间线、事件搜索、精确选区统计，以及 PresentMon v1 CSV 的真实帧导入和长帧定位。",
        ],
      },
      {
        title: "核心设计",
        paragraphs: [
          "纯 C++ core 管理紧凑事件结构和每轨道区间索引，Widgets 负责绘制与输入，适配器处理文件格式。后台构建只读快照，使用请求代次、协作取消和待办合并处理快速交互。",
        ],
        points: [
          "QPainter 自绘、屏幕外裁剪、密集视口 LOD；不为每条事件创建 QObject。",
          "shared_ptr<const TraceStore> 快照保证读取期间的数据有效性。",
          "精确统计与视觉聚合分开，避免用显示采样结果计算统计。",
        ],
      },
      {
        title: "基准与范围",
        paragraphs: [
          "使用固定 seed、64 轨道和百万合成事件的 Release 基准中，100 次窄区间查询总耗时中位数从 189.406ms（朴素扫描）降至 2.7329ms（区间索引），两种方式命中数量一致。原始 CSV 与复现方式见仓库 benchmarks/reports/BASELINE.md。",
          "时间线教学轨道为模拟数据；真实数据路径使用 PresentMon v1 指定字段格式，暂未覆盖内核级调用栈分析。",
        ],
      },
    ],
    boundary:
      "教学与工程演示工具，与微软同名 GPUView 无隶属关系，不是完整 GPU Profiler。",
  },
  {
    slug: "real-talk",
    category: "lab",
    title: "real-talk",
    eyebrow: "Agent Skill / 决策防线",
    summary: "证据优先、反迎合的开源立项评估技能：写代码前先盘点本地资产、查重开源与真实数据。",
    role: "作者与维护者",
    stack: ["Python", "Agent Skill", "SKILL.md", "MCP"],
    source: "https://github.com/STDwang/real-talk",
    outcome: "资产盘点 → 开源查重 → 真实数据举证 → 明确判决",
    focus: "AI 工程化 / 反迎合工作流",
    sections: [
      {
        title: "问题：AI 助手太容易顺着想法开工",
        paragraphs: [
          "在用 AI 辅助立项和开发时，最昂贵的浪费往往不是写错几行代码，而是在错误方向上花几天造一个已经有成熟开源替代的轮子。",
          "real-talk 是一套兼容主流 Coding Agent 的开源技能包：在新立项、从头造轮子或付费订阅前强制介入，用证据代替迎合。",
        ],
      },
      {
        title: "工作流设计",
        paragraphs: [
          "先运行零依赖脚本盘点本机已有 CLI、MCP 与技能，再检索成熟开源替代与真实可行性边界，最后输出明确判决（STOP/KILL、REUSE/FORK、PIVOT 或 SMALL BET）并沉淀决策日志。",
        ],
        points: [
          "零依赖脚本盘点本机工具链，避免重复造轮子。",
          "强制联网查证开源替代与可行性边界，拒绝空泛鼓励。",
          "直接放入 Agent skills 目录即可生效。",
        ],
      },
    ],
    boundary: "开源 Agent 技能与提示词工程项目，判决结果仅供辅助参考。",
  },
  {
    slug: "boss-and-company",
    category: "lab",
    title: "BossAndCompany",
    eyebrow: "开源协议 / 跨 AI 协作",
    summary: "跨 AI 平台的个人协作 Agent Skill 与工作协议：沉淀任务快照、交接上下文并隔离公私边界。",
    role: "作者与维护者",
    stack: ["Python", "Agent Skill", "多端协作", "工作流协议"],
    source: "https://github.com/STDwang/BossAndCompany",
    outcome: "多端上下文一致 · 公私档案分离 · 任务快照留痕",
    focus: "跨 Harness 协作 / 工程体系",
    sections: [
      {
        title: "问题：多工具切换时的上下文断层",
        paragraphs: [
          "独立开发者常在多个本地仓库与不同 AI 工具间切换，容易出现项目进度丢失、私有信息误入公开仓库或重复同步文档的问题。",
          "BossAndCompany 定义了一套轻量的协作协议与技能包，让不同 AI 工具围绕同一份任务快照和公私边界协作。",
        ],
      },
      {
        title: "核心边界",
        paragraphs: [
          "通过公开投影与私有档案分离，保证公开主页只展示经确认的项目与链接，而本地路径、凭证与私密档案永远留在本地空间。",
        ],
        points: [
          "统一使用 owner/repo 标识项目，多 checkout 各自追加事件不互踩。",
          "自动化读写与外发默认关闭，严格由确认门禁控制。",
        ],
      },
    ],
    boundary: "个人开源协作协议与工具集，不含任何私密档案或自动化外发凭证。",
  },
  {
    slug: "imageplayer",
    category: "lab",
    title: "ImagePlayer",
    eyebrow: "Qt Quick / 图像工具",
    summary: "多视图对比、图像取反与鸟瞰导航，让图像处理前后的差异直观可见。",
    role: "作者与维护者",
    stack: ["C++11", "Qt Quick / QML", "QImage", "QCustomPlot"],
    image: "/images/imageplayer.webp",
    imageSize: [1600, 900],
    imageAlt: "ImagePlayer 实际界面：双视图对比、图像取反与鸟瞰缩略图",
    imageCaption: "ImagePlayer 双视图对照与鸟瞰图导航界面",
    screenshots: [
      {
        image: "/images/imageplayer-photo.webp",
        alt: "ImagePlayer 双视图显示原图和取反结果，每个视图带鸟瞰缩略图",
        caption: "摄影示例 · 原图与取反结果对照，保留鸟瞰图及像素状态栏。",
      },
    ],
    source: "https://github.com/STDwang/ImagePlayer",
    outcome: "动态布局 → 拖放缩放 → 取反对比 → 像素查看",
    focus: "C++ / QML / 图像交互",
    sections: [
      {
        title: "多视图中的一致交互",
        paragraphs: [
          "基于 C++ / Qt Quick 实现多视图图像查看工具。QML 组织动态布局、拖放和以鼠标位置为中心的缩放；鸟瞰图显示当前视野，底部状态栏实时反馈像素坐标与数值。",
        ],
      },
      {
        title: "底层处理与界面联动",
        paragraphs: [
          "C++ 图像处理经信号槽与 QML 界面联动，提供图像读取、保存、取反和直方图数据，并内置 RAW 8/16 位读取及自动亮度路径。",
        ],
      },
    ],
    boundary: "个人开源图像交互实验项目，非医疗诊断软件。",
  },
];

export const projects = labProjects;
export const projectPath = (p: Project) => `/lab/${p.slug}`;
