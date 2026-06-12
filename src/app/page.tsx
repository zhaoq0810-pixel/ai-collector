import type { ComponentType } from "react";
import {
  BookmarkPlus,
  CalendarDays,
  ExternalLink,
  FileText,
  ImageIcon,
  Link2,
  Plus,
  Search,
  Sparkles,
  Tags,
} from "lucide-react";

import { AddLinkForm } from "@/components/add-link-form";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { CollectionType } from "@/types/collection";

type ItemRow = {
  id: string;
  content_type: string;
  title: string | null;
  original_text: string | null;
  summary: string | null;
  source_url: string | null;
  source_platform: string | null;
  source_title: string | null;
  category: string | null;
  created_at: string | null;
};

type CollectionViewItem = {
  id: string;
  title: string;
  summary: string;
  type: CollectionType;
  platform: string;
  tags: string[];
  sourceUrl: string | null;
  createdAt: string;
};

const typeMeta: Record<
  CollectionType,
  { label: string; icon: ComponentType<{ className?: string }> }
> = {
  link: { label: "链接", icon: Link2 },
  text: { label: "文字", icon: FileText },
  image: { label: "图片", icon: ImageIcon },
};

function formatCreatedAt(value: string | null): string {
  if (!value) {
    return "未知时间";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getHostname(sourceUrl: string | null): string {
  if (!sourceUrl) {
    return "未分类";
  }

  try {
    const url = new URL(sourceUrl);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return "外部链接";
  }
}

function getTitle(sourceUrl: string | null): string {
  if (!sourceUrl) {
    return "未命名收藏";
  }

  try {
    const url = new URL(sourceUrl);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return sourceUrl;
  }
}

function normalizeCollectionType(contentType: string | null): CollectionType {
  if (contentType === "image") {
    return "image";
  }

  if (contentType === "text") {
    return "text";
  }

  return "link";
}

function toViewItem(row: ItemRow): CollectionViewItem {
  const sourceUrl = row.source_url;

  const title =
    row.title || row.source_title || getTitle(sourceUrl) || "未命名收藏";

  return {
    id: row.id,
    title,
    summary: row.summary || row.original_text || sourceUrl || "暂无摘要",
    type: normalizeCollectionType(row.content_type),
    platform: row.source_platform || row.category || getHostname(sourceUrl),
    tags: row.category ? [row.category] : [],
    sourceUrl,
    createdAt: formatCreatedAt(row.created_at),
  };
}

export default async function Home() {
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from("items")
    .select(
      "id,content_type,title,original_text,summary,source_url,source_platform,source_title,category,created_at"
    )
    .order("created_at", { ascending: false })
    .limit(50);

  const collections = ((data ?? []) as ItemRow[]).map(toViewItem);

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
            <span>{collections.length} 条收藏</span>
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
                当前已按真实 items 表结构接入 Supabase 写入
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Tabs defaultValue="link" className="gap-4">
                <TabsList className="grid h-9 w-full grid-cols-3 rounded-lg">
                  <TabsTrigger value="link" className="gap-1.5">
                    <Link2 className="size-3.5" />
                    链接
                  </TabsTrigger>

                  <TabsTrigger value="text" className="gap-1.5" disabled>
                    <FileText className="size-3.5" />
                    文字
                  </TabsTrigger>

                  <TabsTrigger value="image" className="gap-1.5" disabled>
                    <ImageIcon className="size-3.5" />
                    图片
                  </TabsTrigger>
                </TabsList>

                <AddLinkForm />
              </Tabs>
            </CardContent>
          </Card>

          <div className="space-y-4">
            <div className="flex flex-col gap-3 rounded-lg border border-white/70 bg-white/70 p-3 shadow-sm backdrop-blur sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="搜索标题、摘要或标签，下一步接入"
                  className="pl-9"
                  disabled
                />
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Tags className="size-4 text-primary" />
                <span>Supabase 收藏列表</span>
              </div>
            </div>

            {error ? (
              <Card className="rounded-lg border-destructive/30 bg-destructive/5 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-base text-destructive">
                    Supabase 读取失败
                  </CardTitle>
                  <CardDescription className="break-all text-destructive/80">
                    {error.message}
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : collections.length === 0 ? (
              <Card className="rounded-lg border-white/80 bg-white/82 shadow-sm backdrop-blur">
                <CardHeader>
                  <CardTitle className="text-base">暂无收藏</CardTitle>
                  <CardDescription>
                    如果你已经登录，可以在左侧新增一个链接收藏。
                    如果提示未登录，下一步需要接入匿名登录或邮箱登录。
                  </CardDescription>
                </CardHeader>
              </Card>
            ) : (
              <div className="space-y-3">
                {collections.map((item) => {
                  const meta = typeMeta[item.type];
                  const Icon = meta.icon;

                  return (
                    <Card
                      key={item.id}
                      className="rounded-lg border-white/80 bg-white/82 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <CardHeader className="space-y-3">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0 space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant="secondary"
                                className="gap-1 rounded-full"
                              >
                                <Icon className="size-3" />
                                {meta.label}
                              </Badge>

                              <span className="text-xs text-muted-foreground">
                                {item.platform}
                              </span>
                            </div>

                            <CardTitle className="line-clamp-2 text-lg">
                              {item.title}
                            </CardTitle>
                          </div>

                          {item.sourceUrl ? (
                            <Button
                              asChild
                              variant="outline"
                              size="sm"
                              className="shrink-0 gap-1.5"
                            >
                              <a
                                href={item.sourceUrl}
                                target="_blank"
                                rel="noreferrer"
                              >
                                打开
                                <ExternalLink className="size-3.5" />
                              </a>
                            </Button>
                          ) : null}
                        </div>

                        <CardDescription className="line-clamp-3 leading-6">
                          {item.summary}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex flex-wrap gap-2">
                          {item.tags.length > 0 ? (
                            item.tags.map((tag) => (
                              <Badge
                                key={tag}
                                variant="outline"
                                className="rounded-full bg-background/70"
                              >
                                #{tag}
                              </Badge>
                            ))
                          ) : (
                            <Badge
                              variant="outline"
                              className="rounded-full bg-background/70 text-muted-foreground"
                            >
                              #未分类
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <CalendarDays className="size-3.5" />
                          <span>{item.createdAt}</span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
