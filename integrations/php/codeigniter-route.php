<?php
// Include from app/Config/Routes.php with theme-data.php alongside this file.
$routes->get("theme", static function () {
    return service("response")->setJSON(require __DIR__ . "/theme-data.php");
});
