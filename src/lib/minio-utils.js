import { S3Client, PutObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";

/**
 * Uploads a file buffer to Minio/S3 compatible storage
 * @param {Buffer} buffer - File buffer
 * @param {string} filename - Desired filename in the bucket
 * @param {string} mimetype - Content-Type (e.g. image/avif)
 * @returns {Promise<string>} The public URL to access the uploaded file
 */
export async function uploadFileToMinio(buffer, filename, mimetype) {
  // Read configuration from environment variables
  const endpoint = process.env.MINIO_ENDPOINT;
  const accessKeyId = process.env.MINIO_ACCESS_KEY;
  const secretAccessKey = process.env.MINIO_SECRET_KEY;
  const bucketName = process.env.MINIO_BUCKET || "cms-assets";
  const region = process.env.MINIO_REGION || "ap-southeast-1"; // Default region for standard aws if minio region is unset

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("Minio credentials are not fully configured in .env");
  }

  // Initialize the S3 Client
  const s3Client = new S3Client({
    endpoint: endpoint,
    region: region,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    forcePathStyle: true, // Required for Minio
  });

  const uploadParams = {
    Bucket: bucketName,
    Key: filename,
    Body: buffer,
    ContentType: mimetype,
    ACL: "public-read",
  };

  try {
    await s3Client.send(new PutObjectCommand(uploadParams));

    // Construct the public URL
    // If the endpoint already ends with a slash, we avoid double slashes
    const baseUrl = endpoint.endsWith("/") ? endpoint : `${endpoint}/`;
    return `${baseUrl}${bucketName}/${filename}`;
  } catch (err) {
    console.error("Error uploading to Minio:", err);
    throw err;
  }
}

/**
 * Gets a file stream from Minio/S3 compatible storage
 * @param {string} filename - Filename in the bucket
 * @returns {Promise<{stream: import("stream").Readable, contentType: string, contentLength: number}>}
 */
export async function getFileStreamFromMinio(filename) {
  const endpoint = process.env.MINIO_ENDPOINT;
  const accessKeyId = process.env.MINIO_ACCESS_KEY;
  const secretAccessKey = process.env.MINIO_SECRET_KEY;
  const bucketName = process.env.MINIO_BUCKET || "cms-assets";
  const region = process.env.MINIO_REGION || "ap-southeast-1";

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error("Minio credentials are not fully configured in .env");
  }

  const s3Client = new S3Client({
    endpoint: endpoint,
    region: region,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
    forcePathStyle: true,
  });

  const command = new GetObjectCommand({
    Bucket: bucketName,
    Key: filename,
  });

  try {
    const response = await s3Client.send(command);
    return {
      stream: response.Body,
      contentType: response.ContentType,
      contentLength: response.ContentLength,
    };
  } catch (err) {
    console.error("Error getting file from Minio:", err);
    throw err;
  }
}
