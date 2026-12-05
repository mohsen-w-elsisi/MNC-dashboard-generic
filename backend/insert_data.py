import sqlite3
import pandas as pd
import numpy as np
from pathlib import Path
from database import create_tables

csv_path = Path(__file__).parent / "dataset.csv"
df = pd.read_csv(csv_path, skiprows=1)

sales_data = df[['productA', 'productB', 'productC', 'country', 'year']]
market_share_data = df[['ourCompany', 'competitor1', 'competitor2', 'other', 'country', 'year']]
share_value_data = df[['high', 'low', 'open', 'close', 'month', 'year']]

share_value_data = [tuple(x) for x in share_value_data.to_numpy()]
for i in range(len(share_value_data)):
    if int(share_value_data[i][4][-2:]) < 10:
       share_value_data[i] = (share_value_data[i][2], share_value_data[i][3], share_value_data[i][0], share_value_data[i][1], int(share_value_data[i][4][-1]), share_value_data[i][5])
    else:
        share_value_data[i] = (share_value_data[i][2], share_value_data[i][3], share_value_data[i][0], share_value_data[i][1], int(share_value_data[i][4][-2:]), share_value_data[i][5])

sales_data = [tuple(x) for x in sales_data.to_numpy()]
market_share_data = [tuple(x) for x in market_share_data.to_numpy()]
strategic_objectives_data = [
    ("sharePrice", 120.0, 155.0, 185.0, 220.0, 237.33),
    ("globalMarketShare", 24.0, 29.5, 34.5, 37.5, 29.71),
    ("revenue", 1200000000.0, 1250000000.0, 1270000000.0, 1300000000.0, 1261440123.0),
]

db_path = DB_PATH = Path(__file__).parent / "visualization_database.db"
create_tables()
with sqlite3.connect(db_path) as connection:
    cursor = connection.cursor()
    
    cursor.executemany("""
        INSERT OR REPLACE INTO sales (productA, productB, productC, country, year)
        VALUES (?, ?, ?, ?, ?);
    """, sales_data)

    cursor.executemany("""
        INSERT OR REPLACE INTO marketShare (ourCompany, competitor1, competitor2, others, country, year)
        VALUES (?, ?, ?, ?, ?, ?);
    """, market_share_data)

    cursor.executemany("""
        INSERT OR REPLACE INTO shareValue (open, close, high, low, month, year)
        VALUES (?, ?, ?, ?, ?, ?);
    """, share_value_data)

    cursor.executemany("""
        INSERT OR REPLACE INTO StrategicObjectives (objective, bad, satisfactory, excellent, goal, current)
        VALUES (?, ?, ?, ?, ?, ?);
    """, strategic_objectives_data)

