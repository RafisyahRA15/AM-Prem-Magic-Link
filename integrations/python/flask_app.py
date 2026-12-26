from flask import Flask, jsonify
from theme_data import THEME

app = Flask(__name__)

@app.get("/theme")
def theme():
    return jsonify(THEME)

if __name__ == "__main__":
    app.run()
