import sqlite3
from pathlib import Path
from flask import Flask, request, jsonify
from datetime import datetime, timezone

db_path = Path(__file__).parent / "visualization_database.db"
app = Flask(__name__, static_url_path="")
app.json.sort_keys = False


@app.after_request
def add_cors_headers(request):
    request.headers["Access-Control-Allow-Origin"] = "*"
    return request


@app.route("/")
def dashboard_page():
    return app.send_static_file("index.html")


@app.route("/api/sales")
def getSales():
    connection = sqlite3.connect(db_path)
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    productA = request.args.get("productA")
    productB = request.args.get("productB")
    productC = request.args.get("productC")
    country = request.args.get("country")
    month = request.args.get("month")
    year = request.args.get("year")
    query = "SELECT * FROM sales WHERE 1=1"
    params = []

    if productA:
        query += " AND productA = ?"
        params.append(productA)
    if productB:
        query += " AND productB = ?"
        params.append(productB)
    if productC:
        query += " AND productC = ?"
        params.append(productC)
    if country:
        query += " AND country = ?"
        params.append(country)
    if month:
        query += " AND month = ?"
        params.append(month)
    if year:
        query += " AND year = ?"
        params.append(year)

    query += " ORDER BY year ASC"
    cursor.execute(query, params)
    results_not_dict = cursor.fetchall()
    results_dict = []
    for row in results_not_dict:
        row = dict(row)
        row["Smartphone"] = row.pop("productA")
        row["Laptop"] = row.pop("productB")
        row["Tablet"] = row.pop("productC")
        actualTime = datetime(year=row["year"], month=row["month"], day=1, tzinfo=timezone.utc)
        date = int(actualTime.timestamp() * 1000)
        row["date"] = date
        results_dict.append(row)
    connection.close()

    return jsonify(results_dict)


@app.route("/api/market-share")
def getMarketShare():
    connection = sqlite3.connect(db_path)
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    ourCompany = request.args.get("ourCompany")
    competitorA = request.args.get("competitorA")
    competitorB = request.args.get("competitorB")
    others = request.args.get("others")
    country = request.args.get("country")
    month = request.args.get("month")
    year = request.args.get("year")
    query = "SELECT * FROM marketShare WHERE 1=1"
    params = []

    if ourCompany:
        query += " AND ourCompany = ?"
        params.append(ourCompany)
    if competitorA:
        query += " AND competitorA = ?"
        params.append(competitorA)
    if competitorB:
        query += " AND competitorB = ?"
        params.append(competitorB)
    if others:
        query += " AND others = ?"
        params.append(others)
    if country:
        query += " AND country = ?"
        params.append(country)
    if month:
        query += " AND month = ?"
        params.append(month)
    if year:
        query += " AND year = ?"
        params.append(year)

    query += " ORDER BY year ASC"
    cursor.execute(query, params)
    results_not_dict = cursor.fetchall()
    results_dict = []
    for row in results_not_dict:
        row = dict(row)
        row["Apple"] = row.pop("ourCompany")
        row["Samsung"] = row.pop("competitor1")
        row["Huawei"] = row.pop("competitor2")
        row["Other"] = row.pop("others")
        actualTime = datetime(year=row["year"], month=row["month"], day=1, tzinfo=timezone.utc)
        date = int(actualTime.timestamp() * 1000)
        row["date"] = date
        results_dict.append(row)
    connection.close()

    return jsonify(results_dict)


@app.route("/api/share-value")
def getShareValue():
    connection = sqlite3.connect(db_path)
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    month = request.args.get("month")
    year = request.args.get("year")
    query = "SELECT * FROM shareValue WHERE 1=1"
    params = []

    if month:
        query += " AND month = ?"
        params.append(month)
    if year:
        query += " AND year = ?"
        params.append(year)

    query += " ORDER BY year ASC, month ASC"
    cursor.execute(query, params)
    results_not_dict = cursor.fetchall()
    results_dict = []
    for row in results_not_dict:
        row = dict(row)
        actualTime = datetime(year=row['year'], month=row['month'], day=1, tzinfo=timezone.utc)
        date = int(actualTime.timestamp() * 1000)
        row["date"] = date
        results_dict.append(row)
    connection.close()

    return jsonify(results_dict)


@app.route("/api/strategic-objectives")
def getStrategicObjectives():
    connection = sqlite3.connect(db_path)
    connection.row_factory = sqlite3.Row
    cursor = connection.cursor()

    objective = request.args.get("objective")
    query = "SELECT * FROM StrategicObjectives WHERE 1=1"
    params = []

    if objective:
        query += " AND objective = ?"
        params.append(objective)

    cursor.execute(query, params)
    results_not_dict = cursor.fetchall()
    results_dict = [dict(row) for row in results_not_dict]
    connection.close()

    return jsonify(results_dict)


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
