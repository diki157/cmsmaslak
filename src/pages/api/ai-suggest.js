import { getDB } from '@/lib/db';

export const POST = async ({ request }) => {
    try {
        const data = await request.json();
        const { type, content, title, currentValue } = data;

        let suggestion = '';

        // Generate suggestions based on type
        switch (type) {
            case 'title':
                suggestion = generateTitleSuggestion(content, title);
                break;
            case 'description':
                suggestion = generateDescriptionSuggestion(content, title);
                break;
            case 'keywords':
                suggestion = generateKeywordsSuggestion(content, title);
                break;
            case 'tags':
                suggestion = generateTagsSuggestion(content, title);
                break;
            case 'slug':
                suggestion = generateSlugSuggestion(title);
                break;
            default:
                suggestion = '';
        }

        return new Response(JSON.stringify({ 
            success: true,
            suggestion: suggestion
        }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('AI Suggestion Error:', error);
        return new Response(JSON.stringify({ error: error.message }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
};

function generateTitleSuggestion(content, currentTitle) {
    // If title already exists, optimize it
    if (currentTitle && currentTitle.length > 5) {
        let optimized = currentTitle.trim();
        
        // Capitalize first letter
        optimized = optimized.charAt(0).toUpperCase() + optimized.slice(1);
        
        // Limit to 60 chars for SEO
        if (optimized.length > 60) {
            optimized = optimized.substring(0, 57) + '...';
        }
        
        return optimized;
    }
    
    // Extract from content
    const plainText = content.replace(/<[^>]*>/g, '').trim();
    
    if (plainText.length < 10) {
        return 'Tulis Judul Artikel Menarik yang SEO-Friendly (50-60 Karakter)';
    }
    
    // Get first sentence
    const sentences = plainText.split(/[.!?]+/).filter(s => s.trim().length > 10);
    
    if (sentences.length > 0) {
        let suggestion = sentences[0].trim();
        
        // Capitalize
        suggestion = suggestion.charAt(0).toUpperCase() + suggestion.slice(1);
        
        // Limit to 60 chars
        if (suggestion.length > 60) {
            suggestion = suggestion.substring(0, 57) + '...';
        }
        
        return suggestion;
    }
    
    return 'Artikel Terbaru - ' + new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
}

function generateDescriptionSuggestion(content, title) {
    const plainText = content.replace(/<[^>]*>/g, '').trim();
    
    if (plainText.length < 20) {
        return 'Baca artikel lengkap tentang ' + (title || 'topik menarik ini') + '. Informasi terkini dan terpercaya untuk Anda.';
    }
    
    // Get first 2-3 sentences
    const sentences = plainText.split(/[.!?]+/).filter(s => s.trim().length > 10);
    
    if (sentences.length === 0) {
        return 'Temukan informasi lengkap dan terpercaya seputar ' + (title || 'artikel ini') + '. Baca selengkapnya di sini.';
    }
    
    let description = sentences.slice(0, 2).join('. ').trim();
    
    // Add period if missing
    if (description && !description.endsWith('.')) {
        description += '.';
    }
    
    // Optimize length (120-160 chars)
    if (description.length > 160) {
        description = description.substring(0, 157) + '...';
    } else if (description.length < 120 && sentences.length > 2) {
        // Try to add more context
        const additional = sentences[2] ? ' ' + sentences[2] : '';
        if ((description + additional).length <= 160) {
            description += additional;
            if (!description.endsWith('.')) {
                description += '.';
            }
        }
    }
    
    // If still too short, add call to action
    if (description.length < 100) {
        description += ' Baca selengkapnya untuk informasi lebih detail.';
    }
    
    return description;
}

function generateKeywordsSuggestion(content, title) {
    const plainText = (content + ' ' + (title || '')).toLowerCase().replace(/<[^>]*>/g, '');
    
    if (plainText.length < 20) {
        return 'artikel, berita, informasi, terkini, islam';
    }
    
    // Common stopwords in Indonesian and English
    const stopWords = new Set([
        'dan', 'yang', 'di', 'ke', 'dari', 'untuk', 'dengan', 'pada', 'ini', 'itu', 
        'adalah', 'akan', 'telah', 'dapat', 'juga', 'ada', 'oleh', 'atau', 'tidak',
        'sudah', 'saya', 'kita', 'mereka', 'kami', 'anda', 'bisa', 'harus', 'sangat',
        'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'as', 'is', 'was', 'are'
    ]);
    
    // Extract words (4+ chars)
    const words = plainText.match(/\b[a-z]{4,}\b/g) || [];
    
    // Count frequency
    const frequency = {};
    words.forEach(word => {
        if (!stopWords.has(word)) {
            frequency[word] = (frequency[word] || 0) + 1;
        }
    });
    
    // Get top keywords
    const sorted = Object.entries(frequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([word]) => word);
    
    if (sorted.length > 0) {
        return sorted.join(', ');
    }
    
    return 'artikel, berita, informasi, terkini, islam, muslim, dakwah';
}

function generateSlugSuggestion(title) {
    if (!title || title.length < 3) {
        return 'artikel-' + Date.now();
    }
    
    return title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .substring(0, 50);
}

function generateTagsSuggestion(content, title) {
    // Reuse keyword logic but limit to top 5 and capitalize
    const plainText = (content + ' ' + (title || '')).toLowerCase().replace(/<[^>]*>/g, '');
    
    if (plainText.length < 20) {
        return 'Islam, Berita, Info';
    }
    
    const stopWords = new Set([
        'dan', 'yang', 'di', 'ke', 'dari', 'untuk', 'dengan', 'pada', 'ini', 'itu', 
        'adalah', 'akan', 'telah', 'dapat', 'juga', 'ada', 'oleh', 'atau', 'tidak',
        'sudah', 'saya', 'kita', 'mereka', 'kami', 'anda', 'bisa', 'harus', 'sangat',
        'the', 'a', 'an', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'as', 'is', 'was', 'are'
    ]);
    
    const words = plainText.match(/\b[a-z]{4,}\b/g) || [];
    const frequency = {};
    
    words.forEach(word => {
        if (!stopWords.has(word)) {
            frequency[word] = (frequency[word] || 0) + 1;
        }
    });
    
    const sorted = Object.entries(frequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5) // Limit to top 5 for tags
        .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1)); // Capitalize
    
    if (sorted.length > 0) {
        return sorted.join(', ');
    }
    
    return 'Islam, Berita, Info, Terkini, Dakwah';
}
