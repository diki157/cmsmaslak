/**
 * Simple API Test Runner for CMS Maslak
 * Tests basic API endpoints and reports results
 */

const BASE_URL = "http://localhost:3001";

async function testAPI(method, endpoint, body = null) {
  try {
    const options = {
      method,
      headers: {
        "Content-Type": "application/json",
      },
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(`${BASE_URL}${endpoint}`, options);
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

async function runTests() {
  console.log("=".repeat(60));
  console.log("AUTOMATED QA TEST - CMS ISLAMI");
  console.log("=".repeat(60));
  console.log("");

  let passed = 0;
  let failed = 0;

  // Test 1: GET Articles
  console.log("[TEST 1] GET /api/articles");
  const test1 = await testAPI("GET", "/api/articles");
  if (test1.ok && Array.isArray(test1.data)) {
    console.log("✓ PASS - Found", test1.data.length, "articles");
    passed++;
  } else {
    console.log("✗ FAIL -", test1.error || "Invalid response");
    failed++;
  }
  console.log("");

  // Test 2: GET Categories
  console.log("[TEST 2] GET /api/categories");
  const test2 = await testAPI("GET", "/api/categories");
  if (test2.ok && Array.isArray(test2.data)) {
    console.log("✓ PASS - Found", test2.data.length, "categories");
    passed++;
  } else {
    console.log("✗ FAIL -", test2.error || "Invalid response");
    failed++;
  }
  console.log("");

  // Test 3: GET Tags
  console.log("[TEST 3] GET /api/tags");
  const test3 = await testAPI("GET", "/api/tags");
  if (test3.ok && Array.isArray(test3.data)) {
    console.log("✓ PASS - Found", test3.data.length, "tags");
    passed++;
  } else {
    console.log("✗ FAIL -", test3.error || "Invalid response");
    failed++;
  }
  console.log("");

  // Test 4: CREATE Article
  console.log("[TEST 4] POST /api/articles (Create)");
  const articleData = {
    title: "QA Test Article " + Date.now(),
    slug: "qa-test-" + Date.now(),
    content: "<p>This is automated test content</p>",
    description:
      "Automated test description for QA testing purposes. This should be between 120-160 characters long.",
    keywords: "qa, test, automated",
    tags: "QA,Test",
    status: "draft",
    category_id: 1,
    author_id: 1,
    published_by: 1,
  };
  const test4 = await testAPI("POST", "/api/articles", articleData);
  let createdId = null;
  if (test4.ok && test4.data.success) {
    createdId = test4.data.id;
    console.log("✓ PASS - Created article ID:", createdId);
    passed++;
  } else {
    console.log("✗ FAIL -", test4.error || test4.data?.error);
    failed++;
  }
  console.log("");

  // Test 5: UPDATE Article
  if (createdId) {
    console.log("[TEST 5] PUT /api/articles (Update)");
    const updateData = {
      id: createdId,
      title: "Updated QA Test Article",
      content: "<p>Updated test content</p>",
    };
    const test5 = await testAPI("PUT", "/api/articles", updateData);
    if (test5.ok && test5.data.success) {
      console.log("✓ PASS - Updated article ID:", createdId);
      passed++;
    } else {
      console.log("✗ FAIL -", test5.error || test5.data?.error);
      failed++;
    }
    console.log("");

    // Test 6: DELETE Article
    console.log("[TEST 6] DELETE /api/articles (Delete)");
    const test6 = await testAPI("DELETE", `/api/articles/${createdId}`);
    if (test6.ok && test6.data.success) {
      console.log("✓ PASS - Deleted article ID:", createdId);
      passed++;
    } else {
      console.log("✗ FAIL -", test6.error || test6.data?.error);
      failed++;
    }
    console.log("");
  }

  // Test 7: AI Suggest - Title
  console.log("[TEST 7] POST /api/ai-suggest (Title)");
  const aiData = {
    type: "title",
    content: "This is a test article about programming and technology",
    title: "",
    currentValue: "",
  };
  const test7 = await testAPI("POST", "/api/ai-suggest", aiData);
  if (test7.ok && test7.data.success && test7.data.suggestion) {
    console.log(
      "✓ PASS - Suggestion:",
      test7.data.suggestion.substring(0, 50) + "..."
    );
    passed++;
  } else {
    console.log("✗ FAIL -", test7.error || "No suggestion");
    failed++;
  }
  console.log("");

  // Test 8: AI Suggest - Keywords
  console.log("[TEST 8] POST /api/ai-suggest (Keywords)");
  const aiData2 = {
    type: "keywords",
    content: "JavaScript Python programming development coding software",
    title: "Programming Guide",
    currentValue: "",
  };
  const test8 = await testAPI("POST", "/api/ai-suggest", aiData2);
  if (test8.ok && test8.data.success && test8.data.suggestion) {
    console.log("✓ PASS - Keywords:", test8.data.suggestion);
    passed++;
  } else {
    console.log("✗ FAIL -", test8.error || "No suggestion");
    failed++;
  }
  console.log("");

  // Test 9: GET Settings
  console.log("[TEST 9] GET /api/settings");
  const test9 = await testAPI("GET", "/api/settings");
  if (test9.ok && test9.data) {
    console.log("✓ PASS - Settings retrieved");
    passed++;
  } else {
    console.log("✗ FAIL -", test9.error || "Settings not found");
    failed++;
  }
  console.log("");

  // Summary
  console.log("=".repeat(60));
  console.log("TEST SUMMARY");
  console.log("=".repeat(60));
  console.log("Total Tests:", passed + failed);
  console.log("Passed:", passed);
  console.log("Failed:", failed);
  console.log(
    "Pass Rate:",
    ((passed / (passed + failed)) * 100).toFixed(2) + "%"
  );
  console.log("=".repeat(60));
  console.log("");

  if (failed > 0) {
    console.log("Status: FAILED - Some tests did not pass");
    process.exit(1);
  } else {
    console.log("Status: SUCCESS - All tests passed!");
    process.exit(0);
  }
}

console.log("Starting automated QA tests...");
console.log("Connecting to:", BASE_URL);
console.log("");

runTests().catch((error) => {
  console.error("Test suite crashed:", error);
  process.exit(1);
});
