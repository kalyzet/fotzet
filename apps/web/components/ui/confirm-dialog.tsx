"use client";

import * as React from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useT } from "@/lib/i18n/language-context";

interface ConfirmOptions {
  title?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
}

interface ConfirmRequest extends ConfirmOptions {
  message: string;
  resolve: (value: boolean) => void;
}

/**
 * Pengganti window.confirm() — dialog terpusat tanpa banner browser
 * ("localhost:3000 menyatakan"). Cara pakai:
 *
 *   const { confirm, dialog } = useConfirm();
 *   ...
 *   if (!(await confirm("Pesan", { title: "Judul" })) return;
 *   ...
 *   return <>{dialog}</>;
 */
export function useConfirm() {
  const t = useT();
  const [request, setRequest] = React.useState<ConfirmRequest | null>(null);
  const requestRef = React.useRef<ConfirmRequest | null>(null);

  const confirm = React.useCallback(
    (message: string, options?: ConfirmOptions) =>
      new Promise<boolean>((resolve) => {
        const req: ConfirmRequest = { message, ...options, resolve };
        requestRef.current = req;
        setRequest(req);
      }),
    []
  );

  const settle = React.useCallback((value: boolean) => {
    const req = requestRef.current;
    if (!req) return;
    requestRef.current = null;
    setRequest(null);
    req.resolve(value);
  }, []);

  const dialog = (
    <AlertDialog
      open={request != null}
      onOpenChange={(open) => {
        if (!open) settle(false);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{request?.title ?? t("confirm.title")}</AlertDialogTitle>
          <AlertDialogDescription>{request?.message}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{request?.cancelLabel ?? t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant={request?.destructive ? "destructive" : "default"}
            onClick={() => settle(true)}
          >
            {request?.confirmLabel ?? t("confirm.continue")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { confirm, dialog };
}
