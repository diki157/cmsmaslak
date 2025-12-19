import { getDB } from "@/lib/db";

// Helper function to extract video ID and platform from URL
function parseVideoUrl(url) {
  let platform = "other";
  let videoId = "";

  // YouTube
  const youtubeRegex =
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const youtubeMatch = url.match(youtubeRegex);
  if (youtubeMatch) {
    platform = "youtube";
    videoId = youtubeMatch[1];
  }

  // Vimeo
  const vimeoRegex = /vimeo\.com\/(?:.*\/)?(\d+)/;
  const vimeoMatch = url.match(vimeoRegex);
  if (vimeoMatch) {
    platform = "vimeo";
    videoId = vimeoMatch[1];
  }

  return { platform, videoId };
}

export const GET = async ({ request }) => {
  try {
    const pool = await getDB();
    if (!pool) {
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });
    }

    const [rows] = await pool.query(
      "SELECT * FROM videos ORDER BY created_at DESC"
    );
    return new Response(JSON.stringify(rows), { status: 200 });
  } catch (error) {
    console.error("Videos GET Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};

export const POST = async ({ request }) => {
  try {
    const data = await request.json();
    const pool = await getDB();

    if (!pool) {
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });
    }

    // Parse video URL
    const { platform, videoId } = parseVideoUrl(data.video_url);

    // Generate thumbnail if YouTube
    let thumbnailUrl = data.thumbnail_url || "";
    if (platform === "youtube" && videoId) {
      thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    }

    await pool.query(
      `INSERT INTO videos (title, video_url, thumbnail_url, description, platform, video_id, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title,
        data.video_url,
        thumbnailUrl,
        data.description || "",
        platform,
        videoId,
        data.status || "active",
      ]
    );

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Videos POST Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};

export const PUT = async ({ request }) => {
  try {
    const data = await request.json();
    const pool = await getDB();

    if (!pool) {
      return new Response(JSON.stringify({ error: "DB Error" }), {
        status: 500,
      });
    }

    // Parse video URL
    const { platform, videoId } = parseVideoUrl(data.video_url);

    // Generate thumbnail if YouTube and not provided
    let thumbnailUrl = data.thumbnail_url || "";
    if (platform === "youtube" && videoId && !thumbnailUrl) {
      thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    }

    await pool.query(
      `UPDATE videos SET 
        title = ?, 
        video_url = ?, 
        thumbnail_url = ?, 
        description = ?, 
        platform = ?, 
        video_id = ?,
        status = ?
       WHERE id = ?`,
      [
        data.title,
        data.video_url,
        thumbnailUrl,
        data.description || "",
        platform,
        videoId,
        data.status || "active",
        data.id,
      ]
    );

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error("Videos PUT Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
    });
  }
};
