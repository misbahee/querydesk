"use client";

import { SignIn } from "@clerk/nextjs";
import { useEffect, useId, useRef } from "react";

interface SignInModalProps {
  open: boolean;
  volumeTitle?: string | null;
  onClose: () => void;
}

/**
 * Native modal dialog prompting visitors to sign in with Clerk.
 */
export function SignInModal({ open, volumeTitle, onClose }: SignInModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const hasClerkKey = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const handlePointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("close", handleClose);
    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("close", handleClose);
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="m-auto w-full max-w-md rounded-2xl border border-[#EDE6DC]/15 bg-[#1B1715] p-6 text-[#EDE6DC] shadow-2xl"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-medium tracking-[0.18em] text-[#D2372A] uppercase">
            Demo Archive · Authentication Required
          </p>
          <h1 id={titleId} className="font-editorial mt-1 text-2xl font-normal">
            {volumeTitle ? `Sign in to open “${volumeTitle}”` : "Sign in to QueryDesk"}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close sign-in modal"
          className="rounded-full border border-[#EDE6DC]/20 px-3 py-1 text-xs text-[#EDE6DC]/80 transition hover:border-[#EDE6DC]/50 hover:text-[#EDE6DC]"
        >
          Close
        </button>
      </div>

      {hasClerkKey ? (
        <div className="flex justify-center">
          <SignIn routing="hash" />
        </div>
      ) : (
        <div className="space-y-4 rounded-xl border border-[#EDE6DC]/10 bg-[#141110] p-4 text-sm text-[#EDE6DC]/80">
          <p>
            Sign in with Clerk to create private Projects, upload Sources, and
            query your archive with streaming citations.
          </p>
          <p className="text-xs text-[#EDE6DC]/55">
            Set <code className="text-[#EDE6DC]">NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY</code>{" "}
            in <code className="text-[#EDE6DC]">frontend/.env.local</code> to enable
            the live Clerk widget.
          </p>
        </div>
      )}
    </dialog>
  );
}
