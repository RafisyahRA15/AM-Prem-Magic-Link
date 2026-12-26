from fastapi import FastAPI
from theme_data import THEME

app = FastAPI()

@app.get("/theme")
def theme():
    return THEME
