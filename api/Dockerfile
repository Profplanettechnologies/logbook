# The API image: the same app as on Render, runnable anywhere
FROM python:3.13-slim

# no .pyc files; print logs at once
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8000

# a user with no special rights, to run the app
RUN useradd --uid 10001 --create-home appuser

WORKDIR /app

# requirements first: this layer is reused until they change
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# then the code, which changes on every commit
COPY . .

# from here on, nothing runs as root
USER 10001

EXPOSE 8000
CMD ["gunicorn", "app:create_app()", "--workers", "2"]
