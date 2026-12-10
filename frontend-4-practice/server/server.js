import { getToday, getSlots } from "./database.js";

const DELAY_MS = 450;

function reply(res, status, body) {
  if (res.destroyed || res.writableEnded) return;
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  res.end(JSON.stringify(body));
}

function parseDate(params) {
  const values = ["day", "month", "year"].map((key) => params.get(key));
  if (values.some((value) => value === null || !/^\d{1,4}$/.test(value))) return null;

  const [day, month, year] = values.map(Number);
  if (year < 1900 || month > 11 || day < 1 || day > 31) return null;
  const date = new Date(Date.UTC(year, month, day));
  return date.getUTCMonth() === month && date.getUTCDate() === day
    ? { day, month, year } : null;
}

function handleRequest(req, res, next) {
  const url = new URL(req.url, "http://localhost");
  if (!url.pathname.startsWith("/api/")) return next();
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return reply(res, 405, { error: "Поддерживается только GET." });
  }

  const timer = setTimeout(() => {
    try {
      if (url.pathname === "/api/booking/today") return reply(res, 200, getToday());
      if (url.pathname === "/api/slots") {
        const date = parseDate(url.searchParams);
        if (!date) return reply(res, 400, { error: "Некорректная дата." });
        return reply(res, 200, { date, slots: getSlots(date) });
      }
      return reply(res, 404, { error: "Адрес не найден." });
    } catch {
      return reply(res, 500, { error: "Ошибка сервера." });
    }
  }, DELAY_MS);
  res.once("close", () => clearTimeout(timer));
}

export default function bookingServer() {
  return {
    name: "sever-mock-booking",
    configureServer(server) {
      server.middlewares.use(handleRequest);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handleRequest);
    },
  };
}
