"use client";

import { Button } from "@/app/leagues/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/leagues/components/ui/alert-dialog";

type ConfirmationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  confirmVariant?: "default" | "destructive";
  isPending?: boolean;
  onConfirm: () => void | Promise<void>;
};

export function ConfirmationDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  cancelLabel = "Cancel",
  confirmVariant = "default",
  isPending = false,
  onConfirm,
}: ConfirmationDialogProps) {
  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (isPending) {
          return;
        }

        onOpenChange(nextOpen);
      }}
    >
      <AlertDialogContent className="rounded-[28px] border border-[#ddd5c6] bg-white/98 p-0 shadow-[0_28px_80px_-40px_rgba(15,23,42,0.35)]">
        <AlertDialogHeader className="gap-3 border-b border-slate-200/80 px-7 py-7 sm:px-8">
          <AlertDialogTitle className="text-2xl tracking-[-0.03em] text-slate-950">
            {title}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm leading-6 text-slate-500">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-3 px-7 py-6 sm:px-8">
          <Button
            className="rounded-full border-[#ddd5c6] bg-white px-5 text-slate-700 hover:bg-slate-50 hover:text-slate-700"
            disabled={isPending}
            onClick={() => onOpenChange(false)}
            type="button"
            variant="outline"
          >
            {cancelLabel}
          </Button>
          <Button
            className="rounded-full px-6"
            disabled={isPending}
            onClick={() => {
              void onConfirm();
            }}
            type="button"
            variant={confirmVariant}
          >
            {confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
