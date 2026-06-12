"use client";

import { useActionState } from "react";
import { Link2, Plus } from "lucide-react";

import { addLinkItem } from "@/app/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TabsContent } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";

const initialState = {
  ok: false,
  message: "",
};

export function AddLinkForm() {
  const [state, formAction, isPending] = useActionState(
    addLinkItem,
    initialState
  );

  return (
    <form action={formAction} className="space-y-3">
      <TabsContent value="link" className="mt-0 space-y-3">
        <Input
          name="source_url"
          placeholder="https://example.com/article"
          disabled={isPending}
        />

        <Textarea
          name="note"
          placeholder="补充一点你的收藏理由"
          className="min-h-24 resize-none"
          disabled={isPending}
        />
      </TabsContent>

      {state.message ? (
        <div
          className={
            state.ok
              ? "rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
              : "rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive"
          }
        >
          {state.message}
        </div>
      ) : null}

      <Button type="submit" className="mt-2 w-full" disabled={isPending}>
        {isPending ? (
          "正在新增..."
        ) : (
          <>
            <Plus className="size-4" />
            新增链接收藏
          </>
        )}
      </Button>

      <div className="flex items-center gap-2 text-xs text-muted-foreground">
        <Link2 className="size-3.5" />
        <span>当前先接入链接收藏，文字和图片后续继续补。</span>
      </div>
    </form>
  );
}
