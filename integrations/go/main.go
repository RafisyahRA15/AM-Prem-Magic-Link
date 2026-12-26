package main

import (
  "log"
  "net/http"
  "os"
)

const themeJSON = "{\"name\":\"AM Blue\",\"version\":1,\"dark\":{\"background\":\"#080f1e\",\"surface\":\"#122137\",\"text\":\"#edf4ff\",\"muted\":\"#a6b7cf\",\"accent\":\"#3b82f6\",\"border\":\"#304563\",\"success\":\"#10b981\"},\"light\":{\"background\":\"#edf4ff\",\"surface\":\"#ffffff\",\"text\":\"#14243d\",\"muted\":\"#4d607b\",\"accent\":\"#2563eb\",\"border\":\"#c7d6ed\",\"success\":\"#087f5b\"}}"

func main() {
  http.HandleFunc("/theme", func(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet { w.WriteHeader(http.StatusMethodNotAllowed); return }
    w.Header().Set("Content-Type", "application/json; charset=utf-8")
    _, _ = w.Write([]byte(themeJSON))
  })
  port := os.Getenv("PORT")
  if port == "" { port = "3000" }
  log.Fatal(http.ListenAndServe(":"+port, nil))
}
