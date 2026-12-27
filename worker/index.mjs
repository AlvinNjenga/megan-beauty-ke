import stock from "../src/data/stock.json" with { type: "json" };

function valid(value, max) {
  return typeof value === "string" && value.trim() && value.length <= max && !/\p{Cc}/u.test(value);
}

function order(input) {
  const { name, phone, email, area, whatsapp, basket, subtotal } = input ?? {};
  if (!valid(name,90) || !valid(area,150) || !valid(phone,22) ||
      !valid(email,160) || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email) ||
      typeof whatsapp !== "boolean" || !Array.isArray(basket) || !basket.length || basket.length > 100) return;
  const mobile = phone.replaceAll(" ","").replace(/^(0|\+254)/,"254");
  if (!/^254[17]\d{8}$/.test(mobile)) return;
  let total = 0;
  const items = [];
  for (const line of basket) {
    const row = stock.find(r => r.handle === line?.slug && r.label === line?.variant);
    if (!row || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 999) return;
    total += row.price * line.quantity;
    items.push(line.quantity + " × " + row.name + " (" + row.label + ") KSh " + row.price * line.quantity);
  }
  if (total !== subtotal) return;
  return { name:name.trim(), phone: mobile, area:area.trim(), email, whatsapp, items, subtotal };
}

async function save(request, env, ctx) {
  const id = request.headers.get("Idempotency-Key");
  const bad = () => Response.json({error:"Invalid order"}, {status:400});
  if (!/^[\da-f]{8}(-[\da-f]{4}){3}-[\da-f]{12}$/i.test(id) ||
      request.headers.get("content-type") !== "application/json" ||
      request.headers.get("origin") !== new URL(request.url).origin ||
      Number(request.headers.get("content-length")) > 50000) return bad();
  const data = order(await request.json().catch(() => null));
  if (!data) return bad();
  const payload = JSON.stringify(data);
  const ref = "MG-" + crypto.randomUUID().slice(0,8).toUpperCase();
  const db = env.DB;
  const channels = ["shop","customer"];
  if (env.WA_TOKEN && env.WA_TEMPLATE && env.WA_PHONE_ID && env.WA_VERSION && env.WA_RECIPIENT) channels.push("staff");
  const [, result] = await db.batch([
    db.prepare("INSERT INTO orders(id,reference,payload) VALUES(?,?,?) ON CONFLICT(id) DO NOTHING").bind(id,ref,payload),
    db.prepare("SELECT reference,payload FROM orders WHERE id=?").bind(id),
    ...channels.map(channel => db.prepare("INSERT OR IGNORE INTO jobs(order_id,channel) VALUES(?,?)").bind(id,channel)),
  ]);
  const saved = result.results[0];
  if (saved.payload !== payload) return Response.json({error:"Conflict"},{status:409});
  ctx.waitUntil(deliver(env,id));
  return Response.json({reference:saved.reference});
}

async function notify(env, job) {
  const {reference:ref, channel} = job;
  const o = JSON.parse(job.payload);
  const contact = o.whatsapp
    ? "https://wa.me/" + o.phone + "?text=" + encodeURIComponent("Hi " + o.name + ", thanks for your order " + ref + ". ")
    : "tel:+" + o.phone;
  const summary = [...o.items,"Subtotal KSh " + o.subtotal].join("\n");
  const details = [o.name, "+" + o.phone, o.area, summary, contact].join("\n");
  let url, body, token;
  const headers = {"Content-Type":"application/json"};
  if (channel === "staff") {
    url = "https://graph.facebook.com/" + env.WA_VERSION + "/" + env.WA_PHONE_ID + "/messages";
    token = env.WA_TOKEN;
    const parameters = [ref, o.name, "+" + o.phone, o.area, summary.replaceAll("\n"," / "), contact]
      .map(text => ({type:"text", text}));
    body = { messaging_product:"whatsapp", to:env.WA_RECIPIENT, type:"template",
      template:{name:env.WA_TEMPLATE, language:{code:env.WA_LANGUAGE || "en"},
        components:[{type:"body",parameters}]} };
  } else {
    url = "https://api.resend.com/emails";
    token = env.RESEND_API_KEY;
    headers["Idempotency-Key"] = job.order_id + "-" + channel;
    const shop = channel === "shop";
    body = {from:env.ORDER_FROM, to:[shop ? env.SHOP_EMAIL : o.email],
      subject:"Megyn Beauty · Order " + ref,
      text: shop ? details + "\nCheck stock and delivery costs before contacting the customer."
        : "Thanks for your order " + ref + ". We’re processing it.\n\n" + summary +
          "\n\nWe’ll confirm availability, delivery time and the full cost including delivery before dispatch. Pay on arrival."};
  }
  headers.Authorization = "Bearer " + token;
  const response = await fetch(url,{method:"POST",headers,body:JSON.stringify(body),signal:AbortSignal.timeout(12000)});
  return response.ok;
}

async function deliver(env, id) {
  const db = env.DB;
  const {results} = await db.prepare(
    "SELECT jobs.*,reference,payload FROM jobs JOIN orders ON orders.id=order_id WHERE state='pending' AND due<=unixepoch() AND (? IS NULL OR order_id=?) ORDER BY due LIMIT 15"
  ).bind(id,id).all();
  await Promise.all(results.map(async job => {
    const keys = [job.order_id,job.channel];
    const lock = await db.prepare("UPDATE jobs SET due=unixepoch()+180, attempts=attempts+1 WHERE order_id=? AND channel=? AND state='pending' AND due<=unixepoch()").bind(...keys).run();
    if (!lock.meta.changes) return;
    const accepted = await notify(env,job).catch(() => false);
    const state = accepted ? "accepted" : job.attempts >= 4 ? "failed" : "pending";
    await db.prepare("UPDATE jobs SET state=? WHERE order_id=? AND channel=?").bind(state,...keys).run();
    if (state === "failed") console.error("Notification failed",job.reference,job.channel);
  }));
}

export default {
  fetch(request,env,ctx) {
    if (new URL(request.url).pathname !== "/api/orders") return env.ASSETS.fetch(request);
    if (request.method !== "POST") return new Response(null,{status:405});
    if (env.ORDERS_ENABLED !== "true" || !env.SHOP_EMAIL || !env.ORDER_FROM || !env.RESEND_API_KEY)
      return Response.json({error:"Offline"},{status:503});
    return save(request,env,ctx);
  },
  scheduled(event,env,ctx) {
    if (env.ORDERS_ENABLED === "true") ctx.waitUntil(deliver(env,null));
  }
};
