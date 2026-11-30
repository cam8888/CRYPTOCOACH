<p align="center">
  <img src="mobile/assets/images/fox.png" alt="CryptoCoach fox mascot" width="120" />
</p>

<h1 align="center">CryptoCoach</h1>

<p align="center">
  <b>Learn crypto without risking a cent.</b><br/>
  A mobile app to practise trading with $10,000 of virtual money at real market prices,<br/>
  with a coach that explains every trade and Duolingo-style lessons.
</p>

<p align="center">
  React Native · Expo · TypeScript · Supabase (PostgreSQL) · Google Gemini · CoinGecko API
</p>

<p align="center">
  <img src="store/screenshots/1-trader.png" alt="Trading screen" width="260" />
  <img src="store/screenshots/2-apprendre.png" alt="Learning screen with the fox's games" width="260" />
  <img src="store/screenshots/3-finances.png" alt="Finances screen" width="260" />
</p>

---

## Why this app

Most beginners lose money on crypto because they learn with real money: they buy on hype (FOMO), sell in a panic, and never understand why they won or lost.

CryptoCoach lets them make those mistakes for free. Every trade uses virtual money at the real market price, and the app explains what just happened and which habit to build.

## Features

| | |
|---|---|
| **Trading simulator** | $10,000 virtual cash, live prices for Bitcoin, Ethereum and Solana, buy and sell, average buy price, gains and losses in real time |
| **Price charts** | Price history over several periods, drawn by hand in SVG |
| **Rule-based coach** | After each trade, a tip picked from the trade itself: buying too much at once (→ DCA), averaging down, panic selling, taking profits |
| **AI coach** | A chat powered by Google Gemini that explains concepts in plain French and never gives investment advice |
| **Academy** | Short lessons grouped in units, quizzes and end-of-unit exams, XP and a daily streak |
| **Mini-games** | Quick games to revise the vocabulary |
| **Accounts** | Sign in with Apple or Google; portfolio and progress saved online and found again on any phone |
| **Legal & privacy** | Legal notice, terms, privacy policy (GDPR) and in-app account deletion |

## Architecture

```mermaid
flowchart LR
    App["📱 Mobile app<br/>React Native + Expo"]
    Auth["Supabase Auth<br/>Apple · Google"]
    DB[("PostgreSQL<br/>Supabase")]
    Fn["Edge Function<br/>coach"]
    Gemini["Google Gemini"]
    CG["CoinGecko API"]

    App -- "sign in" --> Auth
    App -- "SQL functions<br/>(buy, sell, progress)" --> DB
    App -- "live prices & history" --> CG
    App -- "chat" --> Fn
    Fn -- "API key stays on the server" --> Gemini
```

**Design choices**

- **Security in the database, not in the app.** Row Level Security policies mean each user can only read and write their own rows, even if someone tampers with the app.
- **One trade = one transaction.** Buying or selling updates the cash, the holdings and the history in a single SQL function: either everything is saved, or nothing is.
- **No secret inside the app.** The Gemini API key lives in a Supabase Edge Function; the app only holds the public (publishable) key.
- **Keep-alive job.** A GitHub Actions workflow pings the free Supabase project every 3 days so it never goes to sleep.

## Data model

| Table | Content |
|---|---|
| `users` | Email, name, virtual cash, rewards earned in lessons |
| `holdings` | Crypto owned, one row per (user, coin) |
| `transactions` | Every buy and sell: date, coin, quantity, price, total |
| `lesson_progress` | Completed lessons, score and XP |

SQL used: primary and foreign keys, `CHECK` constraints, upserts (`ON CONFLICT … DO UPDATE`), aggregates, transactions, Row Level Security and `SECURITY DEFINER` functions. See [`supabase/migrations`](supabase/migrations).

## Project history

| Version | What changed |
|---|---|
| **V0** | A one-file Streamlit demo: random chart, buy only, nothing saved |
| **V1 — web prototype** | Python + Streamlit: real CoinGecko prices, Google sign-in, Supabase database, buy and sell, gains and losses, coach tips, history, Academy ([`streamlit-v1/`](streamlit-v1)) |
| **V2 — mobile app** | Rebuilt as a real phone app in React Native, because a portfolio is something you check every day on your phone ([`mobile/`](mobile)) |

## Repository structure

```
mobile/          React Native app (Expo Router: one file in src/app = one screen)
  src/app/       Screens: home, trade, coach, learn, coin details, account, legal
  src/lib/       Portfolio logic, coach rules, CoinGecko and Supabase clients
  src/data/      Lessons, games and legal texts, kept apart from the code
supabase/        SQL migrations and the AI coach Edge Function
streamlit-v1/    First version of the app, in Python
.github/         Supabase keep-alive workflow
```

## Run it locally

**Mobile app** (needs Node.js and the Expo Go app on your phone)

```bash
cd mobile
npm install
npx expo start
```

Then scan the QR code with your phone. Create `mobile/.env.local` with `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY` first.

**Streamlit V1**

```bash
cd streamlit-v1
pip install -r requirements.txt
streamlit run app.py
```

It needs Google sign-in and database credentials in `streamlit-v1/.streamlit/secrets.toml` (not in the repository).

## How I built it

I designed the product (concept, the move to mobile, the Duolingo × Revolut style, tone and language), set up the whole environment (Git, Google Cloud, Supabase, Expo), designed the database and wrote the core logic of V1 in Python and SQL. I tested every version on my phone and made every commit.

I used an AI assistant (Claude) as a pair programmer for explanations, debugging and much of the mobile code, based on my design and feature decisions.

## Disclaimer

CryptoCoach is an educational tool. All money in the app is virtual: no real crypto is bought or sold. Nothing in the app is investment advice. [Privacy policy](PRIVACY.md).

---

<p align="center">Made by Camélia El Rhabi · Rouen, France</p>
