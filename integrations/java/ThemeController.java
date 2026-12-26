package example.theme;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ThemeController {
  @GetMapping(value = "/theme", produces = MediaType.APPLICATION_JSON_VALUE)
  public String theme() { return "{\"name\":\"AM Blue\",\"version\":1,\"dark\":{\"background\":\"#080f1e\",\"surface\":\"#122137\",\"text\":\"#edf4ff\",\"muted\":\"#a6b7cf\",\"accent\":\"#3b82f6\",\"border\":\"#304563\",\"success\":\"#10b981\"},\"light\":{\"background\":\"#edf4ff\",\"surface\":\"#ffffff\",\"text\":\"#14243d\",\"muted\":\"#4d607b\",\"accent\":\"#2563eb\",\"border\":\"#c7d6ed\",\"success\":\"#087f5b\"}}"; }
}
