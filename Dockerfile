FROM php:8.3-apache

RUN apt-get update \
    && apt-get install -y --no-install-recommends libonig-dev libpq-dev libxml2-dev unzip \
    && docker-php-ext-install mbstring pdo_pgsql xml \
    && printf 'upload_max_filesize=15M\npost_max_size=20M\n' > /usr/local/etc/php/conf.d/uploads.ini \
    && php -r 'if (ini_get("upload_max_filesize") !== "15M" || ini_get("post_max_size") !== "20M") exit(1);' \
    && rm -f /etc/apache2/mods-enabled/mpm_*.load /etc/apache2/mods-enabled/mpm_*.conf \
    && a2enmod mpm_prefork rewrite \
    && a2dismod mpm_event \
    && a2dismod mpm_worker \
    && apache2ctl -M \
    && sed -ri 's!/var/www/html!/var/www/html/public!g' /etc/apache2/sites-available/000-default.conf \
    && sed -ri 's/AllowOverride None/AllowOverride All/' /etc/apache2/apache2.conf \
    && rm -rf /var/lib/apt/lists/*

COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

COPY V1/fiecfy-final/frontend/public/audio/musica1.mp3 \
    V1/fiecfy-final/frontend/public/audio/musica2.mp3 \
    V1/fiecfy-final/frontend/public/audio/musica3.mp3 \
    V1/fiecfy-final/frontend/public/audio/musica4.mp3 \
    V1/fiecfy-final/frontend/public/audio/musica5.mp3 \
    V1/fiecfy-final/frontend/public/audio/musica6.mp3 \
    V1/fiecfy-final/frontend/public/audio/musica7.mp3 \
    V1/fiecfy-final/frontend/public/audio/musica8.mp3 \
    /usr/local/share/fiecfy/audio/

WORKDIR /var/www/html
COPY V1/fiecfy-final/backend/ ./

RUN composer install --no-dev --no-interaction --no-progress --prefer-dist --optimize-autoloader \
    && chown -R www-data:www-data storage bootstrap/cache

COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint
RUN chmod +x /usr/local/bin/docker-entrypoint

ENV PORT=10000
EXPOSE 10000

ENTRYPOINT ["docker-entrypoint"]
