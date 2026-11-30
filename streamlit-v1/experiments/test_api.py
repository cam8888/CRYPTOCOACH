import requests
import pandas as pd
url = "https://api.coingecko.com/api/v3/coins/bitcoin/market_chart?vs_currency=usd&days=7"
reponse = requests.get(url)
donnees = reponse.json()
df = pd.DataFrame(donnees["prices"], columns=["date", "prix"])
df["date"] = pd.to_datetime(df["date"], unit="ms")

print(df.head())
