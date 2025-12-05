FROM python:3.11-slim

WORKDIR /app

# Copy shared modules first (for better caching)
COPY shared/ /app/shared/

# Copy service-specific requirements and install dependencies
COPY app/project-monitoring-service/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy service application code
COPY app/project-monitoring-service/ .

# Set PYTHONPATH to include backend root for shared module access
ENV PYTHONPATH=/app

# Expose port
EXPOSE 8001

# Run application
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]

