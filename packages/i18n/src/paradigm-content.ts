import type { Locale } from './index.js';

export type ParadigmId =
  | 'first-principles'
  | 'root-cause'
  | 'pyramid-scqa'
  | 'four-quadrant'
  | 'decision-matrix'
  | 'six-hats'
  | 'double-diamond'
  | 'lean-canvas'
  | 'retrospective'
  | 'research-synthesis';

export type ParadigmMode = 'example' | 'blank';

export interface CardContent {
  title: string;
  body?: string;
  bullets?: string[];
}

export interface MindmapContent {
  text: string;
  children?: MindmapContent[];
}

export interface BookmarkContent {
  url: string;
  title: string;
  description: string;
}

export interface ParadigmContentBundle {
  'first-principles': {
    frames: [string, string, string, string];
    cards: [CardContent, CardContent, CardContent, CardContent];
    links: [string, string, string];
  };
  'root-cause': {
    leftFrame: string;
    leftCard: CardContent;
    mindmap: MindmapContent;
    rightFrame: string;
    shortTerm: CardContent;
    longTerm: CardContent;
    links: [string, string];
  };
  'pyramid-scqa': {
    topFrame: string;
    scqa: [CardContent, CardContent, CardContent, CardContent];
    mindmap: MindmapContent;
    evidenceFrame: string;
    evidenceCard: CardContent;
    links: [string, string];
  };
  'four-quadrant': {
    quadrantFrames: [string, string, string, string];
    quadrantCards: [CardContent, CardContent, CardContent, CardContent];
    decisionFrame: string;
    attackCard: CardContent;
    defendCard: CardContent;
    links: [string, string];
  };
  'decision-matrix': {
    goalFrame: string;
    goalCard: CardContent;
    optionFrames: [string, string, string];
    optionCards: [CardContent, CardContent, CardContent];
    verdictFrame: string;
    verdictCard: CardContent;
    links: [string, string];
  };
  'six-hats': {
    topicFrame: string;
    topicCard: CardContent;
    hatFrames: [string, string, string, string, string, string];
    hatCards: [
      CardContent,
      CardContent,
      CardContent,
      CardContent,
      CardContent,
      CardContent,
    ];
    links: [string, string];
  };
  'double-diamond': {
    discoverFrame: string;
    discoverCard: CardContent;
    defineFrame: string;
    defineCard: CardContent;
    mindmap: MindmapContent;
    protoFrameTitle: string;
    protoHtml: {
      badge: string;
      heading: string;
      sub: string;
      taskPlaceholder: string;
      startBtn: string;
      pauseBtn: string;
      resetBtn: string;
      doneLabel: string;
      presetTask: string;
    };
    links: [string, string, string];
  };
  'lean-canvas': {
    frames: {
      problem: string;
      solution: string;
      metrics: string;
      uvp: string;
      unfair: string;
      channels: string;
      segments: string;
      cost: string;
      revenue: string;
    };
    cards: {
      problem: CardContent;
      solution: CardContent;
      metrics: CardContent;
      uvp: CardContent;
      unfair: CardContent;
      channels: CardContent;
      segments: CardContent;
      cost: CardContent;
      revenue: CardContent;
    };
  };
  retrospective: {
    frames: [string, string, string, string];
    cards: [CardContent, CardContent, CardContent, CardContent];
    links: [string, string, string];
  };
  'research-synthesis': {
    questionFrame: string;
    questionCard: CardContent;
    sourcesFrame: string;
    bookmarks: [BookmarkContent, BookmarkContent, BookmarkContent];
    synthesisFrame: string;
    consensusCard: CardContent;
    tradeoffCard: CardContent;
    insightFrame: string;
    insightCard: CardContent;
    links: [string, string, string];
  };
}

const ZH_EXAMPLE: ParadigmContentBundle = {
  'first-principles': {
    frames: [
      '01 · 问题定义',
      '02 · 剥离惯性假设',
      '03 · 底层客观事实',
      '04 · 重新组合方案',
    ],
    cards: [
      {
        title: '重构团队周会与协作同步',
        body: '当前 12 人研发团队每周花费 90 分钟开全员周会，信息密度低、打断深度工作，但跨模块卡点依然暴露很晚。',
        bullets: [
          '核心目标：让阻塞在 24 小时内暴露，同时将同步会议耗时降到 20 分钟以内',
          '限制条件：团队分布在两个时区，核心开发需要整块专注时间',
        ],
      },
      {
        title: '质疑习以为常的默认前提',
        body: '把「一直以来都这么做」的假设逐条拆开检验：',
        bullets: [
          '假设 A：每个人都必须口头汇报进度 → 其实 80% 是单向播报，文字更高效',
          '假设 B：必须每周固定 1 小时全员在场 → 多数议题只涉及 2~3 人',
          '假设 C：不开会大家就不知道全局 → 真正缺的是实时可见的看板与异常预警',
        ],
      },
      {
        title: '不可再分的基本事实',
        body: '剥离表象后，协作同步只依赖 3 个物理约束：',
        bullets: [
          '事实 1：人的同步注意力极度稀缺，12 人 × 1 小时 = 12 人时机会成本',
          '事实 2：状态同步适合异步书面化（可检索、可跳读），只有争议与拍板需要高带宽实时对话',
          '事实 3：风险暴露速度取决于反馈周期，而非单次会议时长',
        ],
      },
      {
        title: '从零重构的轻量同步机制',
        body: '基于底层事实重新组装流程：',
        bullets: [
          '异步状态流：每周一早 10:00 前，每人 3 行结构化更新（完成 / 本周焦点 / 阻塞）',
          '20 分钟阻塞拆弹会：仅讨论标注「需拍板/阻塞」的条目，无阻塞直接取消',
          '验证指标：4 周后复盘会议时长（目标 -75%）与卡点平均解决时间',
        ],
      },
    ],
    links: ['拆解假设', '还原事实', '重新组合'],
  },
  'root-cause': {
    leftFrame: '表象问题 & 5 Whys 逐层追问',
    leftCard: {
      title: '现象：新用户次日留存下降 18%',
      body: '上周发布 v2.3 引导改版后，新注册用户次日回访率从 34% 降至 27.8%。',
      bullets: [
        'Why 1：为何不回访？→ 62% 的用户首次打开后未创建任何内容即离开',
        'Why 2：为何没创建内容？→ 空白画布让新用户不知道第一步能做什么',
        'Why 3：为何进入空白画布？→ 新手引导强制走完 5 步弹窗，41% 中途跳过',
        'Why 4：为何设计 5 步弹窗？→ 团队想一次性展示全部高级功能',
        'Why 5（根因）：把「功能宣讲」当成了「首分钟价值交付」，缺少开箱即用的场景模板',
      ],
    },
    mindmap: {
      text: '多维度归因（鱼骨）',
      children: [
        {
          text: '产品与首次体验',
          children: [
            { text: '空画布冷启动门槛高' },
            { text: '5 步新手弹窗打断操作' },
          ],
        },
        {
          text: '技术与性能',
          children: [
            { text: '首屏资源包增长 380KB' },
            { text: '弱网下字体加载闪烁' },
          ],
        },
        {
          text: '渠道与用户预期',
          children: [
            { text: '新投放渠道偏非设计人群' },
            { text: '落地页承诺与首屏不一致' },
          ],
        },
        {
          text: '数据与埋点',
          children: [
            { text: '缺少首分钟核心动作漏斗' },
            { text: '未区分移动端与桌面端留存' },
          ],
        },
      ],
    },
    rightFrame: '改进对策：短期止血 vs 长期治本',
    shortTerm: {
      title: '短期止血（48 小时内上线）',
      bullets: [
        '下线 5 步强制弹窗，改为可点击体验的「场景参考画板」',
        '压缩首屏非关键 chunk，恢复 1.5s 内可交互',
      ],
    },
    longTerm: {
      title: '长期治本（本季度建设）',
      bullets: [
        '建立「首分钟激活率（创建/编辑 ≥1 节点）」作为北极星守护指标',
        '内置高频思考范式模板库，并将新功能改为按需渐进式暴露',
      ],
    },
    links: ['多维拆解', '沉淀对策'],
  },
  'pyramid-scqa': {
    topFrame: 'SCQA 开篇定调（情境 · 冲突 · 疑问 · 答案）',
    scqa: [
      {
        title: 'S · 情境（Situation）',
        body: '团队目前同时在文档、白板、IM 与本地笔记中沉淀产品方案和架构设计。',
      },
      {
        title: 'C · 冲突（Complication）',
        body: '信息分散在 4 个工具中，AI 助手无法读取图形化结构，导致每次写 PRD 或复盘都要人工重复搬运。',
      },
      {
        title: 'Q · 疑问（Question）',
        body: '如何在不牺牲可视化发散体验的前提下，让思考资产天然可被人类和 AI 双重消费？',
      },
      {
        title: 'A · 核心答案（Answer）',
        body: '采用「本地优先双态思考白板」：画布与结构化 Markdown/JSON 实时双向同步，1 份投入 3 种产出。',
      },
    ],
    mindmap: {
      text: '核心结论：双态白板统一思考与文档',
      children: [
        {
          text: '1. 降低信息切换成本',
          children: [
            { text: '发散用无限画布，汇报切线性文档' },
            { text: '减少 60% 跨工具整理时间' },
          ],
        },
        {
          text: '2. 天然适配 AI 工作流',
          children: [
            { text: '实时导出节点与连线语义图 JSON' },
            { text: '一键生成 Markdown 提纲喂给 Agent' },
          ],
        },
        {
          text: '3. 数据安全与可控性',
          children: [
            { text: '本地 IndexedDB 优先，离线可用' },
            { text: '零敏感数据强制上传第三方云端' },
          ],
        },
      ],
    },
    evidenceFrame: '核心论据与量化数据支撑',
    evidenceCard: {
      title: '试点数据与 ROI 测算',
      body: '在 2 个核心项目组试运行 3 周后的对比观察：',
      bullets: [
        '方案评审准备耗时：平均从 4.5 小时降至 1.8 小时（-60%）',
        'AI 辅助生成代码/原型准确度：提供语义图后首轮可用率提升 2.1×',
        '迁移成本：纯静态 Web 部署，零后端运维负担，2 周内可完成全组铺开',
        '下一步决策请求：批准 Q2 投入 1 人月补齐团队导出与模板规范',
      ],
    },
    links: ['展开 MECE 论据', '数据验证'],
  },
  'four-quadrant': {
    quadrantFrames: [
      'S · 内部优势（Strengths）',
      'W · 内部劣势（Weaknesses）',
      'O · 外部机会（Opportunities）',
      'T · 外部威胁（Threats）',
    ],
    quadrantCards: [
      {
        title: '差异化壁垒',
        bullets: [
          '本地优先、极速响应，5,000 节点仍保持 60 FPS 流畅体验',
          '原生支持「画布 + 脑图 + 沙箱 HTML 原型 + AI 语义大纲」一体化',
          '极简 Studio 视觉与零账号门槛，打开链接即可思考',
        ],
      },
      {
        title: '当前短板',
        bullets: [
          '暂缺多人实时云端协作与团队权限体系',
          '移动端触控手势与小屏编辑体验尚待专项打磨',
          '品牌初期知名度低，缺少社区模板生态沉淀',
        ],
      },
      {
        title: '市场顺风',
        bullets: [
          'AI Agent 爆发，用户迫切需要「能直接喂给 AI 的可视化思考工具」',
          '越来越多独立开发者与隐私敏感团队偏好本地优先工具',
          '静态边缘部署成本几乎为零，适合开源 + 轻量专业版模式',
        ],
      },
      {
        title: '外部风险',
        bullets: [
          '大型白板巨头（Miro / FigJam）持续叠加 AI 能力，抢占团队入口',
          '纯本地存储在跨设备同步体验上容易引发用户数据丢失担忧',
          '浏览器 IndexedDB 在极端清理缓存场景下需提醒导出备份',
        ],
      },
    ],
    decisionFrame: '战略组合与行动拍板（SO / WT）',
    attackCard: {
      title: 'SO 进攻策略（用优势抓住机会）',
      bullets: [
        '死磕「个人深度思考 + AI 语义协作」细分场景，不做重型大而全团队管理',
        '打造 10+ 开箱即用思考范式画板与一键导出 Prompt/Markdown 体验',
      ],
    },
    defendCard: {
      title: 'WT 防守策略（补齐关键底线）',
      bullets: [
        '尽快提供一键打包导入/导出（本地文件备份），消除数据安全焦虑',
        '后续通过可选 Git / WebDAV / 自建同步层解决跨设备诉求，避免重运维',
      ],
    },
    links: ['放大优势', '规避风险'],
  },
  'decision-matrix': {
    goalFrame: '决策背景、目标与硬性约束',
    goalCard: {
      title: '架构选型：本地优先白板的持久化与同步方案',
      body: '目标：为无限画布选择底层存储与未来多端同步技术路线。硬性约束：1）首屏离线秒开；2）支持撤销/重做与未来多人协作平滑演进；3）静态部署，零强制后端。',
    },
    optionFrames: [
      '方案 A · REST + 云端库',
      '方案 B · Yjs + IndexedDB ★',
      '方案 C · SQLite WASM',
    ],
    optionCards: [
      {
        title: '传统云端 CRUD 架构',
        bullets: [
          '优势：服务端查询与权限控制最成熟，团队最熟悉',
          '风险：强依赖网络与后端服务，离线编辑冲突难处理',
          '成本：需维护数据库、鉴权与 API 服务，违背零后端约束',
        ],
      },
      {
        title: '本地优先 CRDT 架构',
        bullets: [
          '优势：天然离线读写、毫秒级响应、无冲突合并、天然支持增量历史',
          '风险：全量日志随时间膨胀，需要定期快照压缩（GC）',
          '成本：客户端零运维，未来接入 WebSocket / Sync Provider 即可扩展协作',
        ],
      },
      {
        title: '浏览器关系型数据库方案',
        bullets: [
          '优势：复杂 SQL 检索与结构化统计极强',
          '风险：WASM 包体积大（~1MB+），细粒度画布节点并发合并需自研',
          '成本：与现有编辑器数据模型割裂，双向同步胶水代码重',
        ],
      },
    ],
    verdictFrame: '最终拍板、权衡取舍与回滚条件',
    verdictCard: {
      title: '拍板结论：采用方案 B（Yjs CRDT + IndexedDB）',
      body: '方案 B 唯一同时满足「零后端静态部署」「毫秒级离线体验」和「未来无缝升级多人协作」三项核心要求。我们主动接受「客户端存储体积监控」这一可控代价。',
      bullets: [
        '落地动作：封装 ThinkBoardWorkspace 隔离存储细节，并提供 JSON/Markdown 随时导出',
        '回滚/演进触发条件：当单白板长期历史体积超过 20MB 时，启用 Yjs state-vector 压缩快照',
      ],
    },
    links: ['胜出采用', '暂不采用'],
  },
  'six-hats': {
    topicFrame: '中心议题：是否上线「AI 一键整理凌乱画布」功能？',
    topicCard: {
      title: '评估想法：AI 自动聚类与重排画布节点',
      body: '用户头脑风暴结束后画布往往杂乱无章，点击按钮由 AI 读取语义图，自动按主题创建 Frame 分区、归类卡片并补全逻辑连线。',
    },
    hatFrames: [
      '⚪ 白帽 · 客观事实与数据',
      '🔴 红帽 · 直觉与情绪感受',
      '⚫ 黑帽 · 风险与潜在漏洞',
      '🟡 黄帽 · 价值亮点与收益',
      '🟢 绿帽 · 创意变体与替代方案',
      '🔵 蓝帽 · 统筹总结与下一步',
    ],
    hatCards: [
      {
        title: '已有条件与已知数据',
        bullets: [
          'ThinkBoard 已有实时语义图 JSON 与节点坐标信息',
          '单次整理 30 个节点约消耗 2K tokens，响应耗时 3~5 秒',
          '用户调研中「头脑风暴后懒得手动排版」排在痛点第 2 位',
        ],
      },
      {
        title: '第一直觉与用户心理',
        bullets: [
          '兴奋点：凌乱画布瞬间变整齐的「魔法时刻」极具传播力',
          '不安感：如果 AI 擅自打乱我精心摆好的空间记忆，会非常恼火',
        ],
      },
      {
        title: '可能失败的地方',
        bullets: [
          '破坏用户空间位置记忆，一旦分类不准反而增加返工成本',
          '纯前端静态站点没有托管 API Key，需要处理用户自带 Key / 本地模型问题',
          '节点超过 200 个时可能超出上下文或产生排版重叠',
        ],
      },
      {
        title: '正向收益与长期价值',
        bullets: [
          '把「发散记录」与「结构收敛」彻底打通，强化 AI 友好白板定位',
          '整理后的画布转成 Markdown / 文档质量显著提升',
        ],
      },
      {
        title: '更聪明的替代设计',
        bullets: [
          '绝不覆盖原画布！改为在右侧新建「AI 整理视图」或支持一键 Ctrl+Z 无损回退',
          '先做「仅高亮建议分组 / 复制整理 Prompt」零门槛 MVP，再接 API 直连',
        ],
      },
      {
        title: '决策收敛与行动节奏',
        bullets: [
          '结论：值得做，但必须坚持「非破坏性 + 一键撤销」红线',
          'Phase 1：支持一键复制结构化整理 Prompt；Phase 2：接入 BYOK 流式布局预览',
        ],
      },
    ],
    links: ['客观输入', '收敛决策'],
  },
  'double-diamond': {
    discoverFrame: '① 发现 Discover · 痛点',
    discoverCard: {
      title: '用户访谈中的真实吐槽',
      body: '访谈 8 位远程开发者与创作者关于日常专注工具的体验：',
      bullets: [
        '「手机上的番茄钟一拿起来就顺手刷消息，反而更分心」',
        '「市面工具功能太重，我只想写下眼前这 1 件事，立刻开始 25 分钟倒计时」',
        '「中断后没有记录感，一天结束不知道自己到底完成了几段深度工作」',
      ],
    },
    defineFrame: '② 定义 Define · 核心需求',
    defineCard: {
      title: '聚焦唯一核心问题（HMW）',
      body: 'How Might We：如何打造一个「零跳转、单任务锁定、3 秒内启动」的桌面微专注器？',
      bullets: [
        '必须有：当前唯一任务输入框 + 25 分钟可视化倒计时 + 已完成番茄计数',
        '坚决不做：登录注册、复杂日历排期、社区排行榜',
        '成功标准：打开后 3 秒内即可点下「开始专注」',
      ],
    },
    mindmap: {
      text: '③ 构思 Develop',
      children: [
        {
          text: '交互形态',
          children: [
            { text: '单卡片极简计时器' },
            { text: '一键开始/暂停' },
          ],
        },
        {
          text: '正向反馈',
          children: [
            { text: '柔和进度条' },
            { text: '今日次数累加' },
          ],
        },
        {
          text: '验证方式',
          children: [
            { text: 'HTML 沙箱原型' },
            { text: '实时迭代文案' },
          ],
        },
      ],
    },
    protoFrameTitle: '④ 交付 Deliver · 专注器原型',
    protoHtml: {
      badge: '● 双钻原型 · 可直接点击体验',
      heading: '极简专注计时器',
      sub: '写下当前唯一要推进的事，进入 25 分钟无干扰心流。',
      taskPlaceholder: '例如：完成首页性能瓶颈分析报告...',
      startBtn: '开始专注',
      pauseBtn: '暂停',
      resetBtn: '重置',
      doneLabel: '今日已完成专注轮次',
      presetTask: '梳理双钻设计核心需求与交互原型',
    },
    links: ['收敛定义', '发散方案', '原型验证'],
  },
  'lean-canvas': {
    frames: {
      problem: '1. 核心痛点（Problem）',
      solution: '4. 解决方案（Solution）',
      metrics: '8. 关键指标（Key Metrics）',
      uvp: '3. 独特价值主张（UVP）',
      unfair: '9. 竞争壁垒（Moat）',
      channels: '5. 获客渠道（Channels）',
      segments: '2. 目标用户（Segments）',
      cost: '7. 成本结构（Cost Structure）',
      revenue: '6. 收入来源（Revenue Streams）',
    },
    cards: {
      problem: {
        title: '求职者面试准备痛点',
        bullets: [
          '刷题很多但一到真实追问就紧张卡壳，缺乏真实口头演练',
          '找资深同行模拟面试成本高（¥300+/小时）且难以约时间',
          '面完复盘靠回忆，不知道表达逻辑和深度差在哪里',
        ],
      },
      solution: {
        title: 'MVP 核心能力',
        bullets: [
          '上传简历 + 目标 JD，10 秒生成定制化深度追问面试官',
          '实时语音对练 + 逐题生成 STAR 表达改进建议',
        ],
      },
      metrics: {
        title: '核心北极星与漏斗',
        bullets: [
          '周活完成 ≥2 场完整模拟面试的用户数',
          '首次体验 → 付费解锁专项题库转化率（目标 >8%）',
        ],
      },
      uvp: {
        title: '一句话价值主张',
        body: '随时可约的「大厂面试官级」AI 语音陪练——不只是出题，而是像真实二面一样层层追问你的项目细节，并给出逐句复盘报告。',
        bullets: [
          '核心类比：面试领域的「私教级飞行模拟器」',
          '最危险假设：用户是否愿意为「追问深度与复盘质量」付费？',
        ],
      },
      unfair: {
        title: '长期护城河',
        bullets: [
          '按岗位/职级打磨的真实追问决策树与评分 rubric',
          '匿名脱敏高频真题库与个人薄弱点成长档案',
        ],
      },
      channels: {
        title: '首批冷启动渠道',
        bullets: [
          '小红书 / 即刻 / GitHub 分享「真实追问复盘案例」',
          '免费开放「1 次简历深挖体验」引导口碑裂变',
        ],
      },
      segments: {
        title: '精准早期采用者',
        bullets: [
          '3~7 年经验、正在冲刺中高阶岗位的研发/产品求职者',
          '春招/秋招冲刺期、急需高频口头表达训练的应届生',
          '痛点最强特征：已有面试邀约，距离下一轮不到 7 天',
        ],
      },
      cost: {
        title: '主要成本构成',
        bullets: [
          '模型推理 + 实时语音识别/合成 API 消耗（按分钟计费，单场约 ¥1.2）',
          '边缘计算与对象存储托管费用（早期极低，随用量线性增长）',
        ],
      },
      revenue: {
        title: '变现模式设计',
        bullets: [
          '按需次卡：¥39 / 5 场深度模拟（契合求职周期，降低决策门槛）',
          '冲刺月卡：¥99 / 月不限次演练 + 简历定向诊断报告',
        ],
      },
    },
  },
  retrospective: {
    frames: [
      'G · 回顾目标（Goal）',
      'R · 评估结果（Result）',
      'A · 根因分析（Analysis）',
      'I · 规律沉淀与行动（Insight）',
    ],
    cards: [
      {
        title: 'v1.0 上线与性能冲刺目标',
        body: '本轮 2 周迭代的核心承诺：',
        bullets: [
          '目标 1：完成独立站首版发布并上线 Cloudflare Pages',
          '目标 2：1,500 节点混合画布缩放拖拽帧率提升至 50 FPS 以上',
          '目标 3：补齐工程化中英文双语与画布缩略图导航',
        ],
      },
      {
        title: '对照目标的真实结果',
        bullets: [
          '超预期：纯画布 60 FPS 上限从 1,000 节点提升至 5,000 节点；500 卡片挂载提速 19.6×',
          '已达成：在线可访问、中英文切换与 CI 自动校验全部上线',
          '未达预期：首轮压测脚本曾因 API 用法偏差漏掉 DOM 节点渲染，耗费额外排查时间',
        ],
      },
      {
        title: '为什么做成 & 为什么走弯路',
        bullets: [
          '成功关键：先量化基线再做定向优化，精准定位到 O(N²) 强制回流与层级缓存瓶颈',
          '弯路根因：测试脚本未对「实际渲染节点数」加硬断言，导致前期出现假阳性数据',
          '教训：任何性能优化在动手前，必须先验证观测工具本身是否可靠',
        ],
      },
      {
        title: '沉淀规律 & 下次必做动作',
        bullets: [
          '固化规则：所有压测脚本必须强制校验 DOM/Canvas 实际实例数，否则直接报错退出',
          '资产沉淀：将 7 条渲染优化经验写入《性能调优手册》，纳入后续评审检查表',
          '下周期行动：补齐 10 大思考范式模板板，降低新用户首次上手成本',
        ],
      },
    ],
    links: ['对照偏差', '深挖根因', '沉淀行动'],
  },
  'research-synthesis': {
    questionFrame: '核心研究问题（Research Question）',
    questionCard: {
      title: 'Web 端「本地优先」无限画布如何平衡性能、离线可靠性与同步？',
      body: '调研目标：对比主流本地存储与 CRDT 同步实践，为 ThinkBoard 下一阶段跨设备同步与大数据量持久化提供依据。',
    },
    sourcesFrame: '参考网页与原始资料（Sources）',
    bookmarks: [
      {
        url: 'https://www.inkandswitch.com/local-first/',
        title: 'Local-First Software — Ink & Switch',
        description: '本地优先软件的七大核心原则：零延迟、离线工作、数据归用户所有与无缝协作。',
      },
      {
        url: 'https://docs.yjs.dev/',
        title: 'Yjs Documentation — Modular CRDT Framework',
        description: '高性能状态同步 CRDT 框架，支持 IndexedDB 本地持久化与多种网络同步层。',
      },
      {
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API',
        title: 'MDN Web Docs — IndexedDB API',
        description: '浏览器原生异步事务型本地存储规范，适合持久化大型文档与二进制资产。',
      },
    ],
    synthesisFrame: '关键发现与观点聚类（Synthesis）',
    consensusCard: {
      title: '行业共性共识',
      bullets: [
        '读写全部先落本地内存与 IndexedDB，UI 渲染永不等待网络往返',
        '数据模型与同步传输解耦：同一份 CRDT 文档可同时接本地存储、广播频道与云端同步',
        '导出开放格式（Markdown / JSON）是赢得知识工作者信任的底线',
      ],
    },
    tradeoffCard: {
      title: '分歧点与工程权衡',
      bullets: [
        '精细度权衡：节点级增量更新快，但海量细粒度操作需要定期做状态快照压缩',
        '浏览器配额差异：Safari 对长期不访问站点的本地缓存有清理策略，需主动引导导出备份',
      ],
    },
    insightFrame: '最终洞察与落地建议（Insights）',
    insightCard: {
      title: '给 ThinkBoard 的 3 条落地路线',
      body: '综合文献与实测表现，推荐采用渐进式演进策略：',
      bullets: [
        '阶段 1（当前）：保持 100% 本地 IndexedDB + BroadcastChannel 多标签实时同步，零门槛体验',
        '阶段 2（备份增强）：增加一键整库导入/导出（.thinkboard.json），彻底消除清缓存丢数据顾虑',
        '阶段 3（可选同步）：提供可插拔同步适配器（Git / 自建 WebSocket），做到「个人完全免费本地用，多端按需同步」',
      ],
    },
    links: ['聚焦线索', '提炼证据', '沉淀洞察'],
  },
};

const ZH_BLANK: ParadigmContentBundle = {
  'first-principles': {
    frames: [
      '01 · 问题定义',
      '02 · 剥离现有假设',
      '03 · 底层客观事实',
      '04 · 重新组合方案',
    ],
    cards: [
      {
        title: '你要解决的核心问题是什么？',
        bullets: [
          '描述当前痛点与期望达成的量化目标...',
          '列出不可逾越的硬性边界或约束...',
        ],
      },
      {
        title: '列出习以为常的假设并逐条质疑',
        bullets: [
          '假设 1：我们默认必须... → 这真的是必然的吗？',
          '假设 2：行业惯例都是... → 如果反过来做会怎样？',
        ],
      },
      {
        title: '剥离表象后，真正成立的底层事实',
        bullets: [
          '事实 1（物理 / 成本 / 人性规律）...',
          '事实 2（已被验证的数据或约束）...',
        ],
      },
      {
        title: '基于事实从零重构的新方案',
        bullets: [
          '最小可行方案（MVP）设计...',
          '第一个验证实验与衡量指标...',
        ],
      },
    ],
    links: ['拆解假设', '还原事实', '重新组合'],
  },
  'root-cause': {
    leftFrame: '表象问题 & 5 Whys 逐层追问',
    leftCard: {
      title: '写下观察到的表象问题',
      bullets: [
        'Why 1（直接原因）：...',
        'Why 2：...',
        'Why 3：...',
        'Why 4：...',
        'Why 5（本质根因）：...',
      ],
    },
    mindmap: {
      text: '多维度归因（鱼骨）',
      children: [
        { text: '产品 / 流程', children: [{ text: '因素 1' }, { text: '因素 2' }] },
        { text: '技术 / 工具', children: [{ text: '因素 1' }, { text: '因素 2' }] },
        { text: '人员 / 协作', children: [{ text: '因素 1' }, { text: '因素 2' }] },
        { text: '外部环境', children: [{ text: '因素 1' }, { text: '因素 2' }] },
      ],
    },
    rightFrame: '改进对策：短期止血 vs 长期治本',
    shortTerm: {
      title: '短期止血动作（立刻执行）',
      bullets: ['行动 1（负责人 / 截止时间）...', '行动 2...'],
    },
    longTerm: {
      title: '长期治本机制（防止复发）',
      bullets: ['机制 / 自动化校验 1...', '守护指标 2...'],
    },
    links: ['多维拆解', '沉淀对策'],
  },
  'pyramid-scqa': {
    topFrame: 'SCQA 开篇定调（情境 · 冲突 · 疑问 · 答案）',
    scqa: [
      { title: 'S · 情境（Situation）', body: '双方已有共识的背景事实是什么？' },
      { title: 'C · 冲突（Complication）', body: '发生了什么变化或障碍打破了现状？' },
      { title: 'Q · 疑问（Question）', body: '由此自然引出的核心问题是什么？' },
      { title: 'A · 核心答案（Answer）', body: '用一句话给出你的核心结论与建议。' },
    ],
    mindmap: {
      text: '核心结论（结论先行）',
      children: [
        { text: '支撑论点一', children: [{ text: '子论据 A' }, { text: '子论据 B' }] },
        { text: '支撑论点二', children: [{ text: '子论据 A' }, { text: '子论据 B' }] },
        { text: '支撑论点三', children: [{ text: '子论据 A' }, { text: '子论据 B' }] },
      ],
    },
    evidenceFrame: '核心论据与数据支撑',
    evidenceCard: {
      title: '事实、数据与案例清单',
      bullets: ['关键数据指标 1...', '标杆或试点案例 2...', '期望决策人拍板的事项...'],
    },
    links: ['展开论据', '数据验证'],
  },
  'four-quadrant': {
    quadrantFrames: [
      'S · 优势 / 重要且紧急',
      'W · 劣势 / 重要不紧急',
      'O · 机会 / 紧急不重要',
      'T · 威胁 / 不重要不紧急',
    ],
    quadrantCards: [
      { title: '第一象限', bullets: ['条目 1...', '条目 2...'] },
      { title: '第二象限', bullets: ['条目 1...', '条目 2...'] },
      { title: '第三象限', bullets: ['条目 1...', '条目 2...'] },
      { title: '第四象限', bullets: ['条目 1...', '条目 2...'] },
    ],
    decisionFrame: '综合取舍与行动拍板',
    attackCard: {
      title: '优先投入项（做什么）',
      bullets: ['核心动作 1...', '核心动作 2...'],
    },
    defendCard: {
      title: '果断放弃或止损项（不做什么）',
      bullets: ['排除项 1...', '风险预案 2...'],
    },
    links: ['聚焦重点', '规避风险'],
  },
  'decision-matrix': {
    goalFrame: '决策背景、目标与约束',
    goalCard: {
      title: '待拍板的决策议题',
      body: '写明核心目标、评估维度（成本 / 风险 / 收益 / 周期）以及一票否决的硬性约束。',
    },
    optionFrames: ['方案 A', '方案 B', '方案 C'],
    optionCards: [
      { title: '方案 A 概要', bullets: ['核心优势：...', '主要风险：...', '预期成本：...'] },
      { title: '方案 B 概要', bullets: ['核心优势：...', '主要风险：...', '预期成本：...'] },
      { title: '方案 C 概要', bullets: ['核心优势：...', '主要风险：...', '预期成本：...'] },
    ],
    verdictFrame: '最终拍板与回滚条件',
    verdictCard: {
      title: '最终选择与取舍理由',
      bullets: ['胜出方案及关键理由...', '我们主动放弃了什么代价...', '触发回滚或重评的信号...'],
    },
    links: ['胜出采用', '备选对比'],
  },
  'six-hats': {
    topicFrame: '中心议题',
    topicCard: {
      title: '写下你要多角度审视的想法或决策',
      body: '一次只戴一顶帽子，强迫自己跳出惯性思维。',
    },
    hatFrames: [
      '⚪ 白帽 · 客观事实与数据',
      '🔴 红帽 · 直觉与情绪感受',
      '⚫ 黑帽 · 风险与潜在漏洞',
      '🟡 黄帽 · 价值亮点与收益',
      '🟢 绿帽 · 创意变体与替代方案',
      '🔵 蓝帽 · 统筹总结与下一步',
    ],
    hatCards: [
      { title: '已知事实与信息缺口', bullets: ['已确认的数据或事实...', '还需要补充调研什么？'] },
      { title: '直觉反应（无需解释原因）', bullets: ['最让人兴奋的感觉...', '心里隐约担心的点...'] },
      { title: '最坏情况与失败原因', bullets: ['可能的致命漏洞...', '执行中最大的阻力...'] },
      { title: '最佳回报与可行性', bullets: ['做成后的核心价值...', '为什么现在能做成？'] },
      { title: '还有没有第 3 种解法？', bullets: ['突破常规的变体想法...', '如何把黑帽风险转化？'] },
      { title: '收敛结论与行动项', bullets: ['最终决定...', '下一步最小验证动作...'] },
    ],
    links: ['事实输入', '收敛决策'],
  },
  'double-diamond': {
    discoverFrame: '① 发现 Discover（发散痛点）',
    discoverCard: {
      title: '用户观察与原始问题',
      bullets: ['真实场景痛点 1...', '用户原话或行为观察 2...', '竞品未满足之处 3...'],
    },
    defineFrame: '② 定义 Define（收敛核心需求）',
    defineCard: {
      title: '聚焦核心问题（HMW）',
      bullets: ['一句话定义要解决的问题...', 'MVP 必做清单（Must-have）...', '明确不做的范围（Out of scope）...'],
    },
    mindmap: {
      text: '③ 构思 Develop（方案发散）',
      children: [
        { text: '核心交互思路', children: [{ text: '方案 1' }, { text: '方案 2' }] },
        { text: '关键体验亮点', children: [{ text: '亮点 1' }, { text: '亮点 2' }] },
        { text: '验证指标', children: [{ text: '指标 1' }] },
      ],
    },
    protoFrameTitle: '④ 交付 Deliver · 沙箱交互原型',
    protoHtml: {
      badge: '● 沙箱原型 · 在右侧大纲可编辑源码',
      heading: '你的原型标题',
      sub: '点击右侧「大纲 → 编辑 HTML」即可实时修改此交互原型。',
      taskPlaceholder: '输入测试内容...',
      startBtn: '开始',
      pauseBtn: '暂停',
      resetBtn: '重置',
      doneLabel: '已完成验证次数',
      presetTask: '在这里输入你的首个原型验证场景',
    },
    links: ['收敛定义', '发散方案', '原型验证'],
  },
  'lean-canvas': {
    frames: {
      problem: '1. 核心痛点（Problem）',
      solution: '4. 解决方案（Solution）',
      metrics: '8. 关键指标（Key Metrics）',
      uvp: '3. 独特价值主张（UVP）',
      unfair: '9. 竞争壁垒（Moat）',
      channels: '5. 获客渠道（Channels）',
      segments: '2. 目标用户（Segments）',
      cost: '7. 成本结构（Cost Structure）',
      revenue: '6. 收入来源（Revenue Streams）',
    },
    cards: {
      problem: { title: 'Top 3 痛点', bullets: ['痛点 1...', '痛点 2...', '现有替代方案的缺陷...'] },
      solution: { title: '核心功能解法', bullets: ['解法 1...', '解法 2...'] },
      metrics: { title: '衡量成功的指标', bullets: ['激活指标...', '留存或转化指标...'] },
      uvp: { title: '一句话说清独特价值', body: '为什么你的产品值得被关注且与众不同？', bullets: ['最需要优先验证的假设...'] },
      unfair: { title: '难以被复制的优势', bullets: ['数据 / 社区 / 专长壁垒...'] },
      channels: { title: '触达用户的路径', bullets: ['冷启动渠道 1...', '增长飞轮 2...'] },
      segments: { title: '目标客户与早期采用者', bullets: ['核心用户画像...', '第一批愿意尝鲜的人在哪？'] },
      cost: { title: '固定与变动成本', bullets: ['获客成本 / 算力或人力成本...'] },
      revenue: { title: '定价与收入模式', bullets: ['付费方式 / 客单价 / 续费逻辑...'] },
    },
  },
  retrospective: {
    frames: [
      'G · 回顾目标（Goal）',
      'R · 评估结果（Result）',
      'A · 根因分析（Analysis）',
      'I · 规律沉淀与行动（Insight）',
    ],
    cards: [
      { title: '当初定下的目标是什么？', bullets: ['核心目标 1...', '关键里程碑与指标 2...'] },
      { title: '实际结果对比（亮点 & 偏差）', bullets: ['超出预期的亮点...', '未达成或踩坑之处...'] },
      { title: '主观与客观原因剖析', bullets: ['做对的关键因素...', '造成偏差的根本原因...'] },
      { title: '可复用规律 & 下次行动', bullets: ['值得固化的做法（Keep）...', '下次要调整的动作（Try）...'] },
    ],
    links: ['对照偏差', '深挖根因', '沉淀行动'],
  },
  'research-synthesis': {
    questionFrame: '核心研究问题（Research Question）',
    questionCard: {
      title: '本次调研要回答的核心问题是什么？',
      body: '写清楚调研边界、决策用途以及判断标准。',
    },
    sourcesFrame: '参考网页与原始资料（Sources）',
    bookmarks: [
      { url: 'https://example.com/source-1', title: '参考资料 1（双击替换为真实链接）', description: '记录关键一手来源、论文或竞品文档。' },
      { url: 'https://example.com/source-2', title: '参考资料 2（双击替换为真实链接）', description: '可从底部工具栏继续添加网页书签卡片。' },
      { url: 'https://example.com/source-3', title: '参考资料 3（双击替换为真实链接）', description: '保留原始出处，方便后续核查。' },
    ],
    synthesisFrame: '关键发现与观点聚类（Synthesis）',
    consensusCard: { title: '多方一致的共性发现', bullets: ['共识 1...', '共识 2...'] },
    tradeoffCard: { title: '分歧点与待解疑问', bullets: ['不同来源的矛盾观点...', '需要进一步实验验证的假设...'] },
    insightFrame: '最终洞察与落地建议（Insights）',
    insightCard: { title: '提炼后的核心结论', bullets: ['核心洞察 1...', '直接可执行的下一步建议 2...'] },
    links: ['聚焦线索', '提炼证据', '沉淀洞察'],
  },
};

const EN_EXAMPLE: ParadigmContentBundle = {
  'first-principles': {
    frames: [
      '01 · Problem Definition',
      '02 · Strip Assumptions',
      '03 · Fundamental Truths',
      '04 · Rebuilt Solution',
    ],
    cards: [
      {
        title: 'Redesigning Team Weekly Syncs',
        body: 'A 12-person engineering team spends 90 minutes every week in an all-hands status meeting—disrupting deep work while cross-team blockers still surface too late.',
        bullets: [
          'Goal: Surface blockers within 24h while cutting live meeting time under 20 minutes',
          'Constraints: Two time zones; engineers need uninterrupted maker blocks',
        ],
      },
      {
        title: 'Challenge Inherited Assumptions',
        body: 'Question every "this is how we have always done it" habit:',
        bullets: [
          'Assumption A: Everyone must read updates aloud → 80% is one-way broadcast, faster in text',
          'Assumption B: All 12 people must attend for 1 hour → most topics only involve 2–3 people',
          'Assumption C: Fewer meetings mean less alignment → alignment needs live visibility, not airtime',
        ],
      },
      {
        title: 'Irreducible First-Principles Facts',
        body: 'Stripped to basics, team coordination rests on 3 physics constraints:',
        bullets: [
          'Fact 1: Synchronous attention is scarce — 12 people × 1h = 12 engineering hours burned',
          'Fact 2: Status updates belong in searchable async text; live calls belong to trade-offs & decisions',
          'Fact 3: Risk detection speed depends on feedback cadence, not meeting length',
        ],
      },
      {
        title: 'Rebuilt Lightweight Sync Ritual',
        body: 'Reassemble the workflow from ground truths:',
        bullets: [
          'Async Pulse: By Mon 10:00 AM, each owner posts 3 bullets (Done / Focus / Blocker)',
          '20-Min Blocker Clinic: Discuss only flagged decisions; cancel immediately if zero blockers',
          'Success Metric: Review after 4 weeks — target -75% meeting hours & faster unblock time',
        ],
      },
    ],
    links: ['deconstruct', 'distill truths', 'recompose'],
  },
  'root-cause': {
    leftFrame: 'Symptom & 5 Whys Chain',
    leftCard: {
      title: 'Symptom: Day-1 User Retention Dropped 18%',
      body: 'After shipping the v2.3 onboarding refresh, Day-1 return rate fell from 34% to 27.8%.',
      bullets: [
        'Why 1: Why not return? → 62% of new users left without creating a single canvas item',
        'Why 2: Why no creation? → An empty canvas gave no clear starting mental model',
        'Why 3: Why did they hit an empty canvas? → A 5-step modal tour had a 41% skip rate',
        'Why 4: Why build a 5-step tour? → The team tried to showcase every advanced feature upfront',
        'Why 5 (Root Cause): Optimized for feature lectures instead of first-minute value via ready templates',
      ],
    },
    mindmap: {
      text: 'Multi-Axis Root Causes',
      children: [
        {
          text: 'Onboarding UX',
          children: [
            { text: 'Blank-canvas cold start' },
            { text: '5-step modal interrupts flow' },
          ],
        },
        {
          text: 'Engineering & Perf',
          children: [
            { text: 'Initial bundle grew +380KB' },
            { text: 'Webfont flash on slow network' },
          ],
        },
        {
          text: 'Acquisition & Fit',
          children: [
            { text: 'New ad channel skews non-design' },
            { text: 'Landing page vs app mismatch' },
          ],
        },
        {
          text: 'Telemetry Gaps',
          children: [
            { text: 'No first-minute activation funnel' },
            { text: 'Desktop & mobile blended' },
          ],
        },
      ],
    },
    rightFrame: 'Countermeasures: Immediate vs Systemic',
    shortTerm: {
      title: 'Immediate Mitigation (48h)',
      bullets: [
        'Replace the 5-step modal with interactive reference paradigm boards',
        'Trim non-critical initial chunks to restore <1.5s TTI',
      ],
    },
    longTerm: {
      title: 'Systemic Prevention (This Quarter)',
      bullets: [
        'Track "First-Minute Activation (≥1 meaningful edit)" as a guardrail metric',
        'Ship curated thinking templates and disclose advanced controls progressively',
      ],
    },
    links: ['fishbone', 'countermeasures'],
  },
  'pyramid-scqa': {
    topFrame: 'SCQA Framing (Situation · Complication · Question · Answer)',
    scqa: [
      {
        title: 'S · Situation',
        body: 'Product specs, system diagrams, and brainstorms currently live across docs, whiteboards, chat, and local notes.',
      },
      {
        title: 'C · Complication',
        body: 'Fragmentation across 4 tools means AI agents cannot read spatial structure, forcing manual copy-paste before every PRD or review.',
      },
      {
        title: 'Q · Question',
        body: 'How can we preserve visual divergent thinking while making every board natively readable by both humans and AI?',
      },
      {
        title: 'A · Answer',
        body: 'Adopt a local-first dual-mode canvas where spatial boards stay live-synced with clean Markdown and semantic Graph JSON.',
      },
    ],
    mindmap: {
      text: 'Governing Thought: Dual-Mode Canvas',
      children: [
        {
          text: '1. Cut Context Switching',
          children: [
            { text: 'Diverge on canvas, present as Doc' },
            { text: '60% less cross-tool rewriting' },
          ],
        },
        {
          text: '2. Native AI Readiness',
          children: [
            { text: 'Live semantic node & edge JSON' },
            { text: '1-click Markdown outline for Agents' },
          ],
        },
        {
          text: '3. Privacy & Control',
          children: [
            { text: 'Local IndexedDB first, offline-ready' },
            { text: 'Zero forced cloud vendor lock-in' },
          ],
        },
      ],
    },
    evidenceFrame: 'Supporting Evidence & Pilot Metrics',
    evidenceCard: {
      title: '3-Week Pilot Results & ROI',
      body: 'Observed across 2 core product squads during internal trial:',
      bullets: [
        'Spec review prep time dropped from 4.5h to 1.8h (-60%)',
        'First-pass AI prototype/spec accuracy improved 2.1× when fed the semantic graph',
        'Rollout cost: static web deployment with zero backend maintenance',
        'Decision ask: Approve 1 eng-month in Q2 for team export & template standards',
      ],
    },
    links: ['MECE pillars', 'evidence'],
  },
  'four-quadrant': {
    quadrantFrames: [
      'S · Strengths (Internal +)',
      'W · Weaknesses (Internal -)',
      'O · Opportunities (External +)',
      'T · Threats (External -)',
    ],
    quadrantCards: [
      {
        title: 'Core Advantages',
        bullets: [
          'Local-first speed: holds 60 FPS up to 5,000 canvas nodes',
          'Unified Canvas + Mindmap + Sandboxed HTML Prototype + AI Semantic Outline',
          'Zero-signup studio experience — open the link and start thinking',
        ],
      },
      {
        title: 'Current Gaps',
        bullets: [
          'No multi-user cloud real-time sync or org permissions yet',
          'Mobile touch ergonomics still need dedicated optimization',
          'Early brand awareness and community template ecosystem',
        ],
      },
      {
        title: 'Market Tailwinds',
        bullets: [
          'Rising demand for visual workspaces that export clean context for AI Agents',
          'Growing preference for fast, private, local-first personal tools',
          'Near-zero static edge hosting costs enable sustainable open-core distribution',
        ],
      },
      {
        title: 'External Risks',
        bullets: [
          'Incumbent whiteboards (Miro / FigJam) rapidly adding bundled AI assistants',
          'Users worry about losing browser-only data across devices',
          'Aggressive browser cache eviction requires proactive export reminders',
        ],
      },
    ],
    decisionFrame: 'Strategic Bets & Action Plan (SO / WT)',
    attackCard: {
      title: 'SO Offense (Double Down on Edge)',
      bullets: [
        'Own "solo deep thinking + AI-native visual synthesis" instead of bloated enterprise PM suites',
        'Ship 10+ turnkey thinking paradigm boards and 1-click AI outline exports',
      ],
    },
    defendCard: {
      title: 'WT Defense (Close Critical Floor)',
      bullets: [
        'Add 1-click full workspace export/import to remove local data loss anxiety',
        'Design an optional pluggable sync adapter (Git / WebDAV / self-hosted) later',
      ],
    },
    links: ['leverage', 'mitigate'],
  },
  'decision-matrix': {
    goalFrame: 'Decision Context, Objectives & Hard Constraints',
    goalCard: {
      title: 'Architecture Trade-off: Local-First Storage & Sync Engine',
      body: 'Objective: Pick the persistence backbone for ThinkBoard. Hard constraints: (1) instant offline startup, (2) reliable undo/redo and clean future path to multi-device sync, (3) static hosting with zero mandatory backend.',
    },
    optionFrames: [
      'Option A · REST + Cloud DB',
      'Option B · CRDT (Yjs) + IndexedDB ★ Pick',
      'Option C · SQLite WASM Snapshots',
    ],
    optionCards: [
      {
        title: 'Traditional Cloud CRUD',
        bullets: [
          'Pros: Mature server queries, RBAC, and familiar stack',
          'Risks: Network-bound latency; offline edits cause painful merge conflicts',
          'Cost: Requires running auth, API, and DB infra — breaks zero-backend constraint',
        ],
      },
      {
        title: 'Local-First CRDT Stack',
        bullets: [
          'Pros: Instant offline reads/writes, conflict-free merges, built-in incremental history',
          'Risks: Update log grows over time; requires periodic snapshot compaction',
          'Cost: Zero server ops today; drop in a sync provider later for collaboration',
        ],
      },
      {
        title: 'Browser SQLite WASM',
        bullets: [
          'Pros: Best-in-class relational querying and analytics',
          'Risks: Heavy ~1MB+ WASM payload; custom merge logic needed for canvas edits',
          'Cost: High glue-code friction against the native editor document model',
        ],
      },
    ],
    verdictFrame: 'Final Decision, Accepted Trade-offs & Reversal Trigger',
    verdictCard: {
      title: 'Verdict: Ship Option B (Yjs CRDT + IndexedDB)',
      body: 'Option B is the only choice satisfying static zero-backend hosting, instant offline UX, and future multiplayer extensibility simultaneously.',
      bullets: [
        'Action: Encapsulate storage inside ThinkBoardWorkspace and keep Markdown/JSON export 1-click',
        'Reversal / Upgrade Trigger: Enable Yjs state-vector GC snapshots once a single board exceeds 20MB',
      ],
    },
    links: ['selected', 'rejected'],
  },
  'six-hats': {
    topicFrame: 'Central Topic: Should we ship "AI Auto-Organize Canvas"?',
    topicCard: {
      title: 'Proposal: One-Click AI Clustering & Canvas Re-Layout',
      body: 'After messy brainstorms, clicking one button lets AI read the semantic graph, group notes into themed Frames, and draw logical connectors automatically.',
    },
    hatFrames: [
      '⚪ White Hat · Facts & Data',
      '🔴 Red Hat · Intuition & Feelings',
      '⚫ Black Hat · Risks & Failure Modes',
      '🟡 Yellow Hat · Value & Upside',
      '🟢 Green Hat · Creative Alternatives',
      '🔵 Blue Hat · Process & Next Steps',
    ],
    hatCards: [
      {
        title: 'Known Facts & Numbers',
        bullets: [
          'ThinkBoard already extracts real-time semantic Graph JSON & bounding boxes',
          'Organizing ~30 nodes uses ~2K tokens (~3–5s latency)',
          '"Too tired to tidy up after brainstorming" ranked #2 in user interviews',
        ],
      },
      {
        title: 'Gut Reactions',
        bullets: [
          'Delight: Watching chaos snap into clean frames feels magical and shareable',
          'Fear: If AI scrambles my spatial memory unasked, it feels infuriating',
        ],
      },
      {
        title: 'Where This Could Fail',
        bullets: [
          'Destroys spatial memory if clustering is inaccurate, creating rework',
          'Static frontend has no hosted API key — requires BYOK or local model flow',
          'Boards over 200 nodes risk context truncation or layout collisions',
        ],
      },
      {
        title: 'Best-Case Payoff',
        bullets: [
          'Bridges messy divergence and structured convergence seamlessly',
          'Dramatically raises the quality of exported Markdown docs & AI outlines',
        ],
      },
      {
        title: 'Smarter Variants',
        bullets: [
          'Never overwrite in place — generate a side-by-side organized view with 1-click Undo',
          'Start with a zero-key "Copy Organize Prompt" MVP before full BYOK streaming',
        ],
      },
      {
        title: 'Synthesis & Decision',
        bullets: [
          'Go, with a strict "non-destructive + instant Undo" safety rule',
          'Phase 1: 1-click structured prompt copy; Phase 2: BYOK live layout preview',
        ],
      },
    ],
    links: ['facts in', 'converge'],
  },
  'double-diamond': {
    discoverFrame: '① Discover (Diverge on Pain)',
    discoverCard: {
      title: 'Raw Signals from User Interviews',
      body: 'Insights from 8 remote engineers & writers about focus timers:',
      bullets: [
        '"Picking up my phone to start a Pomodoro immediately pulls me into notifications"',
        '"Most timers are bloated — I just want to type ONE task and start 25 minutes"',
        '"When interrupted, I lose track of how many deep-work blocks I actually finished"',
      ],
    },
    defineFrame: '② Define (Converge on Core Need)',
    defineCard: {
      title: 'How Might We (HMW)',
      body: 'How might we craft a zero-friction single-task focus timer that starts in under 3 seconds?',
      bullets: [
        'Must-have: Single focus task input + 25:00 countdown + completed session counter',
        'Out of scope: Accounts, calendars, social leaderboards',
        'Success bar: First focus block started within 3 seconds of opening',
      ],
    },
    mindmap: {
      text: '③ Develop (Explore Concepts)',
      children: [
        {
          text: 'Interaction',
          children: [
            { text: 'Minimal single-card timer' },
            { text: '1-click Start / Pause / Reset' },
          ],
        },
        {
          text: 'Feedback Loop',
          children: [
            { text: 'Calm progress indicator' },
            { text: 'Daily completed counter' },
          ],
        },
        {
          text: 'Validation',
          children: [
            { text: 'Embedded HTML Sandbox' },
            { text: 'Live copy & UI iteration' },
          ],
        },
      ],
    },
    protoFrameTitle: '④ Deliver · Interactive Focus Timer Prototype',
    protoHtml: {
      badge: '● Double Diamond Prototype · Clickable',
      heading: 'Minimal Focus Timer',
      sub: 'Commit to one single task and enter a distraction-free 25-minute sprint.',
      taskPlaceholder: 'e.g. Finish performance benchmark write-up...',
      startBtn: 'Start Focus',
      pauseBtn: 'Pause',
      resetBtn: 'Reset',
      doneLabel: 'Completed focus sessions today',
      presetTask: 'Refine Double Diamond requirements & prototype',
    },
    links: ['converge', 'diverge', 'validate'],
  },
  'lean-canvas': {
    frames: {
      problem: '1. Problem',
      solution: '4. Solution',
      metrics: '8. Key Metrics',
      uvp: '3. Unique Value Prop',
      unfair: '9. Unfair Advantage',
      channels: '5. Channels',
      segments: '2. Customer Segments',
      cost: '7. Cost Structure',
      revenue: '6. Revenue Streams',
    },
    cards: {
      problem: {
        title: 'Top 3 Interview Prep Pains',
        bullets: [
          'Candidates practice problems silently but freeze under live follow-up grilling',
          'Human mock interviews with senior peers cost $50–$150/hr and are hard to schedule',
          'Post-mock debriefs rely on fuzzy memory rather than structured feedback',
        ],
      },
      solution: {
        title: 'MVP Solution',
        bullets: [
          'Upload resume + target JD to spin up a role-specific AI interviewer in 10s',
          'Live voice drill with deep follow-ups + STAR rubric scorecard',
        ],
      },
      metrics: {
        title: 'Key Metrics',
        bullets: [
          'Weekly users completing ≥2 full mock sessions',
          'Free trial → paid pack conversion rate (target >8%)',
        ],
      },
      uvp: {
        title: 'Unique Value Proposition',
        body: 'An always-available Staff-level AI voice interviewer that probes your actual project decisions under pressure and delivers sentence-level coaching.',
        bullets: [
          'High-level concept: "Flight simulator for high-stakes interviews"',
          'Riskiest assumption: Will users pay for follow-up depth over generic Q&A?',
        ],
      },
      unfair: {
        title: 'Compounding Moat',
        bullets: [
          'Role-calibrated follow-up decision trees & hiring bar rubrics',
          'Personal weakness graph across repeated mock rounds',
        ],
      },
      channels: {
        title: 'Initial Channels',
        bullets: [
          'Share real before/after debrief breakdowns on X, Reddit & GitHub',
          'Free 1-session resume grill to drive organic word-of-mouth',
        ],
      },
      segments: {
        title: 'Early Adopters',
        bullets: [
          'Mid-to-senior engineers & PMs (3–7 yrs) targeting top-tier loops',
          'New grads prepping for peak recruiting sprints',
          'Urgent trigger: Real interview loop scheduled within 7 days',
        ],
      },
      cost: {
        title: 'Cost Structure',
        bullets: [
          'LLM inference + real-time STT/TTS API (~$0.20 per full mock session)',
          'Edge hosting & object storage (scales linearly with active usage)',
        ],
      },
      revenue: {
        title: 'Revenue Streams',
        bullets: [
          'Session Pack: $15 / 5 deep mock interviews (matches job-hunt bursts)',
          'Sprint Pass: $29 / month unlimited mocks + resume deep-dive report',
        ],
      },
    },
  },
  retrospective: {
    frames: [
      'G · Goal Review',
      'R · Actual Result',
      'A · Root-Cause Analysis',
      'I · Insights & Actions',
    ],
    cards: [
      {
        title: 'v1.0 Launch & Performance Sprint Goals',
        body: 'Key commitments for the 2-week sprint:',
        bullets: [
          'Goal 1: Ship standalone web app live on Cloudflare Pages',
          'Goal 2: Push 1,500-node mixed canvas pan/zoom above 50 FPS',
          'Goal 3: Deliver engineered EN/ZH i18n and interactive canvas minimap',
        ],
      },
      {
        title: 'Results vs Plan',
        bullets: [
          'Exceeded: Pure canvas 60 FPS ceiling jumped from 1,000 → 5,000 nodes; 500-note mount 19.6× faster',
          'Achieved: Live deployment, bilingual UI, and automated CI i18n gate shipped',
          'Missed/Friction: First benchmark script had a silent API mismatch and skipped DOM note mounts',
        ],
      },
      {
        title: 'Why It Worked & Where We Slipped',
        bullets: [
          'Win factor: Measured baselines first, exposing O(N²) reflow storms and layer index scans',
          'Slip root cause: Benchmark script lacked strict assertions on actual rendered DOM counts',
          'Lesson: Always verify the measurement harness before trusting optimization numbers',
        ],
      },
      {
        title: 'Reusable Principles & Next Actions',
        bullets: [
          'Guardrail: Every stress benchmark must assert exact rendered DOM/Canvas counts or fail fast',
          'Playbook: Document all 7 rendering optimizations in our Perf Playbook for future PR reviews',
          'Next sprint: Ship 10 turnkey thinking paradigm boards to eliminate blank-canvas friction',
        ],
      },
    ],
    links: ['compare gap', 'root cause', 'codify actions'],
  },
  'research-synthesis': {
    questionFrame: 'Core Research Question',
    questionCard: {
      title: 'How should a local-first web whiteboard balance speed, offline durability, and sync?',
      body: 'Goal: Synthesize local-first storage and CRDT architectures to guide ThinkBoard multi-device sync and large-board persistence.',
    },
    sourcesFrame: 'Web Sources & Primary References',
    bookmarks: [
      {
        url: 'https://www.inkandswitch.com/local-first/',
        title: 'Local-First Software — Ink & Switch',
        description: 'Seven ideals of local-first apps: zero latency, offline resilience, user ownership, and seamless sync.',
      },
      {
        url: 'https://docs.yjs.dev/',
        title: 'Yjs Documentation — Modular CRDT Framework',
        description: 'High-performance CRDT engine with IndexedDB persistence and pluggable network providers.',
      },
      {
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API',
        title: 'MDN Web Docs — IndexedDB API',
        description: 'Transactional browser storage standard suited for large documents and binary blobs.',
      },
    ],
    synthesisFrame: 'Key Findings & Theme Clusters',
    consensusCard: {
      title: 'Strong Industry Consensus',
      bullets: [
        'All reads/writes hit local memory & IndexedDB first — UI never blocks on network RTT',
        'Decouple document CRDT state from transport so IndexedDB, BroadcastChannel, and cloud sync compose cleanly',
        'Open format exports (Markdown / JSON) are essential for long-term user trust',
      ],
    },
    tradeoffCard: {
      title: 'Open Trade-offs & Tensions',
      bullets: [
        'Granularity vs size: Fine-grained canvas deltas sync smoothly but require periodic GC snapshots',
        'Browser eviction policies: Safari can prune idle site storage, making easy backup exports vital',
      ],
    },
    insightFrame: 'Final Insights & Recommendations',
    insightCard: {
      title: '3-Phase Roadmap for ThinkBoard',
      body: 'Based on literature and local benchmarks, adopt an incremental strategy:',
      bullets: [
        'Phase 1 (Now): Keep 100% local IndexedDB + BroadcastChannel multi-tab sync for zero-friction speed',
        'Phase 2 (Durability): Add 1-click workspace backup/restore (.thinkboard.json) to eliminate cache-clear anxiety',
        'Phase 3 (Optional Sync): Offer pluggable sync adapters (Git / self-hosted WebSocket) without forcing cloud accounts',
      ],
    },
    links: ['focus inquiry', 'extract evidence', 'distill insights'],
  },
};

const EN_BLANK: ParadigmContentBundle = {
  'first-principles': {
    frames: [
      '01 · Problem Definition',
      '02 · Strip Assumptions',
      '03 · Fundamental Truths',
      '04 · Rebuilt Solution',
    ],
    cards: [
      { title: 'What problem are you solving?', bullets: ['State the measurable goal...', 'List hard constraints...'] },
      { title: 'List & challenge default assumptions', bullets: ['Assumption 1: We assume we must... → Is that actually true?', 'Assumption 2: Industry convention says... → What if we invert it?'] },
      { title: 'Irreducible facts that still hold', bullets: ['Fact 1 (physics / cost / human constraint)...', 'Fact 2 (verified data)...'] },
      { title: 'Rebuild from ground truths', bullets: ['Minimal new design...', 'First validation experiment & metric...'] },
    ],
    links: ['deconstruct', 'distill truths', 'recompose'],
  },
  'root-cause': {
    leftFrame: 'Symptom & 5 Whys Chain',
    leftCard: {
      title: 'Describe the observed symptom',
      bullets: ['Why 1 (direct cause): ...', 'Why 2: ...', 'Why 3: ...', 'Why 4: ...', 'Why 5 (root cause): ...'],
    },
    mindmap: {
      text: 'Multi-Axis Root Causes',
      children: [
        { text: 'Product / Process', children: [{ text: 'Factor 1' }, { text: 'Factor 2' }] },
        { text: 'Tech / Tooling', children: [{ text: 'Factor 1' }, { text: 'Factor 2' }] },
        { text: 'People / Comms', children: [{ text: 'Factor 1' }, { text: 'Factor 2' }] },
        { text: 'External Context', children: [{ text: 'Factor 1' }, { text: 'Factor 2' }] },
      ],
    },
    rightFrame: 'Countermeasures: Immediate vs Systemic',
    shortTerm: { title: 'Immediate Mitigation', bullets: ['Action 1 (owner / ETA)...', 'Action 2...'] },
    longTerm: { title: 'Systemic Prevention', bullets: ['Guardrail / automation 1...', 'Metric to watch 2...'] },
    links: ['fishbone', 'countermeasures'],
  },
  'pyramid-scqa': {
    topFrame: 'SCQA Framing (Situation · Complication · Question · Answer)',
    scqa: [
      { title: 'S · Situation', body: 'What shared context does the audience already agree on?' },
      { title: 'C · Complication', body: 'What tension or change disrupted the status quo?' },
      { title: 'Q · Question', body: 'What critical question naturally arises?' },
      { title: 'A · Answer', body: 'State your governing recommendation in one crisp sentence.' },
    ],
    mindmap: {
      text: 'Governing Thought (Answer First)',
      children: [
        { text: 'Supporting Pillar 1', children: [{ text: 'Point A' }, { text: 'Point B' }] },
        { text: 'Supporting Pillar 2', children: [{ text: 'Point A' }, { text: 'Point B' }] },
        { text: 'Supporting Pillar 3', children: [{ text: 'Point A' }, { text: 'Point B' }] },
      ],
    },
    evidenceFrame: 'Supporting Evidence & Data',
    evidenceCard: { title: 'Facts, Metrics & Ask', bullets: ['Key metric 1...', 'Case study / pilot 2...', 'Decision requested...'] },
    links: ['MECE pillars', 'evidence'],
  },
  'four-quadrant': {
    quadrantFrames: [
      'Q1 · Strengths / Urgent & Important',
      'Q2 · Weaknesses / Important',
      'Q3 · Opportunities / Urgent',
      'Q4 · Threats / Low Priority',
    ],
    quadrantCards: [
      { title: 'Quadrant 1', bullets: ['Item 1...', 'Item 2...'] },
      { title: 'Quadrant 2', bullets: ['Item 1...', 'Item 2...'] },
      { title: 'Quadrant 3', bullets: ['Item 1...', 'Item 2...'] },
      { title: 'Quadrant 4', bullets: ['Item 1...', 'Item 2...'] },
    ],
    decisionFrame: 'Trade-offs & Action Plan',
    attackCard: { title: 'Prioritize (Do)', bullets: ['Core bet 1...', 'Core bet 2...'] },
    defendCard: { title: 'Cut or Mitigate (Do Not)', bullets: ['Explicit non-goal 1...', 'Risk buffer 2...'] },
    links: ['leverage', 'mitigate'],
  },
  'decision-matrix': {
    goalFrame: 'Decision Goal & Hard Constraints',
    goalCard: { title: 'Decision to Make', body: 'Define the target outcome, evaluation criteria (cost / risk / upside), and non-negotiable constraints.' },
    optionFrames: ['Option A', 'Option B', 'Option C'],
    optionCards: [
      { title: 'Option A Summary', bullets: ['Pros: ...', 'Risks: ...', 'Cost: ...'] },
      { title: 'Option B Summary', bullets: ['Pros: ...', 'Risks: ...', 'Cost: ...'] },
      { title: 'Option C Summary', bullets: ['Pros: ...', 'Risks: ...', 'Cost: ...'] },
    ],
    verdictFrame: 'Final Verdict & Reversal Trigger',
    verdictCard: { title: 'Chosen Path & Rationale', bullets: ['Winning option & why...', 'Trade-offs we consciously accept...', 'Signal that triggers a revisit...'] },
    links: ['selected', 'compared'],
  },
  'six-hats': {
    topicFrame: 'Central Topic',
    topicCard: { title: 'State the idea or decision under review', body: 'Wear one hat at a time to inspect the problem from six distinct angles.' },
    hatFrames: [
      '⚪ White Hat · Facts & Data',
      '🔴 Red Hat · Intuition & Feelings',
      '⚫ Black Hat · Risks & Failure Modes',
      '🟡 Yellow Hat · Value & Upside',
      '🟢 Green Hat · Creative Alternatives',
      '🔵 Blue Hat · Process & Next Steps',
    ],
    hatCards: [
      { title: 'Facts & Unknowns', bullets: ['Verified facts...', 'Missing information to gather...'] },
      { title: 'Gut Instinct (no justification needed)', bullets: ['What feels exciting...', 'What feels uneasy...'] },
      { title: 'Risks & Critiques', bullets: ['How could this fail?', 'Biggest execution blocker...'] },
      { title: 'Benefits & Feasibility', bullets: ['Core upside if it works...', 'Why it can succeed now...'] },
      { title: 'Alternatives & Reframes', bullets: ['Unconventional third option...', 'How to turn a risk into an edge?'] },
      { title: 'Summary & Next Action', bullets: ['Decision...', 'Smallest next validation step...'] },
    ],
    links: ['facts in', 'converge'],
  },
  'double-diamond': {
    discoverFrame: '① Discover (Diverge on Pain)',
    discoverCard: { title: 'User Signals & Pain Points', bullets: ['Observed friction 1...', 'User quote 2...', 'Gap in existing tools 3...'] },
    defineFrame: '② Define (Converge on Core Need)',
    defineCard: { title: 'How Might We (HMW)', bullets: ['Single problem statement...', 'MVP must-haves...', 'Explicitly out of scope...'] },
    mindmap: {
      text: '③ Develop (Explore Concepts)',
      children: [
        { text: 'Core Flow', children: [{ text: 'Concept 1' }, { text: 'Concept 2' }] },
        { text: 'Key Delight', children: [{ text: 'Detail 1' }, { text: 'Detail 2' }] },
        { text: 'Success Metric', children: [{ text: 'Metric 1' }] },
      ],
    },
    protoFrameTitle: '④ Deliver · Interactive HTML Prototype',
    protoHtml: {
      badge: '● Sandbox Prototype · Editable via Outline',
      heading: 'Your Prototype Title',
      sub: 'Open Outline → Edit HTML to iterate on this live interactive prototype.',
      taskPlaceholder: 'Enter test input...',
      startBtn: 'Start',
      pauseBtn: 'Pause',
      resetBtn: 'Reset',
      doneLabel: 'Completed validation runs',
      presetTask: 'Describe your first prototype test scenario',
    },
    links: ['converge', 'diverge', 'validate'],
  },
  'lean-canvas': {
    frames: {
      problem: '1. Problem',
      solution: '4. Solution',
      metrics: '8. Key Metrics',
      uvp: '3. Unique Value Prop',
      unfair: '9. Unfair Advantage',
      channels: '5. Channels',
      segments: '2. Customer Segments',
      cost: '7. Cost Structure',
      revenue: '6. Revenue Streams',
    },
    cards: {
      problem: { title: 'Top 3 Problems', bullets: ['Problem 1...', 'Problem 2...', 'Existing alternatives...'] },
      solution: { title: 'Core Capabilities', bullets: ['Solution 1...', 'Solution 2...'] },
      metrics: { title: 'Key Metrics', bullets: ['Activation metric...', 'Retention / revenue metric...'] },
      uvp: { title: 'Single Clear Message', body: 'Why are you different and worth buying?', bullets: ['Riskiest assumption to test first...'] },
      unfair: { title: 'Hard-to-Copy Edge', bullets: ['Data / community / expertise moat...'] },
      channels: { title: 'Path to Customers', bullets: ['Initial channel 1...', 'Repeatable loop 2...'] },
      segments: { title: 'Target & Early Adopters', bullets: ['Core segment...', 'Who feels this pain most acutely?'] },
      cost: { title: 'Cost Drivers', bullets: ['Acquisition / compute / team costs...'] },
      revenue: { title: 'Pricing Model', bullets: ['Monetization model & price point...'] },
    },
  },
  retrospective: {
    frames: ['G · Goal Review', 'R · Actual Result', 'A · Root-Cause Analysis', 'I · Insights & Actions'],
    cards: [
      { title: 'What were our original goals?', bullets: ['Primary goal 1...', 'Target metric 2...'] },
      { title: 'What actually happened?', bullets: ['Highlights that beat expectations...', 'Gaps or surprises...'] },
      { title: 'Why did it happen?', bullets: ['Key success drivers...', 'Root causes behind gaps...'] },
      { title: 'Lessons & Next Actions', bullets: ['Keep doing...', 'Change or experiment next sprint...'] },
    ],
    links: ['compare gap', 'root cause', 'codify actions'],
  },
  'research-synthesis': {
    questionFrame: 'Core Research Question',
    questionCard: { title: 'What decision will this research inform?', body: 'Define scope, key questions, and evaluation criteria.' },
    sourcesFrame: 'Web Sources & References',
    bookmarks: [
      { url: 'https://example.com/source-1', title: 'Reference 1 (replace with real URL)', description: 'Primary paper, docs, or competitor teardown.' },
      { url: 'https://example.com/source-2', title: 'Reference 2 (replace with real URL)', description: 'Add more web bookmarks anytime from the bottom dock.' },
      { url: 'https://example.com/source-3', title: 'Reference 3 (replace with real URL)', description: 'Keep citations linked to original evidence.' },
    ],
    synthesisFrame: 'Key Findings & Clusters',
    consensusCard: { title: 'Shared Consensus', bullets: ['Finding 1...', 'Finding 2...'] },
    tradeoffCard: { title: 'Open Tensions & Gaps', bullets: ['Conflicting viewpoints...', 'Questions needing experiments...'] },
    insightFrame: 'Final Insights & Recommendations',
    insightCard: { title: 'Synthesized Takeaways', bullets: ['Core insight 1...', 'Concrete next recommendation 2...'] },
    links: ['focus inquiry', 'extract evidence', 'distill insights'],
  },
};

export function getParadigmContent<K extends ParadigmId>(
  id: K,
  mode: ParadigmMode,
  locale: Locale
): ParadigmContentBundle[K] {
  if (locale === 'en-US') {
    return (mode === 'blank' ? EN_BLANK : EN_EXAMPLE)[id];
  }
  return (mode === 'blank' ? ZH_BLANK : ZH_EXAMPLE)[id];
}
