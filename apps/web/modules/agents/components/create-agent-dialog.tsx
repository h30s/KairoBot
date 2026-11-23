"use client";

import { Button } from "@kairobot/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@kairobot/ui/components/dialog";
import { Field, FieldGroup, FieldLabel } from "@kairobot/ui/components/field";
import { Input } from "@kairobot/ui/components/input";
import { Spinner } from "@kairobot/ui/components/spinner";
import { Textarea } from "@kairobot/ui/components/textarea";
import { toast } from "@kairobot/ui/components/toast";
import { Blobatar } from "@kairobot/ui/components/ui/blobatar";
import * as React from "react";
import { useCreateAutoScheduleMutation } from "@/modules/schedules/queries";
import { useAvailableModelsQuery, useCreateAgentMutation } from "../queries";
import { CreateAgentModelSelect } from "./create-agent-model-select";
import { CreateAgentScheduleField } from "./create-agent-schedule-field";

interface CreateAgentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAgentCreated: (agentId: string) => void;
}

export function CreateAgentDialog({
  open,
  onOpenChange,
  onAgentCreated,
}: CreateAgentDialogProps) {
  const { data: availableModels = [] } = useAvailableModelsQuery(open);

  const [name, setName] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [instructions, setInstructions] = React.useState(
    "You are a helpful assistant. Use tools when helpful to answer questions.",
  );
  const [scheduledTask, setScheduledTask] = React.useState("");
  const [model, setModel] = React.useState("google/gemini-2.5-flash");
  const [autonomy, _setAutonomy] = React.useState<"manual">("manual");
  const [error, setError] = React.useState<string | null>(null);
  const [step, setStep] = React.useState<0 | 1>(0);

  const autoScheduleMutation = useCreateAutoScheduleMutation();

  const createMutation = useCreateAgentMutation({
    onSuccess: (newId) => {
      const scheduledPrompt = scheduledTask.trim();
      onOpenChange(false);
      setName("");
      setDescription("");
      setScheduledTask("");
      onAgentCreated(newId);

      if (scheduledPrompt) {
        const clientTz =
          Intl?.DateTimeFormat?.().resolvedOptions?.().timeZone || "UTC";
        autoScheduleMutation.mutate(
          {
            agentId: newId,
            prompt: scheduledPrompt,
            timezone: clientTz,
          },
          {
            onSuccess: (data) => {
              toast.add({
                title: "Scheduled Task Created",
                description: `Created schedule: ${data.schedule.name}`,
              });
            },
            onError: (err) => {
              toast.add({
                title: "Could Not Set Schedule",
                description: err.message,
              });
            },
          },
        );
      }
    },
  });

  React.useEffect(() => {
    if (!open) setStep(0);
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Agent name is required.");
      return;
    }
    setError(null);

    if (step === 0) {
      setStep(1);
      return;
    }

    const trimmedSchedule = scheduledTask.trim();
    if (trimmedSchedule) {
      const alphaNum = trimmedSchedule.replace(/[^a-zA-Z0-9]+/g, "");
      const words = trimmedSchedule
        .split(/\s+/)
        .map((w) => w.replace(/[^a-zA-Z0-9]/g, ""))
        .filter((w) => w.length >= 2);
      if (alphaNum.length < 5 || words.length < 2) {
        setError(
          "Scheduled task must describe a real task and timing (e.g. 'Check emails every day at 9am'), or leave it blank.",
        );
        return;
      }
    }

    createMutation.mutate(
      {
        name: name.trim(),
        description: description.trim() || undefined,
        instructions: instructions.trim(),
        model,
        autonomy,
      },
      {
        onError: (err) => {
          setError(err.message);
        },
      },
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex! flex-col gap-0 overflow-hidden rounded-[28px]! bg-app p-0 sm:max-w-[500px]">
        <form onSubmit={handleSubmit} className="flex flex-col">
          <DialogHeader className="gap-3 border-b border-line px-6 pt-6 pb-5">
            <div className="flex items-center gap-3.5">
              <Blobatar
                name={name.trim() || "New Agent"}
                className="size-11! shrink-0 rounded-[14px]!"
                blobatar={{ animate: "always" }}
              />
              <div className="min-w-0">
                <DialogTitle className="text-[18px] font-semibold tracking-[-0.01em] text-ink">
                  {step === 0 ? "New agent" : "Instructions & schedule"}
                </DialogTitle>
                <DialogDescription className="mt-0.5 text-[13px] leading-[18px] text-ink-tertiary">
                  {step === 0
                    ? "Give your agent a name, role, and model."
                    : "Define how it should work and an optional routine."}
                </DialogDescription>
              </div>
            </div>

