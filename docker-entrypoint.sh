#!/bin/sh
set -eu

port="${PORT:-10000}"
sed -ri "s/^Listen 80$/Listen ${port}/" /etc/apache2/ports.conf
sed -ri "s#<VirtualHost \\*:80>#<VirtualHost *:${port}>#" /etc/apache2/sites-enabled/000-default.conf
a2dismod mpm_event mpm_worker

chown -R www-data:www-data storage bootstrap/cache
chmod -R ug+rwX storage bootstrap/cache

php artisan migrate --force

exec apache2-foreground
