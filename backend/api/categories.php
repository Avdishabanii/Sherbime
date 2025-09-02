<?php
header('Content-Type: application/json');
require_once '../Models/Category.php';

$categories = Category::all();
echo json_encode($categories);