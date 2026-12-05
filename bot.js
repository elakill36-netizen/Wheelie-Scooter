const BOT_TOKEN = process.env.BOT_TOKEN || "9131424168:AAEiqYoJRR1Po9U6r0nYwv7oTBeLsUzF2cs";
const MINI_APP_URL = "https://phenomenal-alpaca-d04bde.netlify.app";

const API = `https://api.telegram.org/bot${BOT_TOKEN}`;
let offset = 0;

async function tg(method, body = {}) {
  const res = await fetch(`${API}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return res.json();
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function handleUpdate(update) {
  const msg = update.message;
  if (!msg || !msg.text) return;

  const chatId = msg.chat.id;
  const firstName = msg.from?.first_name || "райдер";

  if (msg.text.trim().startsWith("/start")) {
    const text =
      `<b>Салют, ${escapeHtml(firstName)}! Добро пожаловать в Wheelie Scooter</b> ⚡🏍\n\n` +
      `Лови баланс в зелёной зоне, прожимай <b>«СТОЯ»</b> за <b>×2</b> очками, открывай новый транспорт и собирай крутые сборки.\n\n` +
      `Жми <b>«🏍 Играть»</b> и выезжай на трассу!`;

    await tg("sendMessage", {
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      reply_markup: {
        inline_keyboard: [
          [{ text: "🏍 Играть", web_app: { url: MINI_APP_URL } }],
        ],
      },
    });
  }
}

async function poll() {
  while (true) {
    try {
      const data = await tg("getUpdates", {
        offset,
        timeout: 30,
        allowed_updates: ["message"],
      });
      if (data.ok && Array.isArray(data.result)) {
        for (const update of data.result) {
          offset = update.update_id + 1;
          await handleUpdate(update);
        }
      }
    } catch (err) {
      console.error("Ошибка:", err.message);
      await new Promise((r) => setTimeout(r, 3000));
    }
  }
}

console.log("Бот запущен на Railway — ждёт нажатия /start...");
poll();
