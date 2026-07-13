import type { Metadata } from "next";
import { headers } from "next/headers";
import "./globals.css";

export const dynamic = "force-dynamic";

const LOCAL_HOST = /^(?:localhost|127\.0\.0\.1)(?::\d+)?$/i;
const SITES_HOST = /^(?:[a-z0-9-]+\.)*(?:openai\.site|pages\.dev)$/i;

function safeOrigin(host: string | null) {
  const configuredOrigin = process.env.SITE_URL;
  if (configuredOrigin) {
    try {
      const url = new URL(configuredOrigin);
      if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password) return new URL(url.origin);
    } catch {
      // Ignore invalid deployment configuration and continue to the strict host allowlist.
    }
  }
  const normalizedHost = host?.trim() ?? "";
  if (!LOCAL_HOST.test(normalizedHost) && !SITES_HOST.test(normalizedHost)) {
    return new URL("http://localhost:3000");
  }
  return new URL(`${LOCAL_HOST.test(normalizedHost) ? "http" : "https"}://${normalizedHost}`);
}

export async function generateMetadata(): Promise<Metadata> {
  const requestHeaders = await headers();
  const base = safeOrigin(requestHeaders.get("host"));
  return {
    metadataBase: base,
    title: "Pixel Runner — Run Fast. Jump Higher.",
    description: "六个像素世界，一场终极 Boss 战。无需下载，直接在浏览器开跑。",
    icons: { icon: "/favicon.svg", shortcut: "/favicon.svg" },
    openGraph: { title: "Pixel Runner", description: "NO CHECKPOINTS. PURE SKILL.", type: "website", url: base, images: [new URL("/og.png", base).toString()] },
    twitter: { card: "summary_large_image", title: "Pixel Runner", description: "RUN FAST. JUMP HIGHER. TRY AGAIN.", images: [new URL("/og.png", base).toString()] },
  };
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
