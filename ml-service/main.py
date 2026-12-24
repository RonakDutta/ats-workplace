from fastapi import FastAPI

from express import HttpError, handle_error
from routes.health_routes import router as health_routes
from routes.resume_routes import router as resume_routes

app = FastAPI()

app.include_router(health_routes, prefix="/health")
app.include_router(resume_routes, prefix="/api")

app.add_exception_handler(HttpError, handle_error)

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
