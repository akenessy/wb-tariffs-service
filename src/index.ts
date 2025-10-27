import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

import type { BoxTariff } from "./services/wbService.js";
import { getBoxTariffs } from "./services/wbService.js";
import knexConfig from "./knexfile.mjs";
import KnexPkg from "knex"; // CommonJS импорт через default

// Если нужен тип Knex
import type { Knex } from "knex";

// Создаём экземпляр knex
const config = knexConfig.development;
if (!config) throw new Error("Knex development config is missing");

const knex: Knex = KnexPkg(config); // всё работает

async function saveTariffs(tariffs: BoxTariff[]) {
  for (const t of tariffs) {
    await knex("tariffs").insert(t).onConflict(["sku", "date"]).merge();
  }
}

async function fetchAndStore() {
  const token = process.env.WB_API_TOKEN;
  if (!token) {
    console.error("WB_API_TOKEN не задан!");
    return;
  }

  const skuList = [123456, 234567];
  const today = new Date().toISOString().slice(0, 10);

  for (const sku of skuList) {
    const tariffs = await getBoxTariffs(token, sku, today);
    console.log(`Тарифы WB для SKU ${sku}:`, tariffs);
    if (tariffs.length > 0) {
      await saveTariffs(tariffs);
      console.log(`Сохранено в БД`);
    }
  }
}

console.log("WB Tariffs Service started");
fetchAndStore();
setInterval(fetchAndStore, 60 * 60 * 1000);
