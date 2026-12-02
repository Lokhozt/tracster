"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { NavIcon } from "@/components/NavIcon";
import { UploadFailedError } from "@/lib/resource-upload";
import { uploadProfilePhoto } from "@/lib/profile-photo-upload";

export function AccountProfilePhoto({
  hasPhoto,
  storageReady,
}: {
  hasPhoto: boolean;
  storageReady: boolean;
}) {
  const t = useTranslations("Account");
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [cacheKey, setCacheKey] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const showPhoto = hasPhoto || cacheKey > 0;

  async function onFileChosen(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploading(true);
    setError(null);
    setProgress(0);
    try {
      await uploadProfilePhoto({
        file,
        fallbackError: t("profilePhotoUploadError"),
        onProgress: setProgress,
      });
      setCacheKey(Date.now());
      router.refresh();
    } catch (reason) {
      setError(
        reason instanceof UploadFailedError
          ? t("profilePhotoUploadFailed")
          : reason instanceof Error
            ? reason.message
            : t("profilePhotoUploadError"),
      );
    } finally {
      setUploading(false);
      setProgress(null);
    }
  }

  async function removePhoto() {
    setRemoving(true);
    setError(null);
    try {
      const response = await fetch("/api/users/me/profile-photo", { method: "DELETE" });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? t("profilePhotoRemoveError"));
      }
      setCacheKey(0);
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : t("profilePhotoRemoveError"));
    } finally {
      setRemoving(false);
    }
  }

  const busy = uploading || removing;

  return (
    <div className="flex flex-col items-center gap-2">
      {showPhoto ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/api/users/me/profile-photo?raw=1&v=${cacheKey || 1}`}
          alt=""
          className="h-14 w-14 shrink-0 rounded-full object-cover"
        />
      ) : (
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-stone-900 text-white">
          <NavIcon label="account" className="h-7 w-7" />
        </span>
      )}
      {storageReady && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="text-stone-700 underline decoration-stone-300 underline-offset-2 hover:text-stone-900 disabled:opacity-50"
          >
            {showPhoto ? t("profilePhotoChange") : t("profilePhotoAdd")}
          </button>
          {showPhoto && (
            <button
              type="button"
              disabled={busy}
              onClick={removePhoto}
              className="text-stone-500 underline decoration-stone-200 underline-offset-2 hover:text-stone-800 disabled:opacity-50"
            >
              {t("profilePhotoRemove")}
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/avif,image/gif,image/heic,image/heif,image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={onFileChosen}
          />
        </div>
      )}
      {!storageReady && (
        <p className="max-w-[8rem] text-center text-xs text-stone-500">{t("profilePhotoUnavailable")}</p>
      )}
      {progress !== null && (
        <p className="text-xs text-stone-600">{t("profilePhotoUploadProgress", { progress })}</p>
      )}
      {error && <p className="max-w-[10rem] text-center text-xs text-red-600">{error}</p>}
    </div>
  );
}