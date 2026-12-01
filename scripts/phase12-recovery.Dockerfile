FROM node:22-alpine AS node
FROM postgres:17-alpine AS clients
RUN mkdir -p /opt/clients &&     (ldd /usr/local/bin/psql; ldd /usr/local/bin/pg_dump) | awk '$3 ~ /^\// {print $3}' | sort -u | xargs -I {} cp -L {} /opt/clients/
FROM alpine:3.24
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/lib/libstdc++.so.6 /usr/lib/libstdc++.so.6
COPY --from=node /usr/lib/libgcc_s.so.1 /usr/lib/libgcc_s.so.1
COPY --from=clients /usr/local/bin/psql /usr/local/bin/pg_dump /usr/local/bin/
COPY --from=clients /opt/clients/ /usr/local/lib/
RUN node --version && psql --version && pg_dump --version
