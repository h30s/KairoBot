"use client";

import * as React from "react";
import { Markdown } from "@/components/shared/markdown";
import { ArtifactCard } from "@/modules/artifacts/artifact-card";
import type { ParsedArtifact } from "@/modules/artifacts/parser";
import { MessageReactions } from "./message-reactions";

interface MessagePartItem {
  partId: string;
  segments: Array<{
    id: string;
    type: "text" | "artifact";
    text?: string;
    artifact?: ParsedArtifact;
  }>;
}

interface MessagePartsViewProps {
  messageParts: MessagePartItem[];
  reactions: string[];
  agentName: string;
  onOpenArtifact?: (artifact: ParsedArtifact) => void;
  onReact?: (emoji: string, origin?: { x: number; y: number }) => void;
}

export function MessagePartsView({
  messageParts,
  reactions,
  agentName,
  onOpenArtifact,
  onReact,
}: MessagePartsViewProps) {
  const orderedParts = React.useMemo(() => {
    return messageParts.map((part) => {
      const textSegments = part.segments.filter(
        (s) => s.type === "text" && s.text,
      );
      const artifactSegments = part.segments.filter(
        (s) => s.type === "artifact" && s.artifact,
      );
      return {
        ...part,
        segments: [...textSegments, ...artifactSegments],
      };
    });
  }, [messageParts]);

  return (
    <>
      {orderedParts.map((part, partIndex) => {
        const isLastPart = partIndex === orderedParts.length - 1;
        return (
          <React.Fragment key={part.partId}>
            {part.segments.map((seg, segIndex) => {
              const isVeryLastSegment =
                isLastPart && segIndex === part.segments.length - 1;
              if (seg.text) {
                return (
                  <div key={seg.id} className="flex flex-col gap-1">
                    <div className="w-fit max-w-[min(42rem,100%)] rounded-[20px] border border-line bg-bubble-agent px-4 py-2.5">
                      <div className="typeset typeset-chat text-[15px] leading-[1.6] text-ink [&_p:first-child]:mt-0 [&_p:last-child]:mb-0">
                        <Markdown>{seg.text}</Markdown>
                      </div>
                    </div>
                    {isVeryLastSegment && (
                      <MessageReactions
                        reactions={reactions}
                        align="start"
                        isUser={false}
                        agentName={agentName}
                        onReact={onReact}
                      />
                    )}
                  </div>
                );
              }
              if (seg.type === "artifact" && seg.artifact) {
                const artifact = seg.artifact;
                if (!artifact.type) return null;
                return (
                  <div key={seg.id} className="relative w-full max-w-[85%]">
                    <ArtifactCard
                      artifact={artifact}
                      onClick={() => onOpenArtifact?.(artifact)}
                    />
                    {isVeryLastSegment && (
                      <MessageReactions
                        reactions={reactions}
                        align="start"
                        isUser={false}
                        agentName={agentName}
                        onReact={onReact}
                      />
                    )}
                  </div>
                );
              }
              return null;
            })}
          </React.Fragment>
        );
      })}
    </>
  );
}
