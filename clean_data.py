import pandas as pd
import numpy as np
import boto3
import os
import hashlib
import requests
import time
import pycountry
from io import StringIO
from dotenv import load_dotenv

# -----------------------------
# LOAD ENV
# -----------------------------
load_dotenv()

AWS_ACCESS_KEY = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
BUCKET_NAME = os.getenv("AWS_BUCKET_NAME")
INPUT_FILE_KEY = os.getenv("AWS_FILE_KEY")

SUPABASE_URL = os.getenv("VITE_SUPABASE_URL")
SUPABASE_KEY = os.getenv("VITE_SUPABASE_ANON_KEY")

TABLE_NAME = "weekly_wildfire_data"

# -----------------------------
# S3 CLIENT
# -----------------------------
s3 = boto3.client(
    "s3",
    aws_access_key_id=AWS_ACCESS_KEY,
    aws_secret_access_key=AWS_SECRET_KEY
)

# -----------------------------
# EXTRACT
# -----------------------------
print("\n--- ETL START ---")

response = s3.get_object(Bucket=BUCKET_NAME, Key=INPUT_FILE_KEY)
csv_data = response["Body"].read().decode("utf-8")

df = pd.read_csv(StringIO(csv_data))
print("Original Data Shape:", df.shape)

# -----------------------------
# LOAD GEO REFERENCE
# -----------------------------
geo_ref = pd.read_csv("geo_reference.csv")
geo_map = dict(zip(geo_ref["Entity"], geo_ref["Geo_Type"]))

# -----------------------------
# COUNTRY DETECTION
# -----------------------------
def is_country(name, code):
    if pd.notna(code) and len(str(code)) == 3:
        if pycountry.countries.get(alpha_3=str(code)):
            return True

    try:
        pycountry.countries.lookup(str(name))
        return True
    except:
        return False

def classify_geo(row):
    if is_country(row["Entity"], row["Code"]):
        return "country"
    return geo_map.get(row["Entity"], "other")

df["Geo_Type"] = df.apply(classify_geo, axis=1)

# -----------------------------
# TRANSFORM (UNPIVOT)
# -----------------------------
df = df.rename(columns={"Year": "Week"})
year_columns = [str(y) for y in range(2012, 2027)]

df_long = df.melt(
    id_vars=["Entity", "Code", "Week", "Geo_Type"],
    value_vars=year_columns,
    var_name="Year",
    value_name="Cumulative Area"
)

df_long["Year"] = pd.to_numeric(df_long["Year"], errors="coerce")
df_long["Week"] = pd.to_numeric(df_long["Week"], errors="coerce")
df_long["Cumulative Area"] = pd.to_numeric(df_long["Cumulative Area"], errors="coerce")

df_long = df_long.sort_values(["Entity", "Year", "Week"])

# -----------------------------
# CUMULATIVE → WEEKLY
# -----------------------------
df_long["Area (ha)"] = df_long.groupby(
    ["Entity", "Year"]
)["Cumulative Area"].diff()

df_long["Area (ha)"] = df_long["Area (ha)"].fillna(df_long["Cumulative Area"])
df_long = df_long[df_long["Area (ha)"].notna()]
df_long = df_long[df_long["Area (ha)"] >= 0]

# -----------------------------
# KEEP RAW DATA (NO CLIPPING)
# -----------------------------
df_clean = df_long.copy()

df_clean["Area (ha)"] = df_clean["Area (ha)"].astype(float)

# -----------------------------
# FEATURE ENGINEERING (NO DISTORTION)
# -----------------------------

# Log transform (handles skew naturally)
df_clean["Area Log"] = np.log1p(df_clean["Area (ha)"])

# Z-score (standardization)
df_clean["Area Zscore"] = (
    (df_clean["Area (ha)"] - df_clean["Area (ha)"].mean()) /
    df_clean["Area (ha)"].std()
)

# Outlier flag (statistical detection, not removal)
df_clean["Is Outlier"] = df_clean["Area Zscore"].abs() > 3

# Rank-based normalization (safe, no max collapse)
df_clean["Area Normalized"] = df_clean["Area (ha)"].rank(pct=True)

# -----------------------------
# UNIQUE ID (VECTORIZED)
# -----------------------------
id_series = (
    df_clean["Entity"].astype(str) + "-" +
    df_clean["Code"].astype(str) + "-" +
    df_clean["Year"].astype(int).astype(str) + "-" +
    df_clean["Week"].astype(int).astype(str)
)

df_clean["id"] = id_series.map(lambda x: hashlib.sha256(x.encode()).hexdigest())

# -----------------------------
# FINAL DATASET
# -----------------------------
df_final = df_clean[
    [
        "id",
        "Entity",
        "Code",
        "Geo_Type",
        "Year",
        "Week",
        "Area (ha)",
        "Area Log",
        "Area Zscore",
        "Area Normalized",
        "Is Outlier"
    ]
]

print("\n--- TRANSFORMATION COMPLETE ---")
print(df_final.head())

print("\nRows per year BEFORE upload:")
print(df_final.groupby("Year").size())

# -----------------------------
# UPLOAD TO SUPABASE
# -----------------------------
print("\n--- ROBUST UPSERT TO SUPABASE ---")

url = f"{SUPABASE_URL}/rest/v1/{TABLE_NAME}"

headers = {
    "apikey": SUPABASE_KEY,
    "Authorization": f"Bearer {SUPABASE_KEY}",
    "Content-Type": "application/json",
    "Prefer": "resolution=merge-duplicates,return=minimal"
}

session = requests.Session()

records = df_final.to_dict(orient="records")

BATCH_SIZE = 500
MAX_RETRIES = 3

total = len(records)
success_count = 0

print(f"Total records: {total}")
print(f"Batch size: {BATCH_SIZE}")

start_time = time.time()

for i in range(0, total, BATCH_SIZE):
    batch = records[i:i + BATCH_SIZE]

    for attempt in range(MAX_RETRIES):
        try:
            res = session.post(url, headers=headers, json=batch, timeout=120)

            if res.status_code in [200, 201]:
                success_count += len(batch)
                elapsed = time.time() - start_time
                print(f"Batch {i} → {i + len(batch)} inserted | total: {success_count} | time: {elapsed:.2f}s")
                break
            else:
                print(f"ERROR {res.status_code} batch {i}")
                print(res.text[:1000])
                time.sleep(2)

        except Exception as e:
            print(f"Exception retry {attempt + 1} batch {i}: {str(e)}")
            time.sleep(2)

    else:
        print(f"FAILED batch {i} skipped")

print("\nUPLOAD COMPLETE")
print("Total sent:", success_count)
print("Total time:", round(time.time() - start_time, 2), "seconds")