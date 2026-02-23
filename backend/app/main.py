from fastapi import FastAPI

app = FastAPI(title="DevOps Internal Application API")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/")
def root() -> dict[str, str]:
    return {"message": "DevOps Internal Application API"}
