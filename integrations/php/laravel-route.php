<?php
use Illuminate\Support\Facades\Route;

Route::get("/theme", fn () => response()->json(require __DIR__ . "/theme-data.php"));
