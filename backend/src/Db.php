<?php  

class Db {
    private static ?mysqli $conn = null;

    public static function conn(): mysqli {
        if(!self::$conn) {
            $cfg = require __DIR__ . '/../config/config.php';


            self::$conn = new mysqli(
                $cfg['db_host'],
                $cfg['db_user'],
                $cfg['db_pass'],
                $cfg['db_name']
            );

            if(self::$conn->connect_error) {
                die("Database connection failed: " . self::$conn->connect_error);
            }

            self::$conn->set_charset("utf8mb4");
        }

        return self::$conn;
    }
}