import { UploadFailedError } from "@/lib/resource-upload";

async function responseError(response: Response, fallback: string) {
  const body = await response.json().catch(() => null);
  return (body?.error as string | undefined) ?? fallback;
}

function uploadFile(
  uploadUrl: string,
  file: Blob,
  headers: Record<string, string>,
  onProgress: (progress: number) => void,
) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PUT", uploadUrl);
    Object.entries(headers).forEach(([name, value]) => request.setRequestHeader(name, value));
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
      if (request.status >= 200 && request.status < 300) resolve();
      else reject(new UploadFailedError(`Upload failed (${request.status}).`));
    };
    request.onerror = () => reject(new UploadFailedError("Upload failed."));
    request.send(file);
  });
}

export async function uploadProfilePhoto({
  file,
  fallbackError,
  onProgress,
}: {
  file: File;
  fallbackError: string;
  onProgress?: (progress: number) => void;
}) {
  const initiate = await fetch("/api/users/me/profile-photo/uploads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type || "application/octet-stream",
      sizeBytes: file.size,
    }),
  });
  if (!initiate.ok) throw new Error(await responseError(initiate, fallbackError));
  const upload = (await initiate.json()) as {
    storageKey: string;
    uploadUrl: string;
    headers: Record<string, string>;
  };

  await uploadFile(upload.uploadUrl, file, upload.headers, onProgress ?? (() => undefined));

  const complete = await fetch("/api/users/me/profile-photo/complete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ storageKey: upload.storageKey }),
  });
  if (!complete.ok) throw new Error(await responseError(complete, fallbackError));
}