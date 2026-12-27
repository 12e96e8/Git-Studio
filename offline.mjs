// 內嵌 React 和樣式，解壓後不需要本機伺服器。
import { readFileSync, writeFileSync } from "node:fs";
const read = (path) => readFileSync("dist/" + path, "utf8");
let html = read("index.html");
const script = read(html.match(/src="([^"]+.js)"/)[1]);
html = html
  .replace(/<script[^>]+><\/script>/, "")
  .replace(
    /<link[^>]+href="([^"]+.css)">/,
    (_, path) => "<style>" + read(path) + "</style>",
  )
  .replace(
    "</body>",
    () =>
      "<script>" +
      script.replace(/<\/script/gi, "<\\/script") +
      "</script></body>",
  );
writeFileSync("Git-Studio-X-V12.html", html);
