import pandas as pd


def assign_age_group(age: int) -> str:
    if age <= 20:
        return "0-20"
    if age <= 40:
        return "21-40"
    if age <= 60:
        return "41-60"
    return "60+"


def get_filter_options(df: pd.DataFrame) -> dict:
    return {
        "districts": sorted(df["District"].dropna().unique().tolist()),
        "departments": sorted(df["Department"].dropna().unique().tolist()),
        "genders": sorted(df["Gender"].dropna().unique().tolist()),
        "diseases": sorted(df["Disease Name"].dropna().unique().tolist()),
    }


def get_performance_dashboard(
    df: pd.DataFrame,
    district: str | None = None,
    department: str | None = None,
    gender: str | None = None,
) -> dict:
    filtered = df.copy()
    if district and district != "All":
        filtered = filtered[filtered["District"] == district]
    if department and department != "All":
        filtered = filtered[filtered["Department"] == department]
    if gender and gender != "All":
        filtered = filtered[filtered["Gender"] == gender]

    if filtered.empty:
        return {"kpis": {}, "charts": {}, "insights": ["No records match the selected filters."]}

    total_revenue = round(float(filtered["Billing Amount"].sum()), 2)
    avg_bill = round(float(filtered["Billing Amount"].mean()), 2)
    total_patients = int(filtered["Patient ID"].nunique())
    avg_age = round(float(filtered["Age"].mean()), 2)

    dept_patients = (
        filtered.groupby("Department")["Patient ID"]
        .count()
        .reset_index(name="patients")
        .sort_values("patients", ascending=False)
        .to_dict(orient="records")
    )

    dept_revenue = (
        filtered.groupby("Department")["Billing Amount"]
        .sum()
        .round(2)
        .reset_index(name="revenue")
        .sort_values("revenue", ascending=False)
        .to_dict(orient="records")
    )

    gender_dist = (
        filtered.groupby("Gender")["Patient ID"]
        .count()
        .reset_index(name="count")
        .to_dict(orient="records")
    )

    filtered["Age Group"] = filtered["Age"].apply(assign_age_group)
    age_order = ["0-20", "21-40", "41-60", "60+"]
    age_dist = (
        filtered.groupby("Age Group")["Patient ID"]
        .count()
        .reindex(age_order, fill_value=0)
        .reset_index(name="count")
        .to_dict(orient="records")
    )

    top_diseases = (
        filtered.groupby("Disease Name")["Patient ID"]
        .count()
        .reset_index(name="patients")
        .sort_values("patients", ascending=False)
        .to_dict(orient="records")
    )

    top_dept_pat = dept_patients[0]["Department"]
    top_dept_rev = dept_revenue[0]["Department"]
    female_pct = round((filtered["Gender"] == "Female").mean() * 100, 1)
    top_age_grp = max(age_dist, key=lambda x: x["count"])["Age Group"]

    insights = [
        f"{top_dept_pat} department has the highest number of patients.",
        f"{top_dept_rev} department generated the highest revenue.",
        f"{female_pct}% of patients in this view are Female.",
        f"Most patients belong to the {top_age_grp} age group.",
    ]

    return {
        "kpis": {
            "total_revenue": total_revenue,
            "average_bill": avg_bill,
            "total_patients": total_patients,
            "average_age": avg_age,
        },
        "charts": {
            "department_patients": dept_patients,
            "department_revenue": dept_revenue,
            "gender_distribution": gender_dist,
            "age_group_distribution": age_dist,
            "top_diseases": top_diseases,
        },
        "insights": insights,
    }


def get_disease_dashboard(
    df: pd.DataFrame,
    search: str | None = None,
    disease: str | None = None,
    department: str | None = None,
    page: int = 1,
    limit: int = 15,
) -> dict:
    filtered = df.copy()
    if search:
        filtered = filtered[filtered["Patient Name"].str.contains(search, case=False, na=False)]
    if disease and disease != "All":
        filtered = filtered[filtered["Disease Name"] == disease]
    if department and department != "All":
        filtered = filtered[filtered["Department"] == department]

    disease_counts = (
        filtered.groupby("Disease Name")["Patient ID"]
        .count()
        .reset_index(name="count")
        .sort_values("count", ascending=False)
        .to_dict(orient="records")
    )

    total_records = len(filtered)
    start = (page - 1) * limit
    end = start + limit
    records = filtered.iloc[start:end].to_dict(orient="records")

    return {
        "kpis": {
            "total_patients": int(filtered["Patient ID"].nunique()),
            "total_diseases": int(filtered["Disease Name"].nunique()),
            "total_records": total_records,
        },
        "disease_counts": disease_counts,
        "records": records,
        "pagination": {
            "page": page,
            "limit": limit,
            "total_records": total_records,
            "total_pages": max(1, (total_records + limit - 1) // limit),
        },
    }
