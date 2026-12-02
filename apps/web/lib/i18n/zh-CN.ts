/**
 * 简体中文词典 — key 集合与 en.ts 完全一致（词典完整性测试强制校验）。
 * 键名为英文路径（编译期类型对齐 en.ts），值为中文文案。
 */
import type { Dictionary } from './en'

export const zhCN: Dictionary = {
  // ── 侧栏品牌 ────────────────────────────────────────────────────────────
  'brand.name': 'Bloom',
  'brand.tagline': '来自 Spotlize',

  // ── 侧栏导航分组 ────────────────────────────────────────────────────────
  'nav.group.dashboard': '仪表盘',
  'nav.group.workforce': '收入工作流',
  'nav.group.settings': '设置',
  'nav.group.user': 'Richard',
  'app.metadata.title': 'Bloom — 收入工作流仪表盘',
  'app.metadata.description': 'Bloom v1.0 运营仪表盘：意向信号、Agent、流水线运行、审批、信用与线索',
  'nav.overview': '总览',
  'nav.pipeline': '流水线',
  'nav.agents': 'Agent',
  'nav.settings.icpConfig': 'ICP 配置',
  'nav.settings.integrations': '集成',
  'nav.settings.credits': '积分与账单',

  // ── 用户菜单 ────────────────────────────────────────────────────────────
  'userMenu.profile': '个人资料',
  'userMenu.language': '语言',
  'userMenu.signOut': '退出登录',

  // ── Agent 目录（v3.2 显示名 + 使命）────────────────────────────────────
  'agents.revenue-intelligence.name': '意向信号',
  'agents.revenue-intelligence.mission':
    '监测采购意向库中的实时采购信号；为每条信号评分（≥ 65）并路由——已有 CRM 客户 → Outreach，新公司 → ICP 发现。不发邮件、不写 CRM。',
  'agents.icp.name': 'ICP 发现',
  'agents.icp.mission':
    '从 intake ICP 表调优内部评分模型；发现并评分由意向信号路由而来的新公司。不做外联与广告执行。',
  'agents.lead.name': '线索',
  'agents.lead.mission':
    '按月度配额发现并评分公司与联系人；充实并维护线索池。不自动联系客户，不直接更新 CRM。',
  'agents.outreach.name': '外联',
  'agents.outreach.mission':
    '起草邮件序列并排队等待审批；执行已批准的发送。没有人工审批决策绝不发送。',
  'agents.ad.name': '广告',
  'agents.ad.mission': '只读的 Google Ads / LinkedIn Ads 状态与投放建议。v1.0 中绝不花费预算或修改投放。',
  'agents.conversion.name': '转化',
  'agents.conversion.mission':
    '通过审批排队的 CRM 写入跟踪商机，并将成交收入归因到来源信号。未经签核不改动任何 CRM 记录。',

  // ── Agent 页面共享布局（AgentPageView）─────────────────────────────────
  'agentPage.runs.title': 'Agent 运行',
  'agentPage.runs.subtitle': '状态 · 历史 · 重试——每次运行均可通过审计事件追溯',
  'agentPage.runs.empty': '该 Agent 尚无运行记录。',
  'agentPage.gate.title': '{name} — 审批门',
  'agentPage.gate.subtitle': 'P0 审批门——没有记录在案的人工决策，任何操作都不会执行',
  'agentPage.gate.empty': '队列为空——没有等待决策的 {name} 审批门操作。',
  'agentPage.backendIdNote': '显示名遵循规格 v3.2 —— 后端 id：',

  // ── 审批队列 ────────────────────────────────────────────────────────────
  'approvals.errorBanner': '决策失败：{detail}——请再次点击按钮重试。',
  'approvals.pending.title': '待审批（{count}）',
  'approvals.pending.subtitle': 'P0 审批门——没有记录在案的人工决策，任何操作都不会执行',
  'approvals.pending.empty': '队列为空——没有等待决策的审批门操作。',
  'approvals.recent.title': '近期决策',
  'approvals.recent.subtitle': '审计轨迹——Agent、操作、审批人、决策',
  'approvals.col.action': '操作',
  'approvals.col.reason': '理由',
  'approvals.col.requestedBy': '发起方',
  'approvals.col.requestedAt': '发起时间（UTC）',
  'approvals.col.decision': '决策',
  'approvals.col.approver': '审批人',
  'approvals.col.decidedAt': '决策时间（UTC）',
  'approvals.col.note': '备注',
  'approvals.runLabel': '运行：{runId}',
  // 规格决策 D2：两种语言下均只有 Approve / Reject 两个动作——不新增 Review。
  'approvals.action.approve': '批准',
  'approvals.action.reject': '拒绝',
  'approvals.action.recording': '记录中…',
  'approvals.decidedBy.you': '你（运营）',

  // ── 服务端错误文案（决策流程）──────────────────────────────────────────
  'errors.bodyMustBeJsonObject': '请求体必须是 JSON 对象',
  'errors.idRequired': '缺少 id',
  'errors.approvedMustBeBoolean': 'approved 必须是布尔值',
  'errors.approverRequired': '缺少 approver（需具名的人工审批人）',
  'errors.noteMustBeString': 'note 存在时必须是字符串',
  'errors.unknownApproval': '未知的审批请求：{id}',
  'errors.alreadyDecided': '该审批已决策：{id}',
  'errors.decisionFailed': '决策失败',
  'errors.decisionFailedRetry': '决策失败——请重试',
  'errors.rejectedByApi': '决策被 API 拒绝（HTTP {status}）',

  // ── 积分视图 ────────────────────────────────────────────────────────────
  'credits.empty': '暂无用量记录。待积分服务接入、Agent 开始对工具与模型调用计价后，积分将显示在这里。',
  'credits.balance': '余额',
  'credits.balanceValue': '{value} 积分',
  'credits.period': '周期',
  'credits.workspace': '工作区',
  'credits.usage.title': '用量明细',
  'credits.usage.subtitle': '按工具/模型计价的调用，按成本降序',
  'credits.col.tool': '工具',
  'credits.col.model': '模型',
  'credits.col.calls': '调用次数',
  'credits.col.units': '用量单位',
  'credits.col.cost': '成本（积分）',
  'credits.transactions.title': '近期流水',
  'credits.transactions.subtitle': '余额只通过流水变动——绝不就地修改',
  'credits.col.when': '时间（UTC）',
  'credits.col.kind': '类型',
  'credits.col.delta': '变动',
  'credits.col.note': '备注',

  // ── 线索视图 ────────────────────────────────────────────────────────────
  'leads.empty': '线索池为空。待线索 Agent 按月度配额发现并评分公司后，线索将显示在这里。',
  'leads.poolQuota': '线索池 / 配额',
  'leads.accuracy': 'A 级准确率（目标 ≥ {target}%）',
  'leads.noData': '暂无数据',
  'leads.badge.unverified': '未验证',
  'leads.badge.meetsTarget': '达到目标',
  'leads.badge.belowTarget': '低于目标',
  'leads.scoringModel': '评分模型',
  'leads.tiers.title': 'A / B / C 级分布',
  'leads.tiers.subtitle': '评分时间 {scoredAt} UTC',
  'leads.col.tier': '级别',
  'leads.col.leads': '线索数',
  'leads.engines.title': '引擎归因',
  'leads.engines.subtitle': 'obvious 为主 · deepline 为后备——后备通道保持演练',
  'leads.col.engine': '引擎',
  'leads.col.signals': '信号数',

  // ── 运行视图 ────────────────────────────────────────────────────────────
  'runs.empty': '暂无工作流运行记录。待 Agent 服务（D3b）开始在 Obvious 任务上执行计划工作流后，运行将显示在这里。',
  'runs.title': '工作流运行',
  'runs.subtitle': '状态 · 历史 · 重试 · 审计轨迹',
  'runs.col.run': '运行',
  'runs.col.workflow': '工作流',
  'runs.col.agent': 'Agent',
  'runs.col.trigger': '触发方式',
  'runs.col.status': '状态',
  'runs.col.started': '开始时间（UTC）',
  'runs.col.duration': '耗时',
  'runs.col.retries': '重试',
  'runs.col.audit': '审计事件',

  // ── 共享 UI ─────────────────────────────────────────────────────────────
  'ui.sourceNote.sample': '示例数据——审批/Agent 服务尚未接入（D3b/D3f）；fixture 路径，零外部发送。',
  'ui.sourceNote.live': '来自 Bloom 服务的实时数据。',

  // ── 总览页 ──────────────────────────────────────────────────────────────
  'overview.title': '总览',
  'overview.lede': '参考部署 · Lead Generation Pro · v1.0 单租户，内部使用',
  'overview.tile.pendingApprovals': '待审批',
  'overview.link.pipeline': '流水线',
  'overview.tile.creditBalance': '积分余额',
  'overview.link.credits': '积分与账单',
  'overview.tile.leadPool': '线索池 / 配额',
  'overview.link.leadAgent': '线索 Agent',
  'overview.tile.runsAttention': '需关注的运行',
  'overview.roster.title': 'Agent 花名册',
  'overview.roster.subtitle': '按服务包激活——仅当客户购买了服务包时 Agent 才存在 ·',
  'overview.roster.detailLink': '花名册详情',
  'overview.roster.noRuns': '（尚无运行记录）',
  'overview.displayNamesNote': '显示名遵循规格 v3.2 —— 例如 Agent 01 显示为 {agent01}，Agent 02 显示为 {agent02}。',
  'overview.healthEndpoint': '健康检查端点：',

  // ── 流水线页 ────────────────────────────────────────────────────────────
  'pipeline.title': '流水线',
  'pipeline.lede': '运行、审批门操作与需关注的 Agent——每周生产循环',
  'pipeline.tile.pendingGates': '待处理的审批门操作',
  'pipeline.tile.runsAttention': '需关注的运行',
  'pipeline.tile.agentsWithGates': '有待处理审批门的 Agent',
  'pipeline.runs.subtitle': '状态 · 历史 · 重试——每次运行均可通过审计事件追溯',
  'pipeline.queue.title': '审批队列（{count} 待处理）',
  'pipeline.queue.subtitle': 'P0 审批门——每个决策均落入审计轨迹；各 Agent 的审批门也在其页面上',
  'pipeline.agents.title': 'Agent',
  'pipeline.agents.subtitle': '收入工作流中的每个 Agent 一个页面',

  // ── Agent 列表页 ────────────────────────────────────────────────────────
  'agentsPage.title': 'Agent',
  'agentsPage.lede': '六 Agent 收入工作流——按服务包激活，v3.2 显示名',
  'agentsPage.tile.agent': 'Agent {number} · {name}',
  'agentsPage.openPage': '打开页面 →',
  'agentsPage.runCount.one': '{count} 次运行',
  'agentsPage.runCount.other': '{count} 次运行',
  'agentsPage.gateCount.one': '{count} 个待处理审批门操作',
  'agentsPage.gateCount.other': '{count} 个待处理审批门操作',
  'agentsPage.noGate': '无审批门',

  // ── 线索页 ──────────────────────────────────────────────────────────────
  'leadPage.pool.title': '线索池',
  'leadPage.pool.subtitle': 'internal_v1 评分 · 配额与级别质量',

  // ── 设置：积分页 ────────────────────────────────────────────────────────
  'creditsPage.title': '积分与账单',
  'creditsPage.lede': '按客户的内部成本核算——绝不面向客户账单',

  // ── 设置：ICP 配置页 ────────────────────────────────────────────────────
  'icpConfig.title': 'ICP 配置',
  'icpConfig.lede': 'ICP 与线索标准 intake 表即定制化契约',
  'icpConfig.sheet.title': 'Intake 表 6 · ICP 与线索标准',
  'icpConfig.sheet.subtitle': '编译进工作流配置；按客户调优 internal_v1 评分模型',
  'icpConfig.body':
    '客户的 ICP 定义、A/B/C 级标准、否决条件与目标角色来自 intake 表 6。编译器将填写完成的表编译为版本化工作流配置；ICP 发现据此调优内部评分模型，线索 Agent 据此评分。',
  'icpConfig.footer': '编辑编译后的配置属于经评审、受审批门保护的变更——v3.2 配置工具随代码对齐后续任务交付。相关页面：',
  'icpConfig.relatedLead': '线索 Agent',
  'icpConfig.relatedIcp': 'ICP 发现 Agent',

  // ── 设置：集成页 ────────────────────────────────────────────────────────
  'integrations.title': '集成',
  'integrations.lede': 'Nango OAuth——CRM、邮箱与广告账户通过客户自己的登录连接',
  'integrations.accounts.title': '已连接账户',
  'integrations.accounts.subtitle': 'Nango OAuth · 连接客户生产系统本身即是 P0 审批门',
  'integrations.col.integration': '集成',
  'integrations.col.usedBy': '使用方',
  'integrations.col.access': '权限',
  'integrations.row.crm': 'CRM（HubSpot）',
  'integrations.row.crmUsage': '意向信号（只读）· 转化（审批排队的写入）',
  'integrations.row.crmAccess': '读 · 受门控的写',
  'integrations.row.email': '邮箱',
  'integrations.row.emailUsage': '外联',
  'integrations.row.emailAccess': '受审批门控的发送',
  'integrations.row.googleAds': 'Google Ads',
  'integrations.row.adsUsage': '广告',
  'integrations.row.adsAccess': 'v1.0 中只读',
  'integrations.row.linkedinAds': 'LinkedIn Ads',
  'integrations.footer': 'OAuth 连接流程随 v3.2 代码对齐后续任务接入；本页说明每个集成的用途与权限。',
}
