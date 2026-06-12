# AI Collector

AI 万物收藏知识库。MVP 目标是收藏链接、文字、图片，并通过 AI 做摘要、分类和标签整理。后续会支持关联或导入外部平台收藏内容，例如 B 站收藏夹、YouTube 播放列表 / 收藏、GitHub Stars、小红书 / 抖音链接收藏等。

## 技术栈

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Supabase
- OpenAI-compatible AI API（占位，暂未接入）

## 本阶段内容

- 初始化 Next.js 项目骨架
- 使用 `src` 目录结构
- 配置 `@/*` 路径别名
- 初始化 shadcn/ui 并添加基础组件
- 创建静态首页和 mock 收藏列表
- 配置 OpenAI-compatible AI 占位环境变量
- 预留 GitHub、Google 等外部平台 OAuth 配置
- 创建 Supabase browser / server / admin client 基础工具
- 添加 Supabase Database 类型占位和类型生成脚本

当前页面不连接真实业务数据，不调用 AI，也没有真实新增或导入逻辑。

## 启动

```bash
npm run dev
```

打开 http://localhost:3000 查看首页。

## 环境变量

复制 `.env.example` 为 `.env.local`，再填入本地真实配置。不要把 `.env.local`、真实 API key 或 Supabase service role key 提交到 Git。

Supabase 浏览器端和普通服务端请求使用：

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

服务端特权任务使用：

```bash
SUPABASE_SERVICE_ROLE_KEY=
```

生成 Supabase 类型时使用：

```bash
SUPABASE_PROJECT_ID=
```

`SUPABASE_SERVICE_ROLE_KEY` 只允许服务端 admin client 使用，不要暴露到浏览器，也不要在客户端组件中导入 admin client。普通用户请求使用 browser/server client，只有后台特权任务才使用 admin client。`OPENAI_API_KEY`、`OPENAI_BASE_URL`、`OPENAI_MODEL` 目前只是占位变量，本阶段没有接入 AI 调用。

## Supabase 类型

[src/lib/supabase/database.types.ts](src/lib/supabase/database.types.ts) 当前是临时占位类型。等远程 Supabase migration 应用完成，并配置好 `SUPABASE_PROJECT_ID` 后，再运行：

```bash
npm run supabase:types
```

该命令会用 `supabase gen types typescript` 替换本地类型文件，运行前需要本机已安装 Supabase CLI。`.env.local` 中的 `SUPABASE_PROJECT_ID` 不一定会自动注入 npm script，建议先在当前 shell 中显式设置：

```bash
export SUPABASE_PROJECT_ID=xxx
npm run supabase:types
```

Windows PowerShell：

```powershell
$env:SUPABASE_PROJECT_ID="xxx"
npm run supabase:types
```
