import {
  DeleteObjectsCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const STATIC_PREFIX = "static/";
const RESOURCE_PREFIX = "ressources/choreographies/";
const DOCUMENT_PREFIX = "ressources/documents/";
const USER_PHOTO_PREFIX = "ressources/user-photos/";

export type S3Config = {
  bucket: string;
  region: string;
  endpoint: string;
  accessKeyId: string;
  secretAccessKey: string;
  forcePathStyle: boolean;
  /**
   * Address browsers use for signed links (uploads, playback), when it differs from the one
   * the server uses: storage behind a proxy, or only reachable by the server under an internal
   * name. Unset: the same endpoint for both.
   */
  publicEndpoint: string | null;
};

export function getS3Config(): S3Config | null {
  const accessKeyId =
    process.env.AWS_ACCESS_KEY_ID?.trim() || process.env.ACCESS_KEY_ID?.trim();
  const secretAccessKey =
    process.env.AWS_SECRET_ACCESS_KEY?.trim() ||
    process.env.SECRET_ACCESS_KEY?.trim();
  const endpoint =
    process.env.AWS_ENDPOINT_URL?.trim() || process.env.ENDPOINT?.trim();
  const bucket =
    process.env.AWS_S3_BUCKET_NAME?.trim() || process.env.BUCKET?.trim();
  const region =
    process.env.AWS_DEFAULT_REGION?.trim() ||
    process.env.AWS_REGION?.trim() ||
    process.env.REGION?.trim() ||
    "auto";
  const urlStyle = process.env.AWS_S3_URL_STYLE?.trim().toLowerCase();
  const forcePathStyle =
    process.env.AWS_S3_FORCE_PATH_STYLE === "true" || urlStyle === "path";
  const publicEndpoint = process.env.AWS_PUBLIC_ENDPOINT_URL?.trim() || null;

  if (!accessKeyId || !secretAccessKey || !endpoint || !bucket) {
    return null;
  }

  return {
    bucket,
    region,
    endpoint,
    accessKeyId,
    secretAccessKey,
    forcePathStyle,
    publicEndpoint,
  };
}

export function isS3Configured() {
  return getS3Config() !== null;
}

let client: S3Client | undefined;
let clientSignature: string | undefined;

function createS3Client(config: S3Config, endpoint: string) {
  return new S3Client({
    region: config.region,
    endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
    forcePathStyle: config.forcePathStyle,
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  });
}

function getS3Client(config: S3Config) {
  const signature = JSON.stringify(config);
  if (!client || clientSignature !== signature) {
    client = createS3Client(config, config.endpoint);
    clientSignature = signature;
  }
  return client;
}

let presignClient: S3Client | undefined;
let presignClientSignature: string | undefined;

/** Signs links for browsers: on the public endpoint when one is configured. */
function getPresignClient(config: S3Config) {
  if (!config.publicEndpoint) {
    return getS3Client(config);
  }
  const signature = JSON.stringify(config);
  if (!presignClient || presignClientSignature !== signature) {
    presignClient = createS3Client(config, config.publicEndpoint);
    presignClientSignature = signature;
  }
  return presignClient;
}

function getConfiguredS3() {
  const config = getS3Config();
  if (!config) {
    throw new Error("S3 storage is not configured.");
  }
  return { config, client: getS3Client(config), presignClient: getPresignClient(config) };
}

export function staticObjectKey(path: string) {
  const normalized = path.replace(/^\/+/, "").replace(/\\/g, "/");
  if (!normalized || normalized.includes("..")) {
    return null;
  }
  if (!/^[A-Za-z0-9._/-]+$/.test(normalized)) {
    return null;
  }
  return `${STATIC_PREFIX}${normalized}`;
}

const DEFAULT_APP_LOGO_OBJECT_PATH = "LOGO.png";

/** @deprecated Use getAppLogoSrc() */
export const APP_LOGO_OBJECT_PATH = DEFAULT_APP_LOGO_OBJECT_PATH;

/**
 * S3 object key (e.g. LOGO.png), site path (/foo.png), or absolute URL.
 * Configure with APP_LOGO_PATH; default is LOGO.png served from /api/static/.
 */
export function getAppLogoSrc(): string | null {
  const configured = process.env.APP_LOGO_PATH?.trim();
  if (configured) {
    if (/^https?:\/\//i.test(configured) || configured.startsWith("/")) {
      return configured;
    }
    if (isS3Configured()) {
      return `/api/static/${configured.replace(/^\//, "")}`;
    }
    return null;
  }

  if (!isS3Configured()) {
    return null;
  }

  return `/api/static/${DEFAULT_APP_LOGO_OBJECT_PATH}`;
}

export function choreographyResourceObjectKey(
  choreographyId: string,
  resourceId: string,
  fileName: string,
) {
  if (
    !/^[A-Za-z0-9_-]+$/.test(choreographyId) ||
    !/^[A-Za-z0-9_-]+$/.test(resourceId) ||
    !/^[A-Za-z0-9._-]+$/.test(fileName)
  ) {
    throw new Error("Invalid resource object key.");
  }
  return `${RESOURCE_PREFIX}${choreographyId}/${resourceId}/${fileName}`;
}

export function documentObjectKey(documentId: string, fileName: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(documentId) || !/^[A-Za-z0-9._-]+$/.test(fileName)) {
    throw new Error("Invalid document object key.");
  }
  return `${DOCUMENT_PREFIX}${documentId}/${fileName}`;
}

export function userProfilePhotoObjectKey(userId: string, fileName: string) {
  if (!/^[A-Za-z0-9_-]+$/.test(userId) || !/^[A-Za-z0-9._-]+$/.test(fileName)) {
    throw new Error("Invalid profile photo object key.");
  }
  return `${USER_PHOTO_PREFIX}${userId}/${fileName}`;
}

export function isUserProfilePhotoStorageKey(userId: string, storageKey: string) {
  const prefix = `${USER_PHOTO_PREFIX}${userId}/`;
  return storageKey.startsWith(prefix) && storageKey.length > prefix.length;
}

export async function createChoreographyResourceUploadUrl(options: {
  key: string;
  mimeType: string;
  sizeBytes: number;
}) {
  const { config, presignClient } = getConfiguredS3();
  return getSignedUrl(
    presignClient,
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: options.key,
      ContentType: options.mimeType,
      ContentLength: options.sizeBytes,
    }),
    { expiresIn: 15 * 60 },
  );
}

export async function openStoredObject(key: string) {
  const { config, client } = getConfiguredS3();
  const response = await client.send(
    new GetObjectCommand({ Bucket: config.bucket, Key: key }),
  );
  if (!response.Body) {
    throw new Error("Stored file is empty.");
  }
  return response.Body.transformToWebStream();
}

export async function headChoreographyResourceObject(key: string) {
  const { config, client } = getConfiguredS3();
  const response = await client.send(
    new HeadObjectCommand({ Bucket: config.bucket, Key: key }),
  );
  return {
    contentType: response.ContentType ?? "application/octet-stream",
    contentLength: response.ContentLength ?? 0,
  };
}

export async function createChoreographyResourceDownloadUrl(options: {
  key: string;
  fileName: string;
  mimeType: string;
  disposition?: "inline" | "attachment";
}) {
  const { config, presignClient } = getConfiguredS3();
  const safeFileName = options.fileName.replace(/["\\]/g, "_");
  const disposition = options.disposition ?? "inline";
  return getSignedUrl(
    presignClient,
    new GetObjectCommand({
      Bucket: config.bucket,
      Key: options.key,
      ResponseContentType: options.mimeType,
      ResponseContentDisposition: `${disposition}; filename="${safeFileName}"`,
    }),
    { expiresIn: 15 * 60 },
  );
}

export async function deleteChoreographyResourceObjects(keys: string[]) {
  if (keys.length === 0) return;
  const { config, client } = getConfiguredS3();
  for (let index = 0; index < keys.length; index += 1000) {
    const batch = keys.slice(index, index + 1000);
    const response = await client.send(
      new DeleteObjectsCommand({
        Bucket: config.bucket,
        Delete: {
          Objects: batch.map((Key) => ({ Key })),
          Quiet: true,
        },
      }),
    );
    if (response.Errors?.length) {
      throw new Error(
        `Could not delete ${response.Errors.length} resource object(s) from S3.`,
      );
    }
  }
}

export async function getStaticObject(path: string) {
  const config = getS3Config();
  const key = staticObjectKey(path);
  if (!config || !key) {
    return null;
  }

  const response = await getS3Client(config).send(
    new GetObjectCommand({
      Bucket: config.bucket,
      Key: key,
    }),
  );

  if (!response.Body) {
    return null;
  }

  return {
    body: response.Body.transformToWebStream(),
    contentType: response.ContentType ?? "application/octet-stream",
    cacheControl: response.CacheControl ?? "public, max-age=3600, s-maxage=86400",
    etag: response.ETag,
    contentLength: response.ContentLength,
  };
}
