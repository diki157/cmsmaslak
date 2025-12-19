    const text = await res.text();
    console.log("Body:", text.substring(0, 500)); // Show first 500 chars
  } catch (e) {
    console.error("Error:", e);
  }
}

test();
