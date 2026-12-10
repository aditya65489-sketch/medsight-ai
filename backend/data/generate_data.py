import os
import random
from datetime import datetime, timedelta
import numpy as np
import pandas as pd

random.seed(42)
np.random.seed(42)

FIRST_NAMES_MALE = [
    "Aditya", "Amit", "Rahul", "Rohan", "Vikram", "Suresh", "Rajesh",
    "Ankit", "Deepak", "Manish", "Prashant", "Sumit", "Shubham", "Karan"
]
FIRST_NAMES_FEMALE = [
    "Priya", "Ananya", "Neha", "Pooja", "Sneha", "Kavita", "Ritu",
    "Sunita", "Meera", "Divya", "Shreya", "Nisha", "Aarti", "Swati"
]
LAST_NAMES = [
    "Kumar", "Sharma", "Sinha", "Thakur", "Tiwari", "Verma", "Das",
    "Mishra", "Gupta", "Singh", "Patel", "Choudhary", "Yadav", "Jha"
]

DISTRICTS = [
    "Patna", "Begusarai", "Bhojpur", "Saran", "Muzaffarpur",
    "Darbhanga", "Bhopal", "Indore"
]

DEPARTMENTS = ["Orthopedic", "Gynecology", "Emergency", "Neurology", "General", "Cardiology"]
DEPT_WEIGHTS = [0.22, 0.18, 0.16, 0.15, 0.15, 0.14]

DISEASES = ["Hypertension", "Typhoid", "Fracture", "Diabetes", "Heart Disease", "Migraine", "Asthma"]
DISEASE_WEIGHTS = [0.20, 0.17, 0.15, 0.14, 0.13, 0.11, 0.10]

DEPT_BASE_COST = {
    "Orthopedic": 85000,
    "Cardiology": 92000,
    "Neurology": 88000,
    "Emergency": 78000,
    "Gynecology": 72000,
    "General": 48000,
}

DISEASE_MULTIPLIER = {
    "Heart Disease": 1.35,
    "Fracture": 1.20,
    "Hypertension": 1.05,
    "Diabetes": 1.00,
    "Asthma": 0.92,
    "Migraine": 0.85,
    "Typhoid": 0.80,
}


def generate_dataset(num_rows: int = 1000, output_path: str = "data/hospital_data.csv"):
    rows = []
    start_date = datetime(2025, 1, 1)

    for i in range(1, num_rows + 1):
        gender = random.choices(["Female", "Male"], weights=[0.511, 0.489])[0]
        first_name = random.choice(FIRST_NAMES_FEMALE if gender == "Female" else FIRST_NAMES_MALE)
        last_name = random.choice(LAST_NAMES)
        patient_name = f"{first_name} {last_name}"

        age_bucket = random.choices(["0-20", "21-40", "41-60", "60+"], weights=[0.26, 0.175, 0.29, 0.275])[0]
        if age_bucket == "0-20":
            age = random.randint(1, 20)
        elif age_bucket == "21-40":
            age = random.randint(21, 40)
        elif age_bucket == "41-60":
            age = random.randint(41, 60)
        else:
            age = random.randint(61, 88)

        department = random.choices(DEPARTMENTS, weights=DEPT_WEIGHTS)[0]
        disease = random.choices(DISEASES, weights=DISEASE_WEIGHTS)[0]
        district = random.choice(DISTRICTS)

        admission_date = (start_date + timedelta(days=random.randint(0, 680))).strftime("%Y-%m-%d")

        base = DEPT_BASE_COST[department] * DISEASE_MULTIPLIER[disease]
        age_factor = 1.0 + (age / 250.0)
        noise = np.random.normal(1.0, 0.12)
        billing_amount = round(max(12000, base * age_factor * noise), 2)

        rows.append({
            "Patient ID": f"P{i:04d}",
            "Patient Name": patient_name,
            "Gender": gender,
            "Age": age,
            "Disease Name": disease,
            "Department": department,
            "Admission Date": admission_date,
            "Billing Amount": billing_amount,
            "District": district,
        })

    df = pd.DataFrame(rows)
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    df.to_csv(output_path, index=False)
    print(f"Generated {len(df)} rows at {output_path}")


if __name__ == "__main__":
    generate_dataset()
