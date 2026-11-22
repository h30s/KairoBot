"use client"

import { Button } from "@kairobot/ui/components/button"
import { Input } from "@kairobot/ui/components/input"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@kairobot/ui/components/input-group"
import { Spinner } from "@kairobot/ui/components/spinner"
import { Textarea } from "@kairobot/ui/components/textarea"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import * as React from "react"
import {
  Check,
  Plus as IconPlus,
  Search as IconSearch,
  Trash2 as IconTrash,
  X,
} from "reicon-react"

import { getApiBaseUrl, getAuthHeaders as getBaseAuthHeaders } from "@/lib/api"

export interface MemoryItem {
  id: string
  agentId: string
  key: string
  content: string
  category: string
  updatedAt: string
}

interface AgentMemoryContentProps {
  agentId: string
  agentName?: string
}

function getAuthHeaders(): Record<string, string> {
  return {
    "Content-Type": "application/json",
    ...getBaseAuthHeaders(),
  }
}

export function AgentMemoryContent({
  agentId,
  agentName,
}: AgentMemoryContentProps) {
  const queryClient = useQueryClient()
  const [search, setSearch] = React.useState("")
  const [newKey, setNewKey] = React.useState("")
  const [newContent, setNewContent] = React.useState("")
  const [newCategory, setNewCategory] = React.useState("general")
  const [isAdding, setIsAdding] = React.useState(false)

  const apiBaseUrl = getApiBaseUrl()

  const { data: memories = [], isLoading } = useQuery({
    queryKey: ["memories", agentId, search],
    enabled: Boolean(agentId),
    queryFn: async () => {
      const url = new URL(`${apiBaseUrl}/api/memories`)
      url.searchParams.set("agentId", agentId)
      if (search.trim()) url.searchParams.set("query", search.trim())
      const res = await fetch(url.toString(), {
        headers: getAuthHeaders(),
        credentials: "include",
      })
      if (!res.ok) return []
      const json = await res.json()
      return (json.memories || []) as MemoryItem[]
    },
  })

  const addMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`${apiBaseUrl}/api/memories`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({
          agentId,
          key: newKey.trim(),
          content: newContent.trim(),
          category: newCategory.trim() || "general",
        }),
      })
      if (!res.ok) throw new Error("Failed to save memory")
      return res.json()
    },
    onSuccess: () => {
      setNewKey("")
      setNewContent("")
      setNewCategory("general")
      setIsAdding(false)
      queryClient.invalidateQueries({ queryKey: ["memories", agentId] })
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(
        `${apiBaseUrl}/api/memories/${id}?agentId=${agentId}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
          credentials: "include",
        }
      )
      if (!res.ok) throw new Error("Failed to delete memory")
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["memories", agentId] })
    },
  })

  return (
    <div className="flex h-full flex-col gap-4 px-3">
      <div className="flex items-center gap-2">
        <InputGroup className="h-9.5 flex-1 rounded-full! border border-line bg-control shadow-none! ring-0">
          <InputGroupAddon>
            <IconSearch className="text-ink-tertiary" />
          </InputGroupAddon>
          <InputGroupInput
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={`Search ${agentName || "agent"}'s memories...`}
            className="text-[13px]"
          />
        </InputGroup>
        <Button
          size="icon"
          className="rounded-full"
          onClick={() => setIsAdding(!isAdding)}
        >
          {isAdding ? <X /> : <IconPlus />}
        </Button>
      </div>

      {isAdding && (
        <div className="space-y-3 rounded-[14px] bg-control p-4">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] font-medium text-muted-foreground">
                Key / Topic
              </label>
              <Input
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="e.g. user_preference"
                className="mt-2 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-medium text-muted-foreground">
                Category
              </label>
              <Input
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="general, facts, rules..."
                className="mt-2 text-xs"
              />
            </div>
          </div>
          <div className="grid gap-2">
            <label className="text-[11px] font-medium text-muted-foreground">
              Memory Content
            </label>
            <Textarea
              value={newContent}
              onChange={(e) => setNewContent(e.target.value)}
              placeholder="What should this agent remember?"
              rows={2}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button
              size="sm"
              disabled={
                !newKey.trim() || !newContent.trim() || addMutation.isPending
              }
              onClick={() => addMutation.mutate()}
            >
              Save
              {addMutation.isPending ? (
                <Spinner className="size-3" />
              ) : (
                <Check />
              )}
            </Button>
          </div>
        </div>
      )}

      <div className="flex-1 space-y-2 overflow-y-auto">
        {isLoading ? (
          <div className="flex h-32 items-center justify-center">
            <Spinner className="size-5" />
          </div>
        ) : memories.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center gap-1.5 text-center text-xs text-muted-foreground">
            <p className="font-medium text-foreground">No memories saved yet</p>
            <p className="max-w-xs text-[11px]">
              This agent can automatically save memories during conversations,
              or you can add them manually above.
            </p>
          </div>
        ) : (
          memories.map((m) => (
            <div
              key={m.id}
              className="group relative rounded-[14px] bg-control p-3.5 transition-colors hover:bg-raised"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-semibold text-foreground">
                      {m.key}
                    </span>
                    <span className="rounded-[6px] bg-ink/[0.07] px-1.5 py-0.5 text-[10.5px] font-medium text-ink-tertiary">
                      {m.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed break-words whitespace-pre-wrap text-muted-foreground">
                    {m.content}
                  </p>
                  <p className="mt-1 text-[10px] text-muted-foreground/60">
                    Updated {new Date(m.updatedAt).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                  onClick={() => deleteMutation.mutate(m.id)}
                  title="Delete memory"
                >
                  <IconTrash className="size-3.5" />
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
