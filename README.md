# Math Learning Platform - 小学数学学习平台

交互式小学数学学习平台，涵盖 **34 个经典数学题型**，提供动态可视化、AI 解析、变式练习和语音朗读等功能。

> 帮助小学生通过直观的动画交互理解数学概念，让抽象的公式变得看得见、摸得着。

## 功能特性

- **34 个经典题型** — 涵盖数论代数、行程运动、几何面积、立体体积、应用综合五大分类
- **动态可视化** — 每种题型配有专属 SVG 动画，支持多阶段演示和交互式参数调节
- **AI 解析** — 自动生成题目解析和分步解题过程
- **变式练习** — 基于题型模板随机生成练习题，支持答案校验和错题分析
- **语音朗读** — 集成 Web Speech API，题目内容一键朗读
- **响应式设计** — 适配桌面端和移动端，导航栏自适应折叠

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Next.js 14.2.5 (App Router) |
| 语言 | TypeScript 5 |
| UI | React 18 + Tailwind CSS 3 |
| 动画 | GSAP 3.12 |
| 语音 | Web Speech API |
| 部署 | Docker + Nginx 反向代理 |

## 项目结构

```
math_lab/
├── app/                        # Next.js App Router 页面
│   ├── layout.tsx              # 根布局（导航栏 + 页脚）
│   ├── page.tsx                # 首页 — 题库浏览（年级筛选、分类、搜索）
│   ├── globals.css             # 全局样式
│   ├── lab/page.tsx            # 数学实验室 — 交互式数值控制
│   ├── practice/page.tsx       # AI 练习 — 题目生成与作答
│   ├── profile/page.tsx        # 学习进度仪表盘
│   └── topic/[id]/page.tsx     # 题目详情 — 可视化 + 解析 + 练习
├── components/                 # React 组件
│   ├── HeaderNav.tsx           # 顶部导航栏（响应式汉堡菜单）
│   ├── TopicCard.tsx           # 题目卡片（年级标签、图标、描述）
│   ├── MathProblemPanel.tsx    # 题目面板（变量滑块、语音朗读）
│   ├── TabbedExplainPanel.tsx  # 三栏解析（数学模型 / AI 解析 / 变式练习）
│   ├── VisualizationEngine.tsx # 可视化引擎（动态加载 34 种图表组件）
│   ├── VisualizationContainer.tsx # 可视化容器（缩放/平移、统计卡片、公式步骤）
│   ├── ZoomableContainer.tsx   # 缩放平移容器（鼠标滚轮 + 拖拽）
│   ├── TopicVisualizations.tsx # 基础可视化组件集合（30+ 题型）
│   ├── EnhancedVisualizations.tsx # 增强可视化组件（和差、差倍、鸡兔等）
│   ├── SumDifferenceTeaching.tsx   # 和差问题交互式教学（6 阶段动画）
│   └── Volume3DVisualizations.tsx  # 3D 立体图形可视化（长方体、正方体、圆柱体）
├── core/                       # 核心业务逻辑
│   ├── mathEngine.ts           # 数学计算引擎（34 种题型的结果计算）
│   ├── topicEngine.ts          # 题目会话管理（状态历史、公式求值）
│   ├── generator.ts            # 出题引擎（随机参数、分步解析、错题分析）
│   ├── formatter.ts            # 数值格式化（大数、百分数、时间、速度等）
│   └── animations.ts           # GSAP 动画工具（进度条、数字变化、卡片入场等）
├── lib/
│   └── topics.ts               # 34 个题型定义（元数据、模型、交互参数）
├── public/                     # 静态资源目录
├── Dockerfile                  # 多阶段构建（Node 20 Alpine）
├── docker-compose.yml          # 服务编排（应用 + Nginx）
├── nginx.conf                  # Nginx 反向代理配置（WebSocket 支持）
├── deploy.sh                   # Docker 一键部署脚本
├── next.config.js              # Next.js 配置
├── tailwind.config.js          # Tailwind 主题配置（自定义色板、动画）
├── postcss.config.js           # PostCSS 插件配置
├── tsconfig.json               # TypeScript 配置
└── package.json                # 依赖与脚本
```

## 支持的数学题型（34 个）

### 数论与代数
| 题型 | 适用年级 | 核心公式 |
|------|----------|----------|
| 和差问题 | 3-4 | A = (和 + 差) ÷ 2, B = (和 - 差) ÷ 2 |
| 和倍问题 | 3-4 | 小数 = 和 ÷ (倍数 + 1) |
| 差倍问题 | 3-4 | 小数 = 差 ÷ (倍数 - 1) |
| 倍数问题 | 3 | A × B = 积 |
| 余数问题 | 3-4 | 被除数 = 除数 × 商 + 余数 |
| 平均数问题 | 4-5 | 平均数 = 总数 ÷ 个数 |
| 归一问题 | 4 | 单一量 = 总量 ÷ 数量 |
| 归总问题 | 4 | 总量 = 单一量 × 数量 |
| 份数问题 | 3-4 | 每份数 = 总数 ÷ 份数 |
| 还原问题 | 4-5 | 原数 = (结果 × 除 ÷ 乘) - 加 + 减 |
| 鸡兔同笼 | 4-5 | 2×鸡 + 4×兔 = 总腿数 |
| 年龄问题 | 4-5 | 年龄差永远不变 |
| 分数问题 | 5-6 | 分数加减乘除运算 |
| 百分数问题 | 6 | 百分数 = 部分量 ÷ 总量 |
| 比例问题 | 6 | a : b = c : d, ad = bc |

### 行程与运动
| 题型 | 适用年级 | 核心公式 |
|------|----------|----------|
| 行程问题 | 4-5 | 速度 × 时间 = 路程 |
| 相遇问题 | 5-6 | (速度A + 速度B) × 时间 = 路程 |
| 追及问题 | 5-6 | (快速度 - 慢速度) × 时间 = 距离 |
| 火车过桥 | 5-6 | 过桥时间 = (车长 + 桥长) ÷ 速度 |
| 流水行船 | 5-6 | 顺流速度 = 船速 + 水流速度 |

### 几何与面积
| 题型 | 适用年级 | 核心公式 |
|------|----------|----------|
| 长方形面积 | 3-4 | 长 × 宽 = 面积 |
| 正方形面积 | 3-4 | 边长² = 面积 |
| 三角形面积 | 5 | 底 × 高 ÷ 2 = 面积 |
| 梯形面积 | 5 | (上底 + 下底) × 高 ÷ 2 = 面积 |
| 平行四边形 | 5 | 底 × 高 = 面积 |
| 圆形面积 | 6 | π × 半径² = 面积 |
| 组合图形 | 5-6 | 分块求和 |

### 立体与体积
| 题型 | 适用年级 | 核心公式 |
|------|----------|----------|
| 长方体体积 | 5-6 | 长 × 宽 × 高 = 体积 |
| 正方体体积 | 5-6 | 边长³ = 体积 |
| 圆柱体体积 | 6 | π × 半径² × 高 = 体积 |

### 应用与综合
| 题型 | 适用年级 | 核心公式 |
|------|----------|----------|
| 植树问题 | 4-5 | 两端都栽：棵数 = 间隔数 + 1 |
| 盈亏问题 | 4-5 | 人数 = (盈 + 亏) ÷ 两次分配差 |
| 容斥原理 | 5-6 | 总数 = A + B - 既A又B |
| 抽屉原理 | 5-6 | 至少数 = 物体数 ÷ 抽屉数（进一法） |
| 钟表问题 | 5-6 | 夹角 = \|时针角度 - 分针角度\| |
| 方阵问题 | 4-5 | 外层人数 = (边长 - 1) × 4 |
| 工程问题 | 6 | 合作时间 = 总量 ÷ (效率A + 效率B) |

## 核心模块说明

### 数学计算引擎 (`core/mathEngine.ts`)
为 34 种题型提供计算函数。接收 `MathState` 对象（包含题目所有变量），返回 `MathResult`（计算结果）。每个题型有独立的计算逻辑，支持实时参数调整后重新计算。

### 出题引擎 (`core/generator.ts`)
基于题型定义生成随机练习题。功能包括：
- 在指定范围内随机生成变量值
- 生成分步解题说明
- 错题分析：对比用户答案与正确答案，指出错误环节

### 可视化引擎 (`components/VisualizationEngine.tsx`)
使用 Next.js 动态导入（`dynamic import`）按需加载可视化组件，避免首屏加载所有 34 种图表。每种题型有专属的 SVG 可视化，支持：
- 多阶段动画演示
- 交互式参数控制（滑块、输入框）
- 统计数据卡片和公式推导展示

### 动画系统 (`core/animations.ts`)
基于 GSAP 封装的动画工具集，提供进度条、数字滚动、卡片入场、强调效果、颜色渐变、路径动画等统一接口。

## 快速开始

### 环境要求
- Node.js >= 20
- npm >= 10

### 本地开发

```bash
cd math_lab

# 安装依赖
npm install

# 启动开发服务器（默认 http://localhost:3000）
npm run dev

# 构建生产版本
npm run build

# 启动生产服务器
npm start

# 代码检查
npm run lint
```

## Docker 部署

### 使用部署脚本

```bash
cd math_lab
chmod +x deploy.sh
./deploy.sh
```

脚本会自动检查 Docker 环境、创建目录、配置域名、启动容器并验证服务状态。

### 手动部署

```bash
cd math_lab

# 构建并启动
docker-compose up -d --build

# 查看日志
docker-compose logs -f

# 重启服务
docker-compose restart

# 停止服务
docker-compose down
```

### Nginx 配置

部署前需修改 `nginx.conf` 中的 `YOUR_DOMAIN` 为实际域名：

```nginx
server {
    listen 80;
    server_name your-domain.com;  # 替换为实际域名

    location / {
        proxy_pass http://math-lab:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 300s;
    }
}
```

### SSL 证书配置

1. 在项目目录创建 `ssl/` 文件夹
2. 放入证书文件：`fullchain.pem` 和 `privkey.pem`
3. 在 `nginx.conf` 中添加 HTTPS 监听和证书路径

## 页面路由

| 路由 | 页面 | 说明 |
|------|------|------|
| `/` | 首页 | 题库浏览，支持年级筛选、分类切换、关键词搜索 |
| `/topic/[id]` | 题目详情 | 左侧题目面板 + 右侧可视化，下方三栏解析 |
| `/lab` | 数学实验室 | 自由输入数值，选择运算，即时查看结果 |
| `/practice` | AI 练习 | 选择题型，生成随机练习，提交答案并查看解析 |
| `/profile` | 学习进度 | 学习仪表盘，展示进度统计和推荐题目 |

## 主题配置

`tailwind.config.js` 中定义了自定义色板：

| 变量 | 用途 | 色值 |
|------|------|------|
| `primary` | 主色（按钮、链接、标题） | 蓝色系 |
| `secondary` | 辅助色（成功状态、标签） | 绿色系 |
| `accent` | 强调色（高亮、徽章） | 紫色系 |
| `surface` | 背景/卡片色 | 灰色系 |

## 贡献指南

欢迎贡献代码！请遵循以下流程：

1. Fork 本仓库
2. 创建特性分支：`git checkout -b feature/your-feature`
3. 编写代码并遵循项目编码规范
4. 提交变更（使用约定式提交信息格式）：
   ```
   feat: 添加新的可视化组件
   fix: 修复和差问题计算溢出
   docs: 更新部署文档
   refactor: 重构可视化引擎加载逻辑
   ```
5. 推送分支：`git push origin feature/your-feature`
6. 创建 Pull Request

### 提交信息规范

项目使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

| 类型 | 说明 |
|------|------|
| `feat` | 新功能 |
| `fix` | Bug 修复 |
| `docs` | 文档更新 |
| `style` | 代码格式（不影响逻辑） |
| `refactor` | 重构（非新功能、非修复） |
| `perf` | 性能优化 |
| `test` | 测试相关 |
| `chore` | 构建/工具链/辅助工具变更 |

详细模板见 [.github/COMMIT_TEMPLATE.md](.github/COMMIT_TEMPLATE.md)。

## 许可

本项目基于 [MIT License](LICENSE) 开源。
