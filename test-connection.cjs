const http = require("http");

const options = {
  hostname: "localhost",
  port: 3001,
  path: "/api/articles",
  method: "GET",
  timeout: 2000,
};

const req = http.request(options, (res) => {
  console.log(`STATUS: ${res.statusCode}`);
  res.on("data", (chunk) => {
    console.log(`BODY START: ${chunk.toString().substring(0, 100)}`);
  });
  res.on("end", () => {
    console.log("No more data in response.");
  });
});

req.on("error", (e) => {
  console.error(`problem with request: ${e.message}`);
});

req.end();
