import { DatabaseSync } from "node:sqlite";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../worker/index.mjs";
import stock from "../src/data/stock.json" with {type:"json"};

const db = new DatabaseSync(":memory:");
db.exec(readFileSync("worker/schema.sql","utf8"));
const DB = {
  prepare(sql) {
    const statement = db.prepare(sql);
    return {bind:(...args)=>({
      all:()=>({results:statement.all(...args)}),
      run:()=>({meta:statement.run(...args)}),
      read:sql.startsWith("SELECT"),
    })};
  },
  batch:queries=>queries.map(q=>q.read?q.all():q.run()),
};
const env = { DB, ORDERS_ENABLED:"true", SHOP_EMAIL:"shop@example.org", ORDER_FROM:"orders@example.org",
  RESEND_API_KEY:"test", WA_PHONE_ID:"test", WA_VERSION:"test", WA_TOKEN:"test", WA_TEMPLATE:"test", WA_RECIPIENT:"staff" };
const messages=[];
globalThis.fetch=async (url,options)=>{
  const msg=JSON.parse(options.body);
  messages.push(msg);
  return {ok:messages.length>3 || msg.to!=="staff"};
};
const item=stock[0];
const body={name:"Test",area:"Kilimani",phone:"0712345678",email:"customer@example.org",whatsapp:true,
  basket:[{slug:item.handle,variant:item.label,quantity:2}],subtotal:item.price*2};
const tasks=[];
const ctx={waitUntil:p=>tasks.push(p)};
const id=crypto.randomUUID();
async function send(data,key=id){
  const res=await worker.fetch(new Request("https://example.org/api/orders",{method:"POST",
    headers:{"Content-Type":"application/json",Origin:"https://example.org","Idempotency-Key":key},
    body:JSON.stringify(data)}),env,ctx);
  await Promise.all(tasks);
  return res;
}
assert.equal((await send({...body,subtotal:0})).status,400);
const first=await (await send(body)).json();
assert.ok(first.reference);
assert.deepEqual(await (await send(body)).json(),first);
assert.equal((await send({...body,area:"Westlands"})).status,409);
assert.equal(messages.length,3);
assert.match(messages.find(m=>m.to[0]===env.SHOP_EMAIL).text,/wa.me\/254712345678/);
db.exec("UPDATE jobs SET due=0");
worker.scheduled({},env,ctx);
await Promise.all(tasks);
assert.equal(messages.length,4);
assert.equal(messages.at(-1).to,"staff");
await send({...body,whatsapp:false},crypto.randomUUID());
assert.ok(JSON.stringify(messages.slice(4)).includes("tel:+254712345678"));
assert.ok(!JSON.stringify(messages.slice(4)).includes("wa.me"));
console.log("Order validation, retries, consent and notifications passed");
