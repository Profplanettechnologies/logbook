# Architecture

```mermaid
flowchart LR
    phone["Phone browser"] --> web["React app on Netlify"]
    web -- "JSON over HTTPS" --> routes
    subgraph api["Flask API on Render"]
        routes["routes/: HTTP in and out"] --> services
        services["services.py: rules across rows"] --> models
        models["models.py: tables and constraints"]
    end
    models --> db[("PostgreSQL on Neon")]
    api -. "errors" .-> sentry["Sentry"]
```
