<?php
header("Content-Type: application/json; charset=utf-8");
echo json_encode(require __DIR__ . "/theme-data.php", JSON_THROW_ON_ERROR);
