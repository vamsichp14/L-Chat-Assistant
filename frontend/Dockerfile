ARG BASE_IMAGE=artifactory.diagnostics.kpit.com/docker-central/com/kpit/diagnostics/kpit-frontend-base:1.0.0
FROM ${BASE_IMAGE}

WORKDIR /usr/share/nginx/html

# Vite build output (run `npm run build` first)
COPY ./dist /usr/share/nginx/html
COPY ./nginx.conf /etc/nginx/conf.d/nginx.conf

# config.js is rendered from this template at container start (outside the web root)
COPY ./config.js.template /usr/local/share/limas/config.js.template
COPY ./startup.sh /usr/local/bin/

RUN dos2unix /usr/local/bin/startup.sh /usr/local/share/limas/config.js.template && \
    mkdir -p /var/lib/nginx/ /var/cache/nginx /var/log/nginx /var/run/nginx

# The base image nginx.conf ships its own default_server on 8080, which would shadow conf.d/nginx.conf
# (headers, no-cache rules). Drop it and fail the build if the result is not a valid config.
RUN sed -i '/^    server {/,/^    }/d' /etc/nginx/nginx.conf && nginx -t

RUN chmod +x /usr/local/bin/startup.sh && \
    chown -R 1000:1000 /usr/share/nginx/html /var/lib/nginx/ /var/log/nginx/ /var/run /etc/nginx

EXPOSE 8080

ENTRYPOINT ["/usr/local/bin/startup.sh"]
