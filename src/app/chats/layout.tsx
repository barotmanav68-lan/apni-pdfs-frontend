import type { Metadata } from "next";
import { buildMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildMetadata({
  title: "WhatsApp Chat to PDF & HTML Converter",
  description:
    "Convert exported WhatsApp .zip or .txt chat archives to offline HTML transcripts with playable voice notes and photos. Free, private, no signup.",
  canonical: "/chats",
  keywords: ["whatsapp to pdf", "chat archive converter", "export whatsapp chat", "chat to html"],
});

export default function ChatsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
