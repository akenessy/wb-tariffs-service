import axios from "axios";

export interface BoxTariff {
  sku: number;
  boxPrice: number;
  coefficient: number;
  date: string;
}

interface WbApiResponse {
  response: {
    data: {
      dtNextBox: string;
      dtTillMax: string;
      warehouseList: {
        boxDeliveryBase: string;
        boxDeliveryCoefExpr: string;
        boxDeliveryLiter: string;
        boxStorageBase: string;
        boxStorageCoefExpr: string;
        boxStorageLiter: string;
        warehouseName: string;
        geoName: string;
      }[];
    };
  };
}

export async function getBoxTariffs(
  token: string,
  sku: number,
  date: string
): Promise<BoxTariff[]> {
  try {
    const response = await axios.get<WbApiResponse>(
      "https://common-api.wildberries.ru/api/v1/tariffs/box",
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        params: { sku, date },
      }
    );

    const warehouseList = response.data.response?.data?.warehouseList;
    if (!Array.isArray(warehouseList)) {
      console.warn(
        `WB API вернул пустой или некорректный объект для SKU ${sku}:`,
        response.data
      );
      return [];
    }

    // Преобразуем в BoxTariff[] и фильтруем нули
    const tariffs: BoxTariff[] = warehouseList
      .map((w) => ({
        sku,
        boxPrice: parseFloat(w.boxDeliveryBase.replace(",", ".")) || 0,
        coefficient: parseFloat(w.boxDeliveryCoefExpr.replace(",", ".")) || 0,
        date,
      }))
      .filter((t) => t.boxPrice > 0 && t.coefficient > 0);

    // Убираем дубликаты по ключу sku_boxPrice_coefficient
    const uniqueTariffs = Array.from(
      new Map(
        tariffs.map((t) => [`${t.sku}_${t.boxPrice}_${t.coefficient}`, t])
      ).values()
    );

    return uniqueTariffs;
  } catch (error: any) {
    console.error(
      "Ошибка запроса к WB API:",
      error.response?.data || error.message
    );
    return [];
  }
}
