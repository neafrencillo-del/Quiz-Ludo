# Quiz-Ludo API Reference

Base URL (local): `http://localhost:3001/api/v1`  
OpenAPI Spec: `/openapi.json` (and `/api/v1/openapi.json`)  
Swagger UI: `/docs` (and `/api/v1/docs`)

## Standard Error Format
All error responses return a JSON object with an `error` payload:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description"
  }
}