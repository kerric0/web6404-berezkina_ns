const cropRows = document.getElementById("crop-rows");
const cropMessage = document.getElementById("crop-message");
const refreshInterval = 5 * 60 * 1000;

function isCrop(crop) {
  return crop !== null &&
    typeof crop === "object" &&
    typeof crop.name === "string" &&
    typeof crop.season === "string" &&
    Number.isInteger(crop.days) &&
    Number.isInteger(crop.price);
}

function createCropRow({ name, season, days, price }) {
  const row = document.createElement("tr");
  const columns = [
    [name, "left"],
    [season, "center"],
    [days, "center"],
    [price, "right"],
  ];

  for (const [value, alignment] of columns) {
    const cell = row.insertCell();
    cell.className = `table__cell table__cell_${alignment}`;
    cell.textContent = value;
  }

  return row;
}

async function refreshCrops() {
  try {
    const response = await fetch(cropRows.dataset.source, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const { data } = await response.json();
    if (!Array.isArray(data) || !data.every(isCrop)) {
      throw new Error("Сервер вернул данные в неожиданном формате.");
    }

    cropRows.replaceChildren(...data.map(createCropRow));
    cropMessage.hidden = true;
  } catch (error) {
    console.error("Ошибка загрузки урожая:", error);
    cropMessage.hidden = false;
    cropMessage.textContent = "Не удалось обновить таблицу. Показаны последние доступные данные.";
  }
}

refreshCrops();
setInterval(refreshCrops, refreshInterval);
