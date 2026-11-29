FROM node:26 AS frontend-builder

WORKDIR /app

COPY frontend/package.json .
COPY frontend/package-lock.json .
RUN npm install

COPY frontend/ .
RUN npm run build


FROM python:3.14

WORKDIR /app

COPY backend/requirements.txt .
RUN pip install -r requirements.txt

COPY backend/ .

RUN python insert_data.py

COPY --from=frontend-builder /app/dist/ ./static/

CMD ["python", "backend_flask_stuff.py"]

EXPOSE 5000
