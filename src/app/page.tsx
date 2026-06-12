import {
  BookmarkPlus,
  CalendarDays,
  FileText,
  ImageIcon,
  Link2,
  Plus,
  Search,
  Sparkles,
  Tags,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import type { CollectionItem, CollectionType } from "@/types/collection";

const collections: CollectionItem[] = [
  {
    id: "1",
    title: "Next.js App Router 数据加载备忘",
    summary:
      "整理了 Server Component、Route Handler 和缓存策略的关键差异，适合后续做项目架构决策时回看。",
    type: "link",
    platform: "GitHub",
    tags: ["Next.js", "架构", "前端"],
    createdAt: "今天 21:30",
  },
  {
    id: "2",
    title: "产品想法：收藏不是仓库，而是第二大脑入口",
    summary:
      "把碎片信息先收进来，再通过摘要、分类和标签降低整理成本，让收藏真正变成可检索的知识资产。",
    type: "text",
    platform: "手动输入",
    tags: ["产品", "知识管理", "MVP"],
    createdAt: "今天 18:12",
  },
  {
    id: "3",
    title: "AI 工具对比截图",
    summary:
      "一张关于多款 AI 工具定价和使用场景的截图，后续可以拆成采购评估清单。",
    type: "image",
    platform: "截图",
    tags: ["AI 工具", "调研", "图片"],
    createdAt: "昨天 23:48",
  },
];

const typeMeta: Record<
  CollectionType,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  link: { label: "链接", icon: Link2 },
  text: { label: "文字", icon: FileText },
  image: { label: "图片", icon: ImageIcon },
};

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,oklch(0.94_0.08_184),transparent_32rem),linear-gradient(135deg,oklch(0.99_0.005_230),oklch(0.96_0.018_255))] px-4 py-6 text-foreground sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
        <header className="flex flex-col gap-4 rounded-lg border border-white/70 bg-white/75 p-5 shadow-sm backdrop-blur md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl space-y-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs font-medium text-primary">
              <Sparkles className="size-3.5" />
              AI Collector
            </div>
            <div className="space-y-2">
              <h1 className="text-3xl font-semibold tracking-normal text-balance sm:text-4xl">
                AI 万物收藏知识库
              </h1>
              <p className="text-base leading-7 text-muted-foreground sm:text-lg">
                收藏链接、文字、截图，让 AI 帮你整理知识
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 rounded-lg border bg-background/80 px-3 py-2 text-sm text-muted-foreground">
            <BookmarkPlus className="size-4 text-primary" />
            <span>3 条收藏</span>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <Card className="rounded-lg border-white/80 bg-white/82 shadow-sm backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="size-4 text-primary" />
                新增收藏
              </CardTitle>
              <CardDescription>
                先收进来，再交给 AI 做摘要、分类和标签
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="link" className="gap-4">
                <TabsList className="grid h-9 w-full grid-cols-3 rounded-lg">
                  <TabsTrigger value="link" className="gap-1.5">
                    <Link2 className="size-3.5" />
                    链接
                  </TabsTrigger>
                  <TabsTrigger value="text" className="gap-1.5">
                    <FileText className="size-3.5" />
                    文字
                  </TabsTrigger>
                  <TabsTrigger value="image" className="gap-1.5">
                    <ImageIcon className="size-3.5" />
                    图片
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="link" className="space-y-3">
                  <Input placeholder="https://example.com/article" />
                  <Textarea
                    placeholder="补充一点你的收藏理由"
                    className="min-h-24 resize-none"
                  />
                </TabsContent>

                <TabsContent value="text" className="space-y-3">
                  <Input placeholder="给这段文字起个标题" />
                  <Textarea
                    placeholder="粘贴笔记、灵感或摘录"
                    className="min-h-32 resize-none"
                  />
                </TabsContent>

                <TabsContent value="image" className="space-y-3">
                  <div className="flex min-h-32 items-center justify-center rounded-lg border border-dashed border-primary/30 bg-primary/6 px-4 text-center text-sm text-muted-foreground">
                    拖入截图或选择图片
                  </div>
                  <Input placeholder="图片说明" />
                </TabsContent>

                <Button type="button" className="mt-2 w-full">
                  <Plus data-icon="inline-start" />
                  新增收藏
                </Button>
              </Tabs>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="flex flex-col gap-3 rounded-lg border border-white/70 bg-white/70 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="搜索标题、摘要或标签"
                  className="pl-9"
                />
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Tags className="size-4 text-primary" />
                <span>mock 收藏列表</span>
              </div>
            </div>

            <div className="space-y-3">
              {collections.map((item) => {
                const TypeIcon = typeMeta[item.type].icon;

                return (
                  <Card
                    key={item.id}
                    className="rounded-lg border-white/80 bg-white/86 shadow-sm transition-transform hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <CardHeader className="gap-3">
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-2">
                          <CardTitle>{item.title}</CardTitle>
                          <CardDescription className="leading-6">
                            {item.summary}
                          </CardDescription>
                        </div>
                        <Badge
                          variant="outline"
                          className="w-fit border-primary/25 bg-primary/8 text-primary"
                        >
                          <TypeIcon className="size-3" />
                          {typeMeta[item.type].label}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <Badge
                          variant="secondary"
                          className="bg-cyan-50 text-cyan-800"
                        >
                          {item.platform}
                        </Badge>
                        {item.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="outline"
                            className="bg-background/80"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                      <Separator />
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <CalendarDays className="size-3.5" />
                        <span>{item.createdAt}</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      </div>
      </main>
  );
}
