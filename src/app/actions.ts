"use server";

import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "@/lib/supabase/server";

type AddLinkState = {
  ok: boolean;
  message: string;
};

function getHostname(value: string): string | null {
  try {
    const url = new URL(value);
    return url.hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

export async function addLinkItem(
  _previousState: AddLinkState,
  formData: FormData
): Promise<AddLinkState> {
  const rawUrl = String(formData.get("source_url") || "").trim();
  const note = String(formData.get("note") || "").trim();

  if (!rawUrl) {
    return {
      ok: false,
      message: "请输入链接地址",
    };
  }

  let normalizedUrl = rawUrl;

  if (!/^https?:\/\//i.test(normalizedUrl)) {
    normalizedUrl = `https://${normalizedUrl}`;
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(normalizedUrl);
  } catch {
    return {
      ok: false,
      message: "链接格式不正确",
    };
  }

  const supabase = await createServerSupabaseClient();

  let userId: string | null = null;

  /**
   * 先尝试读取当前用户。
   * 未登录时，Supabase 可能返回 Auth session missing，这是正常情况。
   */
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    userId = user.id;
  }

  /**
   * 如果没有登录用户，就自动匿名登录。
   * 前提：Supabase 后台需要开启 Anonymous Sign-Ins。
   */
  if (!userId) {
    const { data: signInData, error: signInError } =
      await supabase.auth.signInAnonymously();

    if (signInError) {
      return {
        ok: false,
        message: `匿名登录失败：${signInError.message}。请先在 Supabase Authentication Providers 里开启 Anonymous Sign-Ins。`,
      };
    }

    if (!signInData.user) {
      return {
        ok: false,
        message: "匿名登录失败：没有拿到用户信息。",
      };
    }

    userId = signInData.user.id;
  }

  const hostname = getHostname(parsedUrl.toString());
  const title = hostname || parsedUrl.toString();

  const { error } = await supabase.from("items").insert({
    user_id: userId,
    content_type: "link",
    title,
    source_title: title,
    source_url: parsedUrl.toString(),
    source_platform: hostname,
    original_text: note || null,
    summary: note || null,
    status: "inbox",
    importance: "medium",
  });

  if (error) {
    return {
      ok: false,
      message: `新增失败：${error.message}`,
    };
  }

  revalidatePath("/");

  return {
    ok: true,
    message: "新增收藏成功",
  };
}
