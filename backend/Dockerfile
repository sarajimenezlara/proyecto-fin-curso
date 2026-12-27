FROM php:8.4-apache

RUN docker-php-ext-install mysqli && a2enmod rewrite

# Apache solo enseña la carpeta public; el resto del código queda fuera de la web
ENV APACHE_DOCUMENT_ROOT=/var/www/html/public
RUN sed -ri 's!/var/www/html!${APACHE_DOCUMENT_ROOT}!g' /etc/apache2/sites-available/*.conf

COPY . /var/www/html
