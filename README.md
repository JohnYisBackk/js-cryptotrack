# 🪙 CryptoTrack — Cryptocurrency Dashboard

A modern and fully responsive cryptocurrency dashboard built with Vanilla JavaScript, featuring cryptocurrency market data, interactive charts, market statistics, advanced filtering and a serverless API proxy powered by Cloudflare Workers.

## 🌐 Live Demo

**[🚀 Launch CryptoTrack](https://johnyisbackk.github.io/js-cryptotrack/)**

## 📸 Preview

![CryptoTrack Dashboard Preview](./assets/preview.png)

---

## ✨ Features

### 📊 Cryptocurrency Dashboard

- Cryptocurrency market data powered by CoinGecko API
- Featured cryptocurrency cards
- Dynamic cryptocurrency logos and prices
- Interactive cryptocurrency selection
- 24-hour price changes
- Market capitalization and trading volume
- Circulating and maximum supply statistics
- Dynamic positive and negative indicators

### 📈 Interactive Charts

- Main 24-hour cryptocurrency price chart
- Seven-day sparkline charts
- Dynamic chart updates
- Interactive price tooltips
- Gradient chart visualization
- Responsive charts powered by Chart.js

### 🔍 Crypto Market

- Top 50 cryptocurrencies by market capitalization
- Search by cryptocurrency name or symbol
- Multiple sorting options
- Dynamic market table
- Interactive cryptocurrency selection
- Automatic chart rendering

### 🔄 Data Management

- Asynchronous API requests
- Dynamic data rendering
- Manual data refresh
- Last update timestamp
- Loading indicators
- API error handling
- Centralized application state

### 🎨 User Interface

- Modern dark dashboard
- Glassmorphism navigation
- Purple gradient accents
- Ambient background effects
- Smooth hover effects and transitions
- Fully responsive layout
- Desktop, tablet and mobile support

---

## 🛡️ Serverless Backend & API Security

CryptoTrack uses a dedicated serverless backend built with Cloudflare Workers to communicate with the CoinGecko API.

Instead of exposing the API key directly in the frontend, all API requests are routed through a deployed serverless proxy.

### Backend Features

- Secure API key storage using Cloudflare Secrets
- Serverless API proxy
- HTTPS communication
- API endpoint validation
- Five-minute response caching
- Rate limiting of approximately 30 requests per minute per IP address
- CORS configuration
- HTTP error handling
- Backend deployment using Wrangler CLI

### Application Architecture

```text
CryptoTrack Frontend
        │
        ▼
Cloudflare Worker
        │
        ├── Rate Limiting
        ├── Response Cache
        ├── Endpoint Validation
        └── Private API Key
        │
        ▼
CoinGecko API
```

The API key is stored exclusively on the backend and is not included in the public frontend source code.

Caching reduces unnecessary external API requests, while rate limiting provides basic protection against excessive traffic.

### API Endpoints

| Endpoint                   | Description                       |
| -------------------------- | --------------------------------- |
| `/coins/markets`           | Cryptocurrency market data        |
| `/coins/{id}`              | Individual cryptocurrency details |
| `/coins/{id}/market_chart` | Historical cryptocurrency prices  |

---

## 🛠️ Technologies Used

### Frontend

- HTML5
- CSS3
- Vanilla JavaScript (ES6+)
- Fetch API
- Async/Await
- Chart.js
- Lucide Icons
- Google Fonts — Inter

### Backend

- Cloudflare Workers
- Cloudflare Secrets
- Cloudflare Cache API
- Cloudflare Rate Limiting
- Wrangler CLI
- CoinGecko REST API

### Development & Deployment

- Visual Studio Code
- Git
- GitHub
- GitHub Pages
- Chrome DevTools

---

## 🧠 JavaScript Concepts

This project explores various JavaScript and web development concepts:

- DOM manipulation
- Dynamic HTML rendering
- Event handling
- Event delegation
- Application state management
- Array methods
- Filtering and sorting
- Asynchronous programming
- REST API integration
- Data formatting
- Chart instance management
- Error handling
- Loading state management
- Serverless architecture
- API security fundamentals

---

## 🚀 Getting Started

Clone the repository:

```bash
git clone https://github.com/JohnyIsBackk/js-cryptotrack.git
```

Navigate to the project directory:

```bash
cd js-cryptotrack
```

Open the project in Visual Studio Code and launch `index.html` using the Live Server extension.

No frontend API key is required. The application communicates with the deployed Cloudflare Worker.

---

## 📚 Learning Objectives

CryptoTrack was developed as a personal learning project focused on improving JavaScript skills, working with external APIs, rendering dynamic market data and building responsive user interfaces.

The project also represents an introduction to backend development through serverless architecture, API proxying, secure credential storage, caching and rate limiting.

---

## ⚠️ Disclaimer

CryptoTrack is an educational and portfolio project. Cryptocurrency market data may be delayed due to API limitations and caching.

The application is intended for informational purposes only and does not provide financial advice.

Cryptocurrency data provided by [CoinGecko](https://www.coingecko.com/en/api).

---

## 👨‍💻 Author

**Samuel Jahn — Frontend Developer**

- 🌐 Portfolio: [samueljahn.sk](https://samueljahn.sk)
- 💻 GitHub: [JohnyIsBackk](https://github.com/JohnyIsBackk)
- 📄 [My Online CV](https://johnyisbackk.github.io/frontend-developer-cv/)

---

## 📄 License

This project is licensed under the MIT License.

See the [LICENSE](./LICENSE) file for more information.

---

⭐ If you like this project, feel free to give it a star!

**Built with passion for frontend development and continuous learning.**
