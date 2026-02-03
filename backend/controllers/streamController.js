import sse from "../utils/sse.js";

export default function sseStream(req, res) {
  res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
  res.setHeader("Cache-Control", "no-cache, no-transform");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");

  res.flushHeaders();

  res.write('data: "conectado"\n\n');

  const keepAlive = setInterval(() => {
    res.write(":\n\n");
  }, 15000);

  sse.addClient(res);

  req.on("close", () => {
    clearInterval(keepAlive);
    sse.removeClient(res);
  });
}
