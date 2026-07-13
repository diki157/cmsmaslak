import { getDB } from "@/lib/db";

const ENV_GEMINI_API_KEY = process.env.GEMINI_API_KEY || "";

export const POST = async ({ request }) => {
  try {
    const pool = await getDB();
    const data = await request.json();
    const { type, content, title, keywords, description } = data;

    let suggestion = "";
    let finalApiKey = ENV_GEMINI_API_KEY;

    // If not in env, check DB
    if (!finalApiKey && pool) {
      const [rows] = await pool.query(
        "SELECT value FROM settings WHERE key_name = 'gemini_api_key' LIMIT 1"
      );
      if (rows.length > 0) {
        finalApiKey = rows[0].value;
        console.log("[AI] Using API key from Database");
      }
    } else if (finalApiKey) {
      console.log("[AI] Using API key from Environment");
    }

    if (finalApiKey) {
      console.log(
        `[AI] API Key starts with: ${finalApiKey.substring(0, 5)}...`
      );
    } else {
      console.warn("[AI] NO API KEY FOUND!");
    }

    let existingTagsStr = "";

    // If API key is available, we might want to provide existing tags as context to Gemini
    if (pool) {
      const [tagRows] = await pool.query("SELECT name FROM tags LIMIT 100");
      if (tagRows.length > 0) {
        existingTagsStr = tagRows.map((r) => r.name).join(", ");
      }
    }

    // Try to use real AI if API key is available
    if (finalApiKey) {
      suggestion = await getGeminiSuggestion(
        type,
        content,
        title,
        finalApiKey,
        existingTagsStr,
        keywords,
        description
      );
    }

    // Fallback or if Gemini failed
    if (!suggestion) {
      switch (type) {
        case "title":
          suggestion = generateTitleSuggestion(content, title);
          break;
        case "meta_description":
        case "description":
          suggestion = generateDescriptionSuggestion(content, title);
          break;
        case "keywords":
          suggestion = generateKeywordsSuggestion(content, title, description);
          break;
        case "tags":
          suggestion = generateTagsSuggestion(content, title, existingTagsStr);
          break;
        case "slug":
          suggestion = generateSlugSuggestion(title);
          break;
        default:
          suggestion = "";
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        suggestion: suggestion,
        isAi: !!finalApiKey,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("AI Suggestion Error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};

async function getGeminiSuggestion(
  type,
  content,
  title,
  apiKey,
  existingTags = "",
  keywords = "",
  description = ""
) {
  try {
    const plainText = content.replace(/<[^>]*>/g, "").substring(0, 5000); // Limit context
    let prompt = "";

    switch (type) {
      case "title":
        prompt = `PENTING: Bertindaklah sebagai SEO Specialist. Buatkan judul artikel (50-60 karakter) yang WAJIB mengandung kata kunci utama: "${keywords}". Judul harus selaras dengan isi artikel dan meta deskripsi. Konten: ${plainText}`;
        break;
      case "meta_description":
      case "description":
        prompt = `Bertindaklah sebagai Senior SEO Specialist.
        
        TUGAS: Buat RINGKASAN BARU (Meta Description) 120-160 karakter.
        
        SUMBER DATA:
        - JUDUL: "${title}"
        - ISI ARTIKEL: ${plainText.substring(0, 3000)}

        ATURAN MUTLAK:
        1. DILARANG KERAS menyalin kalimat langsung dari artikel.
        2. BUAT KALIMAT BARU yang menyimpulkan seluruh isi artikel secara padat.
        3. WAJIB masukkan kata kunci utama: "${keywords || title}".
        4. Harus persuasif dan menarik bagi pembaca di hasil pencarian Google.
        5. Hasil harus berupa ringkasan yang tuntas (bukan kalimat gantung).`;
        break;
      case "keywords":
        prompt = `Bertindaklah sebagai Ahli Strategi SEO.
        
        TUGAS: Rumuskan 10 Kata Kunci Fokus terbaik.
        
        SUMBER DATA:
        - JUDUL: "${title}"
        - ISI ARTIKEL: ${plainText.substring(0, 3000)}

        ATURAN STRUKTUR:
        1. Hasilkan TEPAT 10 kata kunci.
        2. JANGAN hanya ambil kata dari paragraf pertama. Analisis inti dari judul dan seluruh konten.
        3. Kata kunci #1 WAJIB sama persis dengan frase utama di JUDUL: "${title}".
        4. Kata kunci #2-10 WAJIB berupa frase 3-4 kata (Long-tail) yang merepresentasikan esensi artikel.
        5. Dilarang menggunakan kata umum yang tidak menjual.
        6. Hasil HANYA daftar dipisahkan koma.`;
        break;
      case "tags":
        prompt = `Berikan 3-5 tag singkat dan padat dipisahkan dengan koma untuk artikel berikut dalam bahasa Indonesia. ${existingTags ? `Gunakan tag dari daftar berikut jika relevan: ${existingTags}. ` : ""}Konten: ${plainText}`;
        break;
      default:
        return null;
    }

    console.log(`Fetching Gemini suggestion for ${type}...`);
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 500,
          },
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      console.error(
        "Gemini API Error Response:",
        JSON.stringify(result, null, 2)
      );
      return null;
    }

    if (result.candidates && result.candidates[0]?.content?.parts[0]?.text) {
      let text = result.candidates[0].content.parts[0].text.trim();
      // Remove quotes if the AI added them
      text = text.replace(/^["']|["']$/g, "");
      console.log("Gemini suggestion received successfully");
      return text;
    } else {
      console.warn(
        "Gemini returned unexpected structure:",
        JSON.stringify(result, null, 2)
      );
    }
  } catch (e) {
    console.error("Gemini Fetch Exception:", e);
  }
  return null;
}

function generateTitleSuggestion(content, currentTitle) {
  if (currentTitle && currentTitle.length > 5) {
    let optimized = currentTitle.trim();
    optimized = optimized.charAt(0).toUpperCase() + optimized.slice(1);
    if (optimized.length > 60) optimized = optimized.substring(0, 57) + "...";
    return optimized;
  }

  const plainText = content.replace(/<[^>]*>/g, "").trim();
  if (plainText.length < 10)
    return "Tulis Judul Artikel Menarik yang SEO-Friendly";

  const sentences = plainText
    .split(/[.!?]+/)
    .filter((s) => s.trim().length > 10);
  if (sentences.length > 0) {
    let suggestion = sentences[0].trim();
    suggestion = suggestion.charAt(0).toUpperCase() + suggestion.slice(1);
    if (suggestion.length > 60)
      suggestion = suggestion.substring(0, 57) + "...";
    return suggestion;
  }

  return "Artikel Terbaru - " + new Date().toLocaleDateString("id-ID");
}

function generateDescriptionSuggestion(content, title) {
  const plainText = content.replace(/<[^>]*>/g, "").trim();
  if (plainText.length < 20)
    return (
      "Baca artikel lengkap tentang " + (title || "topik ini") + " di sini."
    );

  const sentences = plainText
    .split(/[.!?]+/)
    .filter((s) => s.trim().length > 15);
  if (sentences.length === 0)
    return "Informasi lengkap seputar " + (title || "artikel ini") + ".";

  let description = sentences.slice(0, 2).join(". ").trim();
  if (!description.endsWith(".")) description += ".";

  if (description.length > 160)
    description = description.substring(0, 157) + "...";
  else if (description.length < 120 && sentences.length > 2) {
    const add = " " + sentences[2];
    if ((description + add).length <= 160) description += add;
  }

  return description;
}

function generateKeywordsSuggestion(content, title, description) {
  const metaText = ((title || "") + " " + (description || ""))
    .toLowerCase()
    .replace(/[^\w\s]/g, " ");

  // PRIMARY KEYWORD: Always take a significant part of the title
  let firstKeyword = "";
  if (title) {
    const titleWords = title.split(/\s+/).filter((w) => w.length > 2);
    if (titleWords.length >= 3) {
      firstKeyword = titleWords.slice(0, 4).join(" ");
    } else {
      firstKeyword = title;
    }
  }

  const bodyText = (content || "")
    .toLowerCase()
    .replace(/<[^>]*>/g, " ")
    .replace(/[^\w\s]/g, " ");
  const words = bodyText.split(/\s+/).filter((w) => w.length > 3);

  const stopWords = new Set([
    "yang",
    "apa",
    "itu",
    "ini",
    "ada",
    "re",
    "h.",
    "hal",
    "ia",
    "secara",
    "karena",
    "kini",
    "v1beta",
    "adalah",
    "bahwa",
    "dengan",
    "dan",
    "dari",
    "untuk",
    "sebagai",
    "pada",
    "oleh",
    "juga",
    "atau",
    "serta",
    "karena",
    "hanya",
    "salah",
    "maupun",
    "begitu",
  ]);

  const filteredWords = words.filter((w) => !stopWords.has(w));

  // Find Trigrams (3-word phrases)
  const phrases = [];
  for (let i = 0; i < filteredWords.length - 2; i++) {
    const trigram = `${filteredWords[i]} ${filteredWords[i + 1]} ${filteredWords[i + 2]}`;

    let score = 0;
    if (metaText.includes(filteredWords[i])) score += 3;
    if (metaText.includes(filteredWords[i + 1])) score += 3;
    if (metaText.includes(filteredWords[i + 2])) score += 3;

    if (score > 4) phrases.push({ text: trigram, score });
  }

  let finalKeywords = phrases
    .sort((a, b) => b.score - a.score)
    .map((p) =>
      p.text
        .split(" ")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ")
    );

  // Ensure exactly 10 unique keywords, starting with firstKeyword
  let uniqueKeywords = [...new Set([firstKeyword, ...finalKeywords])]
    .filter((k) => k.length > 0)
    .slice(0, 10);

  // If not enough, append title-based variants
  if (uniqueKeywords.length < 10) {
    const base = firstKeyword || "";

    // Only generate smart variations if the base title/keyword is meaningful (>4 chars)
    if (base.length > 4) {
      const defaults = [
        `Analisis ${base}`,
        `Tafsir Lengkap ${base}`,
        `Kajian Kontemporer ${base}`,
        `Studi Islami ${base}`,
        `Pandangan Mufassir ${base}`,
        `Makna Al-Quran ${base}`,
        `Sejarah dan Fakta ${base}`,
        `Hikmah di Balik ${base}`,
        `Pelajaran Hidup ${base}`,
        `Perspektif Islam ${base}`,
      ];
      uniqueKeywords = [...new Set([...uniqueKeywords, ...defaults])].slice(
        0,
        10
      );
    }
  }

  return uniqueKeywords.join(", ");
}

function generateSlugSuggestion(title) {
  if (!title || title.length < 3) return "artikel-" + Date.now();
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .substring(0, 50);
}

function generateTagsSuggestion(content, title, existingTags = "") {
  // If we have existing tags from DB, try to find matches first
  if (existingTags) {
    const dbTags = existingTags.split(", ").map((t) => t.toLowerCase());
    const plainText = (content + " " + (title || "")).toLowerCase();
    const matches = dbTags.filter(
      (tag) => tag.length > 2 && plainText.includes(tag)
    );

    if (matches.length >= 2) {
      return matches
        .slice(0, 5)
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(", ");
    }
  }

  const keywords = generateKeywordsSuggestion(content, title);
  return keywords
    .split(", ")
    .slice(0, 5)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(", ");
}
