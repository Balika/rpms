FROM python:3.11-slim

WORKDIR /app

# Copy shared modules first (for better caching)
COPY shared/ /app/shared/

# Copy service-specific requirements and install dependencies
COPY app/api-gateway/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy service application code
COPY app/api-gateway/ .

# Set PYTHONPATH to include backend root for shared module access
ENV PYTHONPATH=/app

# Expose port
EXPOSE 8000

# Run application
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]

