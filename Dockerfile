# hadolint global ignore=DL3016

# build environment
FROM node:26@sha256:92161bd46fb90ae229ff170d73c37f231bb152f52d2264b72b8ac5d00c760f21 AS build
# DO-2998: include this stage (node_modules) in the BuildKit SBOM attestation, so Docker Scout
# sees the npm packages bundled into the static site.
ARG BUILDKIT_SBOM_SCAN_STAGE=true
ARG TARGET_NETWORK=""

WORKDIR /app
COPY . .
RUN corepack enable && corepack prepare yarn@3.3.1 --activate

RUN yarn install --immutable \
&& VITE_ENVIRONMENT=${TARGET_NETWORK} yarn build

# production environment
FROM nginx:1.30.9-alpine-slim@sha256:2192246648c6f5e77d39051cc572201eca0eb006a4bad0347eeab4768415b682
# apk upgrade: pick up Alpine security fixes released after the pinned base image was built
RUN apk upgrade --no-cache \
&& apk add --no-cache libcap \
&& setcap 'cap_net_bind_service=+ep' /usr/sbin/nginx \
&& chown -R nginx:nginx /var/cache/nginx /var/log/nginx /etc/nginx/conf.d \
&& sed -i 's#pid\s*/run/nginx.pid;#pid /tmp/nginx.pid;#' /etc/nginx/nginx.conf
USER nginx
HEALTHCHECK CMD wget -O /dev/null http://localhost || exit 1
COPY --chown=nginx:nginx nginx/security-headers.conf /etc/nginx/conf.d/security-headers.conf
COPY --from=build --chown=nginx:nginx /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
