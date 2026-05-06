from fastapi import FastAPI


app = FastAPI(title="Papers Reader API")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
