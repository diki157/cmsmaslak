import { getFileStreamFromMinio } from "@/lib/minio-utils";

export const GET = async ({ params }) => {
  try {
    const { path } = params; // Extract the requested filename or path
    
    if (!path) {
      return new Response("Not found", { status: 404 });
    }

    // Call our utility to get the stream from Minio
    const fileData = await getFileStreamFromMinio(path);

    // Astro Responses can accept a Web ReadableStream.
    // The AWS SDK V3 Body is typically a Node.js Readable stream or a web ReadableStream depending on the environment.
    // Astro's node adapter will handle Node streams returned in Responses if passed correctly.
    // Usually, we can pass `fileData.stream` directly to the Response constructor.
    
    // Convert Node Readable to Web ReadableStream for Astro
    let webStream;
    if (typeof fileData.stream.transformToWeb === "function") {
      webStream = fileData.stream.transformToWeb();
    } else {
      // Fallback if it's already a Web Stream or Uint8Array
      webStream = fileData.stream;
    }

    return new Response(webStream, {
      status: 200,
      headers: {
        "Content-Type": fileData.contentType,
        "Content-Length": fileData.contentLength.toString(),
        "Cache-Control": "public, max-age=31536000, immutable", // Cache for 1 year for SEO & performance
      },
    });

  } catch (error) {
    console.error("Media Proxy Error:", error);
    if (error.name === "NoSuchKey") {
       return new Response("File not found", { status: 404 });
    }
    return new Response("Internal Server Error", { status: 500 });
  }
};
