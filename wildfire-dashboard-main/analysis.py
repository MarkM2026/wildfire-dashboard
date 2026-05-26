import os
import requests
import pandas as pd
import time
import numpy as np
from tabulate import tabulate
from dotenv import load_dotenv

# -----------------------------
# LOAD ENV VARIABLES
# -----------------------------
load_dotenv()

SUPABASE_URL = os.getenv("VITE_SUPABASE_URL")
SUPABASE_KEY = os.getenv("VITE_SUPABASE_SERVICE_KEY")

TABLE_NAME = "weekly_wildfire_data"

HEADERS = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}"
}

# -----------------------------
# FETCH DATA (PAGINATED)
# -----------------------------
def fetch_data(columns='Entity,Geo_Type,Year,Week,"Area (ha)",Is Outlier'):
    all_data = []
    limit = 1000
    offset = 0

    print("\nFetching data...")

    start = time.time()

    while True:
        url = (
            f"{SUPABASE_URL}/rest/v1/{TABLE_NAME}"
            f"?select={columns}&limit={limit}&offset={offset}"
        )

        res = requests.get(url, headers=HEADERS)

        if res.status_code != 200:
            raise Exception(res.text)

        batch = res.json()

        if not batch:
            break

        all_data.extend(batch)
        offset += limit

    df = pd.DataFrame(all_data)

    df["Year"] = pd.to_numeric(df["Year"], errors="coerce")
    df["Week"] = pd.to_numeric(df["Week"], errors="coerce")
    df["Area (ha)"] = pd.to_numeric(df["Area (ha)"], errors="coerce")

    print(f"Total rows fetched: {len(df)}")
    print(f"Fetch time: {time.time() - start:.2f}s")

    return df


# -----------------------------
# OPTIONAL FILTERING
# -----------------------------
def apply_filters(df, use_outliers=True):
    if not use_outliers and "Is Outlier" in df.columns:
        df = df[df["Is Outlier"] == False]
    return df


# -----------------------------
# FORMAT HELPERS
# -----------------------------
def format_df(df):
    def smart_format(x):
        if x is None:
            return ""

        try:
            if float(x).is_integer():
                return str(int(x))
            return f"{float(x):.2f}".rstrip("0").rstrip(".")
        except:
            return str(x)

    # apply column-wise instead of applymap (safe for new pandas)
    return df.apply(lambda col: col.map(smart_format) if col.dtype != "object" else col)


def print_table(title, df, elapsed):
    print(f"\n=== {title} | Time: {elapsed:.2f} sec ===")
    print(tabulate(df, headers="keys", tablefmt="grid", showindex=False))


# -----------------------------
# QUERY 1 - TOP COUNTRIES
# -----------------------------
def query1(df):
    start = time.time()

    result = (
        df[df["Geo_Type"] == "country"]
        .groupby("Entity")["Area (ha)"]
        .sum()
        .reset_index()
        .rename(columns={
            "Entity": "Country",
            "Area (ha)": "Total_Area_Burned"
        })
        .sort_values("Total_Area_Burned", ascending=False)
        .head(10)
        .pipe(format_df)
    )

    return result, time.time() - start


# -----------------------------
# QUERY 2 - YEARLY AVERAGE
# -----------------------------
def query2(df):
    start = time.time()

    result = (
        df.groupby("Year")["Area (ha)"]
        .mean()
        .reset_index()
        .rename(columns={
            "Area (ha)": "Avg_Area_Burned_per_Week"
        })
        .sort_values("Year")
        .pipe(format_df)
    )

    return result, time.time() - start


# -----------------------------
# QUERY 3 - PHILIPPINES
# -----------------------------
def query3(df):
    start = time.time()

    ph = df[
        (df["Entity"] == "Philippines") &
        (df["Geo_Type"] == "country")
    ]

    result = (
        ph.groupby("Week")["Area (ha)"]
        .mean()
        .reset_index()
        .rename(columns={
            "Area (ha)": "Average_Area_Burned_per_Year"
        })
        .sort_values("Average_Area_Burned_per_Year", ascending=False)
        .head(5)
        .pipe(format_df)
    )

    return result, time.time() - start


# -----------------------------
# QUERY 4 - YEAR RANKING
# -----------------------------
def query4(df):
    start = time.time()

    result = (
        df.groupby("Year")["Area (ha)"]
        .sum()
        .reset_index()
        .rename(columns={
            "Area (ha)": "Total_Area_Burned"
        })
        .sort_values("Total_Area_Burned", ascending=False)
        .pipe(format_df)
    )

    return result, time.time() - start


# -----------------------------
# QUERY 5 - TOP RECORDS
# -----------------------------
def query5(df):
    start = time.time()

    result = (
        df[df["Geo_Type"] == "country"]
        .sort_values("Area (ha)", ascending=False)
        .head(5)
        .rename(columns={
            "Entity": "Country",
            "Area (ha)": "Area_Burned"
        })[["Country", "Year", "Week", "Area_Burned"]]
        .pipe(format_df)
    )

    return result, time.time() - start


# -----------------------------
# MAIN
# -----------------------------
def main():
    df = fetch_data()

    # Toggle: keep or remove outliers
    USE_OUTLIERS = True
    df = apply_filters(df, USE_OUTLIERS)

    q1, t1 = query1(df)
    q2, t2 = query2(df)
    q3, t3 = query3(df)
    q4, t4 = query4(df)
    q5, t5 = query5(df)

    print_table("Top 10 Countries by Burned Area", q1, t1)
    print_table("Average Weekly Burned Area per Year", q2, t2)
    print_table("Top 5 Weeks in Philippines", q3, t3)
    print_table("Year Ranking by Total Burned Area", q4, t4)
    print_table("Top 5 Weekly Burn Records", q5, t5)


if __name__ == "__main__":
    main()