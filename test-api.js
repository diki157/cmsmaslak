/**
 * API Test Suite untuk CMS Maslak
 *
 * Cara menjalankan:
 * 1. Pastikan server running: npm run server
 * 2. Jalankan: node test-api.js
 */

const BASE_URL = "http://localhost:3000";

// Helper function untuk HTTP requests
async function makeRequest(endpoint, options = {}) {
  try {
    const url = `${BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();
    return {
      ok: response.ok,
      status: response.status,
      data,
    };
  } catch (error) {
    return {
      ok: false,
      error: error.message,
    };
  }
}

// Test hasil
const results = {
  total: 0,
  passed: 0,
  failed: 0,
  tests: [],
};

function logTest(name, passed, message = "") {
  results.total++;
  if (passed) {
    results.passed++;
    console.log(`✅ PASS: ${name}`);
  } else {
    results.failed++;
    console.log(`❌ FAIL: ${name}`);
    if (message) console.log(`   → ${message}`);
  }
  results.tests.push({ name, passed, message });
}

// ==================== TESTS ====================

async function testArticleAPI() {
  console.log("\n📰 Testing Article API...\n");

  // Test 1: GET all articles
  const getAll = await makeRequest("/api/articles");
  logTest(
    "GET /api/articles - Should return articles array",
    getAll.ok && Array.isArray(getAll.data),
    getAll.ok ? `Found ${getAll.data.length} articles` : getAll.error
  );

  // Test 2: CREATE article
  const createData = {
    title: "Test Article " + Date.now(),
    slug: "test-article-" + Date.now(),
    content: "<p>Test content</p>",
    description:
      "Test description for SEO purposes, should be between 120-160 characters for optimal search engine results.",
    keywords: "test, article, automated",
    tags: "Test,Automated",
    status: "draft",
    category_id: 1,
    author_id: 1,
    published_by: 1,
  };

  const create = await makeRequest("/api/articles", {
    method: "POST",
    body: JSON.stringify(createData),
  });

  logTest(
    "POST /api/articles - Should create new article",
    create.ok && create.data.success,
    create.ok ? `Article ID: ${create.data.id}` : create.error
  );

  const createdArticleId = create.data?.id;

  // Test 3: UPDATE article
  if (createdArticleId) {
    const updateData = {
      id: createdArticleId,
      title: "Updated Test Article",
      content: "<p>Updated content</p>",
    };

    const update = await makeRequest("/api/articles", {
      method: "PUT",
      body: JSON.stringify(updateData),
    });

    logTest(
      "PUT /api/articles - Should update article",
      update.ok && update.data.success,
      update.ok ? "Article updated" : update.error
    );

    // Test 4: DELETE article
    const deleteArticle = await makeRequest(
      `/api/articles/${createdArticleId}`,
      {
        method: "DELETE",
      }
    );

    logTest(
      "DELETE /api/articles/:id - Should delete article",
      deleteArticle.ok && deleteArticle.data.success,
      deleteArticle.ok ? "Article deleted" : deleteArticle.error
    );
  }
}

async function testCategoryAPI() {
  console.log("\n📂 Testing Category API...\n");

  // Test 1: GET all categories
  const getAll = await makeRequest("/api/categories");
  logTest(
    "GET /api/categories - Should return categories",
    getAll.ok && Array.isArray(getAll.data),
    getAll.ok ? `Found ${getAll.data.length} categories` : getAll.error
  );

  // Test 2: CREATE category
  const createData = {
    name: "Test Category " + Date.now(),
    slug: "test-category-" + Date.now(),
    description: "Test category description",
  };

  const create = await makeRequest("/api/categories", {
    method: "POST",
    body: JSON.stringify(createData),
  });

  logTest(
    "POST /api/categories - Should create category",
    create.ok && create.data.success,
    create.ok ? `Category ID: ${create.data.id}` : create.error
  );

  const categoryId = create.data?.id;

  // Test 3: DELETE category
  if (categoryId) {
    const deleteCategory = await makeRequest(`/api/categories/${categoryId}`, {
      method: "DELETE",
    });

    logTest(
      "DELETE /api/categories/:id - Should delete category",
      deleteCategory.ok && deleteCategory.data.success,
      deleteCategory.ok ? "Category deleted" : deleteCategory.error
    );
  }
}

async function testTagAPI() {
  console.log("\n🏷️  Testing Tag API...\n");

  // Test 1: GET all tags
  const getAll = await makeRequest("/api/tags");
  logTest(
    "GET /api/tags - Should return tags",
    getAll.ok && Array.isArray(getAll.data),
    getAll.ok ? `Found ${getAll.data.length} tags` : getAll.error
  );

  // Test 2: CREATE tag
  const createData = {
    name: "Test Tag " + Date.now(),
    slug: "test-tag-" + Date.now(),
  };

  const create = await makeRequest("/api/tags", {
    method: "POST",
    body: JSON.stringify(createData),
  });

  logTest(
    "POST /api/tags - Should create tag",
    create.ok && create.data.success,
    create.ok ? `Tag ID: ${create.data.id}` : create.error
  );

  const tagId = create.data?.id;

  // Test 3: DELETE tag
  if (tagId) {
    const deleteTag = await makeRequest(`/api/tags/${tagId}`, {
      method: "DELETE",
    });

    logTest(
      "DELETE /api/tags/:id - Should delete tag",
      deleteTag.ok && deleteTag.data.success,
      deleteTag.ok ? "Tag deleted" : deleteTag.error
    );
  }
}

async function testAISuggestAPI() {
  console.log("\n🤖 Testing AI Suggest API...\n");

  const testCases = [
    {
      type: "title",
      content:
        "Artikel tentang pemrograman dan teknologi modern yang semakin berkembang pesat",
      title: "",
      currentValue: "",
    },
    {
      type: "description",
      content:
        "Pemrograman adalah keterampilan penting di era digital. Artikel ini membahas berbagai bahasa pemrograman dan framework modern.",
      title: "Belajar Programming",
      currentValue: "",
    },
    {
      type: "keywords",
      content:
        "JavaScript Python Java programming development code software engineering",
      title: "Programming Languages",
      currentValue: "",
    },
    {
      type: "tags",
      content: "Web development, mobile apps, database design, API development",
      title: "Full Stack Development",
      currentValue: "",
    },
  ];

  for (const testCase of testCases) {
    const response = await makeRequest("/api/ai-suggest", {
      method: "POST",
      body: JSON.stringify(testCase),
    });

    logTest(
      `POST /api/ai-suggest (${testCase.type}) - Should return suggestion`,
      response.ok && response.data.success && response.data.suggestion,
      response.ok
        ? `Suggestion: "${response.data.suggestion.substring(0, 50)}..."`
        : response.error
    );
  }
}

async function testSettingsAPI() {
  console.log("\n⚙️  Testing Settings API...\n");

  // Test 1: GET settings
  const getSettings = await makeRequest("/api/settings");
  logTest(
    "GET /api/settings - Should return settings",
    getSettings.ok && getSettings.data,
    getSettings.ok ? "Settings retrieved" : getSettings.error
  );

  // Test 2: UPDATE settings
  const updateData = {
    site_name: " CMS Maslak",
    site_description: "Test description",
    site_url: "http://localhost:3000",
  };

  const updateSettings = await makeRequest("/api/settings", {
    method: "POST",
    body: JSON.stringify(updateData),
  });

  logTest(
    "POST /api/settings - Should update settings",
    updateSettings.ok && updateSettings.data.success,
    updateSettings.ok ? "Settings updated" : updateSettings.error
  );
}

// ==================== RUN ALL TESTS ====================

async function runAllTests() {
  console.log("\n🚀 Starting API Tests for CMS Maslak...\n");
  console.log("=".repeat(50));

  try {
    await testArticleAPI();
    await testCategoryAPI();
    await testTagAPI();
    await testAISuggestAPI();
    await testSettingsAPI();

    console.log("\n" + "=".repeat(50));
    console.log("\n📊 TEST SUMMARY\n");
    console.log(`Total Tests: ${results.total}`);
    console.log(`✅ Passed: ${results.passed}`);
    console.log(`❌ Failed: ${results.failed}`);
    console.log(
      `📈 Pass Rate: ${((results.passed / results.total) * 100).toFixed(2)}%`
    );

    if (results.failed > 0) {
      console.log("\n❌ Failed Tests:");
      results.tests
        .filter((t) => !t.passed)
        .forEach((t) => console.log(`   - ${t.name}`));
    }

    console.log("\n" + "=".repeat(50));

    // Exit code: 0 for success, 1 for failures
    process.exit(results.failed > 0 ? 1 : 0);
  } catch (error) {
    console.error("\n💥 Test suite crashed:", error);
    process.exit(1);
  }
}

// Run tests
runAllTests();
