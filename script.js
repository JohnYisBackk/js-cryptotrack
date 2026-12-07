"use strict";

lucide.createIcons();

/* ========================================== */
/* SELECT ELEMENTS */
/* ========================================== */

const fullAppDateValue = document.querySelector("#fullAppDateValue");
const refreshBtn = document.querySelector("#refreshBtn");

const cryptoCards = document.querySelector(".crypto-cards");

const cryptoMainLogo = document.querySelector("#cryptoMainLogo");
const cryptoMainName = document.querySelector("#cryptoMainName");
const cryptoMainSymbol = document.querySelector("#cryptoMainSymbol");
const cryptoMainDescription = document.querySelector("#cryptoMainDescription");
const cryptoMainPriceValue = document.querySelector("#cryptoMainPriceValue");
const cryptoMainPercentage = document.querySelector("#cryptoMainPercentage");
const cryptoMainPercentageBox = document.querySelector(
  ".crypto-main-percentage-box",
);
const cryptoMainChart = document.querySelector("#cryptoMainChart");

const cryptoMarketCapValue = document.querySelector("#cryptoMarketCapValue");
const cryptoMarketCapPercentage = document.querySelector(
  "#cryptoMarketCapPercentage",
);
const cryptoVolumeValue = document.querySelector("#cryptoVolumeValue");
const cryptoVolumePercentage = document.querySelector(
  "#cryptoVolumePercentage",
);
const cryptoCirculatingSupplyValue = document.querySelector(
  "#cryptoCirculatingSupplyValue",
);
const cryptoMaxSupplyValue = document.querySelector("#cryptoMaxSupplyValue");

const searchInput = document.querySelector("#searchInput");
const sortSelect = document.querySelector("#sortSelect");
const cryptoTableBody = document.querySelector("#cryptoTableBody");

const apiErrorMessage = document.querySelector("#apiErrorMessage");

/* ========================================== */
/* DATA */
/* ========================================== */

const API_URL = "https://cryptotrack-api.samueljahnog.workers.dev";

const featuredCryptoIds = ["bitcoin", "ethereum", "solana", "binancecoin"];

/* ========================================== */
/* STATE */
/* ========================================== */

let cryptocurrencies = [];

let activeCrypto = "bitcoin";
let searchQuery = "";
let activeSort = "market-cap";

let currencyChart = null;
let cryptoMarketCharts = [];
let cryptoCardCharts = [];

let isLoading = false;

/* ========================================== */
/* FETCH CRYPTOCURRENCIES */
/* ========================================== */

async function fetchCryptocurrencies() {
  try {
    const response = await fetch(`${API_URL}/coins/markets`);

    if (!response.ok) {
      throw new Error("Failed to fetch cryptocurrencies.");
    }

    const data = await response.json();

    cryptocurrencies = data;

    console.log(cryptocurrencies);
  } catch (error) {
    console.error("Failed to fetch cryptocurrencies.", error);

    throw error;
  }
}
/* ========================================== */
/* FETCH CRYPTO DETAILS */
/* ========================================== */

async function fetchCryptoDetails(cryptoId) {
  try {
    const response = await fetch(`${API_URL}/coins/${cryptoId}`);

    if (!response.ok) {
      throw new Error("Failed to fetch crypto details.");
    }

    const data = await response.json();

    return data;
  } catch (error) {
    console.error("Failed to fetch crypto details.", error);

    return null;
  }
}

/* ========================================== */
/* FETCH CRYPTO CHART DATA */
/* ========================================== */

async function fetchCryptoChartData(cryptoId) {
  try {
    const response = await fetch(`${API_URL}/coins/${cryptoId}/market_chart`);

    if (!response.ok) {
      throw new Error("Failed to fetch crypto chart data.");
    }

    const data = await response.json();

    return data.prices;
  } catch (error) {
    console.error("Failed to fetch crypto chart data.", error);

    return [];
  }
}

/* ========================================== */
/* FORMAT PRICE */
/* ========================================== */

function formatPrice(price) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: price < 1 ? 8 : 2,
  }).format(price);
}

/* ========================================== */
/* FORMAT LARGE NUMBER */
/* ========================================== */

function formatLargeNumber(number) {
  if (number === null || number === undefined) {
    return "N/A";
  }

  if (number >= 1e12) {
    return (number / 1e12).toFixed(2) + "T";
  }

  if (number >= 1e9) {
    return (number / 1e9).toFixed(2) + "B";
  }

  if (number >= 1e6) {
    return (number / 1e6).toFixed(2) + "M";
  }

  if (number >= 1e3) {
    return (number / 1e3).toFixed(2) + "K";
  }

  return number.toFixed(2);
}

/* ========================================== */
/* FORMAT PERCENTAGE */
/* ========================================== */

function formatPercentage(percentage) {
  if (percentage === null || percentage === undefined) {
    return "N/A";
  }

  const sign = percentage > 0 ? "+" : "";

  return `${sign}${percentage.toFixed(2)}%`;
}

/* ========================================== */
/* UPDATE LAST REFRESH DATE */
/* ========================================== */

function updateLastRefreshDate() {
  const now = new Date();

  const formattedDate = now.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  fullAppDateValue.textContent = `Last update ${formattedDate}`;
}

/* ========================================== */
/* CREATE CRYPTO CARD */
/* ========================================== */

function createCryptoCard(crypto) {
  const card = document.createElement("div");
  card.classList.add("crypto-card");

  card.dataset.id = crypto.id;

  const percentage = crypto.price_change_percentage_24h;
  const changeClass = percentage >= 0 ? "positive" : "negative";
  const changeIcon = percentage >= 0 ? "arrow-up" : "arrow-down";

  if (crypto.id === activeCrypto) {
    card.classList.add("active");
  }

  card.innerHTML = `
  <div class="crypto-card-header">
      <img
        src="${crypto.image}"
        alt="${crypto.name}"
        class="crypto-icon"
      />
      <p>${crypto.name}</p>
      <span>${crypto.symbol.toUpperCase()}</span>
    </div>

    <div class="crypto-card-content">
      <p class="crypto-price">
        ${formatPrice(crypto.current_price)}
      </p>

      <div class="crypto-percentage-stat ${changeClass}">
        <i data-lucide="${changeIcon}"></i>
        <span>${formatPercentage(percentage)}</span>
      </div>
    </div>

    <div class="crypto-card-graph">
      <canvas class="crypto-chart"></canvas>
    </div>
  `;

  return card;
}

/* ========================================== */
/* RENDER CRYPTO CARDS */
/* ========================================== */

function renderCryptoCards() {
  cryptoCardCharts.forEach((chart) => chart.destroy());
  cryptoCardCharts = [];

  cryptoCards.innerHTML = "";

  const featuredCryptos = cryptocurrencies.filter((crypto) => {
    return featuredCryptoIds.includes(crypto.id);
  });

  featuredCryptos.forEach((crypto) => {
    const card = createCryptoCard(crypto);

    cryptoCards.appendChild(card);

    const canvas = card.querySelector(".crypto-chart");

    const chart = renderSparklineChart(
      canvas,
      crypto.sparkline_in_7d?.price,
      crypto.price_change_percentage_24h,
    );

    if (chart) {
      cryptoCardCharts.push(chart);
    }
  });

  lucide.createIcons();
}

/* ========================================== */
/* SELECT CRYPTOCURRENCY */
/* ========================================== */

async function selectCryptocurrency(cryptoId) {
  activeCrypto = cryptoId;

  updateActiveCryptoCard();

  const cryptoDetails = await fetchCryptoDetails(cryptoId);
  const chartData = await fetchCryptoChartData(cryptoId);

  if (activeCrypto !== cryptoId) {
    return;
  }

  if (!cryptoDetails || chartData.length === 0) {
    handleApiError(new Error("Failed to load cryptocurrency details."));
    return;
  }

  renderCryptoDetails(cryptoDetails);
  renderMainPriceChart(chartData);
}

/* ========================================== */
/* UPDATE ACTIVE CRYPTO CARD */
/* ========================================== */

function updateActiveCryptoCard() {
  const cards = cryptoCards.querySelectorAll(".crypto-card");
  const rows = cryptoTableBody.querySelectorAll(".crypto-table-row");

  cards.forEach((card) => {
    card.classList.toggle("active", card.dataset.id === activeCrypto);
  });

  rows.forEach((row) => {
    row.classList.toggle("active", row.dataset.id === activeCrypto);
  });
}

/* ========================================== */
/* RENDER MAIN PRICE CHART */
/* ========================================== */

function renderMainPriceChart(chartData) {
  if (!chartData || chartData.length === 0) {
    return;
  }

  if (currencyChart) {
    currencyChart.destroy();
  }

  const labels = chartData.map((item) => {
    return new Date(item[0]).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  });

  const prices = chartData.map((item) => {
    return item[1];
  });

  const ctx = cryptoMainChart.getContext("2d");

  const gradient = ctx.createLinearGradient(
    0,
    0,
    0,
    cryptoMainChart.clientHeight,
  );

  gradient.addColorStop(0, "rgba(168, 85, 247, 0.30)");
  gradient.addColorStop(1, "rgba(168, 85, 247, 0)");

  currencyChart = new Chart(ctx, {
    type: "line",

    data: {
      labels: labels,

      datasets: [
        {
          label: "Price",
          data: prices,
          borderColor: "#a855f7",
          backgroundColor: gradient,
          borderWidth: 2,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: "#a855f7",
          tension: 0.3,
          fill: true,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      interaction: {
        mode: "index",
        intersect: false,
      },

      plugins: {
        legend: {
          display: false,
        },

        tooltip: {
          backgroundColor: "#13182d",
          titleColor: "#f5f5ff",
          bodyColor: "#f5f5ff",
          borderColor: "#a855f7",
          borderWidth: 1,
          padding: 12,
          displayColors: false,

          callbacks: {
            label: (context) => {
              return formatPrice(context.parsed.y);
            },
          },
        },
      },

      scales: {
        x: {
          grid: {
            display: false,
          },

          ticks: {
            color: "#78829e",
            maxTicksLimit: 8,
            maxRotation: 0,
          },

          border: {
            display: false,
          },
        },

        y: {
          grid: {
            color: "rgba(130, 140, 190, 0.10)",
          },

          ticks: {
            color: "#78829e",
            maxTicksLimit: 5,

            callback: (value) => {
              return formatPrice(value);
            },
          },

          border: {
            display: false,
          },
        },
      },
    },
  });
}

/* ========================================== */
/* RENDER CRYPTO DETAILS */
/* ========================================== */

function renderCryptoDetails(crypto) {
  const marketData = crypto.market_data;
  const symbol = crypto.symbol.toUpperCase();
  const percentage = marketData.price_change_percentage_24h;

  cryptoMainLogo.src = crypto.image.large;
  cryptoMainLogo.alt = crypto.name;

  cryptoMainName.textContent = crypto.name;
  cryptoMainSymbol.textContent = `(${symbol})`;

  cryptoMainDescription.textContent =
    crypto.description?.en?.split(". ")[0] || "No description available.";

  cryptoMainPriceValue.textContent = formatPrice(marketData.current_price.usd);

  cryptoMainPercentage.textContent = `${formatPercentage(percentage)} (24h)`;

  cryptoMainPercentageBox.classList.toggle("positive", percentage >= 0);

  cryptoMainPercentageBox.classList.toggle("negative", percentage < 0);

  const changeIcon = percentage >= 0 ? "arrow-up" : "arrow-down";

  cryptoMainPercentageBox.innerHTML = `
    <i data-lucide="${changeIcon}"></i>
  `;

  cryptoMainPercentageBox.appendChild(cryptoMainPercentage);

  cryptoMarketCapValue.textContent = `$${formatLargeNumber(marketData.market_cap.usd)}`;

  const marketCapChange = marketData.market_cap_change_percentage_24h;

  cryptoMarketCapPercentage.textContent = formatPercentage(marketCapChange);

  cryptoMarketCapPercentage.classList.toggle("positive", marketCapChange >= 0);

  cryptoMarketCapPercentage.classList.toggle("negative", marketCapChange < 0);

  cryptoVolumeValue.textContent = `$${formatLargeNumber(marketData.total_volume.usd)}`;

  cryptoVolumePercentage.textContent = "N/A";

  cryptoCirculatingSupplyValue.textContent = `${formatLargeNumber(marketData.circulating_supply)} ${symbol}`;

  cryptoMaxSupplyValue.textContent =
    marketData.max_supply !== null && marketData.max_supply !== undefined
      ? `${formatLargeNumber(marketData.max_supply)} ${symbol}`
      : "Unlimited / N/A";

  lucide.createIcons();
}

/* ========================================== */
/* RENDER SPARKLINE CHART */
/* ========================================== */

function renderSparklineChart(canvas, prices, percentage) {
  if (!prices || prices.length === 0) {
    return null;
  }

  const isPositive = percentage >= 0;
  const chartColor = isPositive ? "#22c55e" : "#ef4444";
  const backgroundColor = isPositive
    ? "rgba(34, 197, 94, 0.08)"
    : "rgba(239, 68, 68, 0.08)";

  return new Chart(canvas, {
    type: "line",

    data: {
      labels: prices.map((_, index) => index),

      datasets: [
        {
          data: prices,
          borderColor: chartColor,
          backgroundColor: backgroundColor,
          borderWidth: 2,
          pointRadius: 0,
          tension: 0.3,
          fill: true,
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      plugins: {
        legend: {
          display: false,
        },
        tooltip: {
          enabled: false,
        },
      },

      scales: {
        x: {
          display: false,
        },
        y: {
          display: false,
        },
      },
    },
  });
}

/* ========================================== */
/* FILTER CRYPTOCURRENCIES */
/* ========================================== */

function filterCryptocurrencies() {
  const filteredCrypto = cryptocurrencies.filter((crypto) => {
    return (
      crypto.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      crypto.symbol.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  return filteredCrypto;
}

/* ========================================== */
/* SORT CRYPTOCURRENCIES */
/* ========================================== */

function sortCryptocurrencies(cryptos) {
  const sortedCrypto = [...cryptos];

  switch (activeSort) {
    case "market-cap":
      sortedCrypto.sort((a, b) => b.market_cap - a.market_cap);
      break;

    case "price-high":
      sortedCrypto.sort((a, b) => b.current_price - a.current_price);
      break;

    case "price-low":
      sortedCrypto.sort((a, b) => a.current_price - b.current_price);
      break;

    case "change-high":
      sortedCrypto.sort(
        (a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h,
      );
      break;

    case "change-low":
      sortedCrypto.sort(
        (a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h,
      );
      break;

    case "volume":
      sortedCrypto.sort((a, b) => b.total_volume - a.total_volume);
      break;

    case "name-az":
      sortedCrypto.sort((a, b) => a.name.localeCompare(b.name));
      break;
  }

  return sortedCrypto;
}

/* ========================================== */
/* CREATE CRYPTO TABLE ROW */
/* ========================================== */

function createCryptoTableRow(crypto) {
  const row = document.createElement("tr");

  row.classList.add("crypto-table-row");
  row.dataset.id = crypto.id;

  const percentage = crypto.price_change_percentage_24h;
  const changeClass = percentage >= 0 ? "positive" : "negative";

  if (crypto.id === activeCrypto) {
    row.classList.add("active");
  }

  row.innerHTML = `
    <td class="crypto-rank">
      ${crypto.market_cap_rank}
    </td>

    <td>
      <div class="crypto-table-name">
        <img
          src="${crypto.image}"
          alt="${crypto.name}"
          class="crypto-icon"
        />
        <p>${crypto.name}</p>
        <span>${crypto.symbol.toUpperCase()}</span>
      </div>
    </td>

    <td class="crypto-table-price">
      ${formatPrice(crypto.current_price)}
    </td>

    <td class="crypto-table-change ${changeClass}">
      ${formatPercentage(percentage)}
    </td>

    <td class="crypto-table-market-cap">
      $${formatLargeNumber(crypto.market_cap)}
    </td>

    <td class="crypto-table-volume">
      $${formatLargeNumber(crypto.total_volume)}
    </td>

    <td>
      <div class="crypto-table-graph">
        <canvas class="crypto-table-chart"></canvas>
      </div>
    </td>
  `;

  return row;
}

/* ========================================== */
/* RENDER CRYPTO TABLE */
/* ========================================== */

function renderCryptoTable(cryptos) {
  cryptoMarketCharts.forEach((chart) => chart.destroy());
  cryptoMarketCharts = [];

  cryptoTableBody.innerHTML = "";

  cryptos.forEach((crypto) => {
    const row = createCryptoTableRow(crypto);

    cryptoTableBody.appendChild(row);

    const canvas = row.querySelector(".crypto-table-chart");

    const chart = renderSparklineChart(
      canvas,
      crypto.sparkline_in_7d?.price,
      crypto.price_change_percentage_24h,
    );

    if (chart) {
      cryptoMarketCharts.push(chart);
    }
  });
}

/* ========================================== */
/* UPDATE CRYPTO MARKET */
/* ========================================== */

function updateCryptoMarket() {
  const filteredCrypto = filterCryptocurrencies();
  const sortedCrypto = sortCryptocurrencies(filteredCrypto);

  renderCryptoTable(sortedCrypto);
}

/* ========================================== */
/* SET LOADING STATE */
/* ========================================== */

function setLoadingState(loading) {
  isLoading = loading;

  refreshBtn.disabled = loading;

  refreshBtn.classList.toggle("loading", loading);

  refreshBtn.querySelector("span").textContent = loading
    ? "Loading..."
    : "Refresh";
}

/* ========================================== */
/* HANDLE API ERROR */
/* ========================================== */

function handleApiError(error) {
  console.error("API Error:", error);

  apiErrorMessage.textContent =
    "Unable to update cryptocurrency data. Please try again later.";

  apiErrorMessage.hidden = false;
}

/* ========================================== */
/* REFRESH DATA */
/* ========================================== */

async function refreshData() {
  if (isLoading) {
    return;
  }

  setLoadingState(true);

  try {
    apiErrorMessage.hidden = true;

    await fetchCryptocurrencies();

    renderCryptoCards();

    updateCryptoMarket();

    updateLastRefreshDate();

    await selectCryptocurrency(activeCrypto);
  } catch (error) {
    handleApiError(error);
  } finally {
    setLoadingState(false);
  }
}

/* ========================================== */
/* EVENT LISTENERS */
/* ========================================== */

cryptoCards.addEventListener("click", (event) => {
  const card = event.target.closest(".crypto-card");

  if (!card) return;

  selectCryptocurrency(card.dataset.id);
});

searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;

  updateCryptoMarket();
});

sortSelect.addEventListener("change", (event) => {
  activeSort = event.target.value;

  updateCryptoMarket();
});

cryptoTableBody.addEventListener("click", (event) => {
  const row = event.target.closest(".crypto-table-row");

  if (!row) return;

  selectCryptocurrency(row.dataset.id);
});

refreshBtn.addEventListener("click", refreshData);

/* ========================================== */
/* INITIALIZE APP */
/* ========================================== */

async function initApp() {
  await refreshData();
}

initApp();
