import { Controller, Get, Module } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
const theme = require("./theme-data.cjs");
@Controller("theme")
class ThemeController {
  @Get() getTheme() { return theme; }
}
@Module({ controllers: [ThemeController] })
class ThemeModule {}
NestFactory.create(ThemeModule).then(app => app.listen(process.env.PORT || 3000));
