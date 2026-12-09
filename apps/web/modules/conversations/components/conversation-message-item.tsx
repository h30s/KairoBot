"use client";

import {
  ContextMenu,
  ContextMenuTrigger,
} from "@kairobot/ui/components/context-menu";
import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import * as React from "react";
import { getAgentColor } from "@/lib/agent-colors";
import type { ParsedArtifact } from "@/modules/artifacts/parser";
import { parseArtifacts } from "@/modules/artifacts/parser";
import type { MessageItem, ReplyTarget } from "../types";
import {
  getMessageAttachments,
  getMessageImages,
  getMessageText,
} from "../utils";
import { MessageActions } from "./message-item/message-actions";
import { MessageContextMenuContent } from "./message-item/message-context-menu";
import { MessagePartsView } from "./message-item/message-parts-view";
import { MessageReactions } from "./message-item/message-reactions";
import { MessageSelectionToolbar } from "./message-item/message-selection-toolbar";
import { useMessageExport } from "./message-item/use-message-export";
import { useMessageReactions } from "./message-item/use-message-reactions";
import { useMessageSelection } from "./message-item/use-message-selection";
import { UserAttachments } from "./message-item/user-attachments";

interface ConversationMessageItemProps {
  message: MessageItem;
  agentName: string;
  onOpenArtifact?: (artifact: ParsedArtifact) => void;
  onReply?: (target: ReplyTarget) => void;
  onReact?: (messageId: string, emoji: string) => void;
  isStreaming?: boolean;
}

export const ConversationMessageItem = React.memo(
  function ConversationMessageItem({
    message,
    agentName,
    onOpenArtifact,
    onReply,
    onReact,
  }: ConversationMessageItemProps) {
    const isUser = message.role === "user";
    const [isContextOpen, setIsContextOpen] = React.useState(false);
    const bubbleRef = React.useRef<HTMLDivElement>(null);
    const agentColor = React.useMemo(
      () => getAgentColor(agentName || "agent"),
      [agentName],
    );

    const text = getMessageText(message.content);
    const images = React.useMemo(
      () => getMessageImages(message.content),
      [message.content],
    );
    const attachments = React.useMemo(
      () => getMessageAttachments(message.content),
      [message.content],
    );

    const { reactions, handleReaction } = useMessageReactions({
      messageId: message.id,
      isUser,
      text,
      metadata: message.metadata,
      onReact,
      bubbleRef,
    });

    const messageParts = React.useMemo(() => {
      if (isUser) {
        return [
          {
            partId: `usr-${message.id}`,
            segments: [
              { id: `usr-${message.id}`, type: "text" as const, text },
            ],
          },
        ];
      }
      return [
        {
          partId: `asst-${message.id}`,
          segments: parseArtifacts(text).segments,
        },
      ];
    }, [isUser, message.id, text]);

    const { copied, shared, handleCopy, handleShare, handleDownload } =
      useMessageExport({
        messageId: message.id,
        role: message.role,
        createdAt: message.createdAt,
        text,
        isUser,
        agentName,
      });

    const {
      selectedText,
      selectionPosition,
      handleMouseUp,
      handleReplySelected,
      handleReply,
    } = useMessageSelection({
      text,
      isUser,
      agentName,
      messageId: message.id,
      onReply,
      bubbleRef,
    });

    return (
      <ContextMenu
        open={isContextOpen}
        onOpenChange={() => setIsContextOpen(!isContextOpen)}
      >
        <ContextMenuTrigger className="block w-full">
          {isUser ? (
            <div
              data-align="end"
              className="group/message mx-auto flex w-full max-w-[52rem] justify-end px-5 py-1.5"
            >
              <div
                ref={bubbleRef}
                onMouseUp={handleMouseUp}
                className="relative flex max-w-[78%] min-w-0 flex-col items-end gap-1"
              >
                <MessageSelectionToolbar
                  position={selectionPosition}
                  selectedText={selectedText}
                  onReply={() => handleReplySelected()}
                />

                <UserAttachments
                  images={images}
                  attachments={attachments}
                  onOpenArtifact={onOpenArtifact}
                />

                {text && (
                  <p className="w-fit rounded-[20px] border border-line bg-bubble-user px-4 py-2.5 text-[15px] leading-[22px] whitespace-pre-wrap text-bubble-user-ink">
                    {text}
                  </p>
                )}

                <MessageReactions
                  reactions={reactions}
                  align="end"
                  isUser={true}
                  agentName={agentName}
                />

                <div className="min-h-5">
                  <MessageActions
                    isUser={true}
                    createdAt={message.createdAt}
                    onCopy={handleCopy}
                    onShare={handleShare}
                    copied={copied}
                    shared={shared}
                    onReact={handleReaction}
                  />
                </div>
              </div>
            </div>
          ) : (
            <div
              data-align="start"
              className="group/message mx-auto grid w-full max-w-[52rem] grid-cols-[36px_minmax(0,1fr)] gap-x-2.5 gap-y-1 px-5 py-1.5"
            >
              <div className="col-start-2 row-start-1 px-3">
                <span
                  className="text-[13px] leading-[18px] font-medium"
                  style={{ color: agentColor }}
                >
                  {agentName}
                </span>
              </div>

              <div className="col-start-1 row-start-2 flex items-end justify-center pb-0.5">
                <Blobatar
                  name={agentName}
                  alt={agentName}
                  className="size-8! rounded-[10px]!"
                />
              </div>

              <div
                ref={bubbleRef}
                onMouseUp={handleMouseUp}
                className="relative col-start-2 row-start-2 flex min-w-0 flex-col gap-2"
              >
                <MessageSelectionToolbar
                  position={selectionPosition}
                  selectedText={selectedText}
                  onReply={() => handleReplySelected()}
                />

                <MessagePartsView
                  messageParts={messageParts}
                  reactions={reactions}
                  agentName={agentName}
                  onOpenArtifact={onOpenArtifact}
                  onReact={handleReaction}
                />
              </div>

              <div className="col-start-2 row-start-3 min-h-5 px-1">
                <MessageActions
                  isUser={false}
                  createdAt={message.createdAt}
                  onCopy={handleCopy}
                  onShare={handleShare}
                  copied={copied}
                  shared={shared}
                  onReact={handleReaction}
                />
              </div>
            </div>
          )}
        </ContextMenuTrigger>

        <MessageContextMenuContent
          isUser={isUser}
          selectedText={selectedText}
          onCopy={handleCopy}
          onReply={handleReply}
          onShare={handleShare}
          onDownload={handleDownload}
          onReact={handleReaction}
          onClose={() => setIsContextOpen(false)}
        />
      </ContextMenu>
    );
  },
);
