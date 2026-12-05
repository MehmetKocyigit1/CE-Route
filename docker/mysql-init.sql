-- Yerel geliştirme kullanıcısı (Node'un mysql2 sürücüsü ek ayarsız bağlanabilsin diye native şifre)
CREATE USER IF NOT EXISTS 'ceroute'@'%' IDENTIFIED WITH mysql_native_password BY 'ceroute';
GRANT ALL PRIVILEGES ON ceroute.* TO 'ceroute'@'%';
FLUSH PRIVILEGES;
