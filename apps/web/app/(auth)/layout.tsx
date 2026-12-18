import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AsciiKairoBotMark } from "@/components/shared/ascii-kairobot-mark";
import { authClient } from "@/lib/auth-client";
import { AsciiChatBackground } from "@/modules/conversations/components/ascii-chat-background";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let hasSession = false;
  try {
    const data = await authClient.getSession({
      fetchOptions: {
        headers: await headers(),
      },
    });
    hasSession = Boolean(data.data?.session);
  } catch {
    hasSession = false;
  }
  if (hasSession) return redirect("/workspace");
  return (
    <div className="relative flex min-h-svh w-full items-center justify-center overflow-hidden bg-app px-4 py-10">
      <AsciiChatBackground />
      <AsciiKairoBotMark />
      <div className="relative z-10 flex w-full justify-center">
        {children}
      </div>
    </div>
  );
}
