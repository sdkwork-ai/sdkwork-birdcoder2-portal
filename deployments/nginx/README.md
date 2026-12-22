# BirdCoder2 Portal — production edge deployment (cloud)

Canonical nginx edge configuration for `sdkwork-birdcoder2-portal` on the
production host `ubuntu@api.birdcoder.com` (public IP `49.233.93.219`).
The live copies are installed by hand from this directory; keep them in sync.

## Surfaces and domains

One pair of domains serves both surfaces (Adaptive Web,
`SDKWORK_DEPLOY_SPEC.md` §8/§8.1, `NGINX_SPEC.md` §7.2):

| Surface | Source | Installed root |
| --- | --- | --- |
| PC | `sdkwork-birdcoder2-portal` → `apps/sdkwork-birdcoder2-portal-pc/dist/cloud/prod/` | `/usr/share/sdkwork/birdcoder2-portal/web/pc/` |
| H5 | `sdkwork-birdcoder2` → `apps/sdkwork-birdcoder2-h5/dist/cloud/prod/` | `/usr/share/sdkwork/birdcoder2-portal/web/h5/` |

- Desktop/tablet UA → PC; mobile UA or `Sec-CH-UA-Mobile: ?1` → H5.
- H5 missing → mobile receives PC (`@h5` → PC terminal); PC missing →
  desktop receives H5 (`@pc` → `@h5`). Neither → 404.
- Both plain HTTP (`:80`) and HTTPS (`:443`) are first-class on
  `www.birdcoder.com` and `www.birdcoder.cn`; there is no cross-scheme
  redirect and no HSTS on this vhost.
- Bundles are `cloud.production` builds of the `birdcoder.com` OEM binding;
  the browser runtime document resolves `https://api.birdcoder.com` as the
  primary API base (`/app/v3/api`, `/backend/v3/api` are cross-origin and are
  never proxied by this vhost).

## Build (cloud, production)

Both repositories are OEM-hosting: a cloud build requires the explicit OEM
domain (`OEM_DEPLOYMENT_SPEC.md`); there is no implicit default-brand build.

```bash
# PC — this repository
SDKWORK_OEM_DOMAIN=birdcoder.com node ../sdkwork-specs/tools/build-browser-client.mjs \
  --root . --architecture pc --environment prod --deployment-profile cloud \
  --oem-domain birdcoder.com
pnpm typecheck && pnpm test   # build-tool typecheck runs under `pnpm exec`;
                              # the root-filtered gates above are authoritative

# H5 — sibling repository ../sdkwork-birdcoder2
SDKWORK_OEM_DOMAIN=birdcoder.com node ../sdkwork-specs/tools/build-browser-client.mjs \
  --root . --architecture h5 --environment prod --deployment-profile cloud \
  --oem-domain birdcoder.com
```

## Install on the production host

```bash
TS=$(date +%Y%m%dT%H%M%SZ)
B=/usr/share/sdkwork/birdcoder2-portal/backups/$TS
sudo mkdir -p /usr/share/sdkwork/birdcoder2-portal/backups
sudo chown ubuntu:ubuntu /usr/share/sdkwork/birdcoder2-portal/backups
mkdir -p "$B"
cp -a /usr/share/sdkwork/birdcoder2-portal/web/pc "$B/pc"
cp -a /usr/share/sdkwork/birdcoder2-portal/web/h5 "$B/h5"
sudo cp -a /etc/nginx/sites-enabled/sdkwork/birdcoder2-portal-www.conf "$B/"

# Preserve the outgoing content-hashed chunks for previous-release browsers.
rsync -a --ignore-existing /usr/share/sdkwork/birdcoder2-portal/web/pc/assets/ \
  /usr/share/sdkwork/birdcoder2-portal/web/pc.legacy/assets/
rsync -a --ignore-existing /usr/share/sdkwork/birdcoder2-portal/web/h5/assets/ \
  /usr/share/sdkwork/birdcoder2-portal/web/h5.legacy/assets/

rsync -a --delete apps/sdkwork-birdcoder2-portal-pc/dist/cloud/prod/ \
  ubuntu@api.birdcoder.com:/usr/share/sdkwork/birdcoder2-portal/web/pc/
rsync -a --delete ../sdkwork-birdcoder2/apps/sdkwork-birdcoder2-h5/dist/cloud/prod/ \
  ubuntu@api.birdcoder.com:/usr/share/sdkwork/birdcoder2-portal/web/h5/

# nginx edge files (this directory is the canonical copy)
sudo install -m 644 00-sdkwork-birdcoder2-portal-adaptive.conf \
  /etc/nginx/conf.d/00-sdkwork-birdcoder2-portal-adaptive.conf
sudo install -m 644 snippets/*.conf /etc/nginx/snippets/sdkwork-birdcoder2-portal/
sudo install -m 644 birdcoder2-portal-www.conf \
  /etc/nginx/sites-enabled/sdkwork/birdcoder2-portal-www.conf
sudo nginx -t && sudo nginx -s reload
```

## TLS certificates

Shared wildcard per base domain (`CERTIFICATE_SPEC.md` §3.5), Let's Encrypt:

| Names | Certificate |
| --- | --- |
| `*.birdcoder.com` (incl. `www`, `api`) | `/etc/sdkwork/certs/birdcoder.com/fullchain.pem` + `privkey.pem` |
| `*.birdcoder.cn` (incl. `www`, `api`) | `/etc/sdkwork/certs/birdcoder.cn/fullchain.pem` + `privkey.pem` |

Renewal is automatic (`sdkwork-certificate-renew@birdcoder.com.timer` /
`@birdcoder.cn.timer`, 30-day renew-before window). To inspect:

```bash
sudo openssl x509 -in /etc/sdkwork/certs/birdcoder.com/fullchain.pem \
  -noout -subject -dates -ext subjectAltName
```

If a wildcard is ever missing it must be re-issued via the host ACME worker
(DNS-01); do not add per-name certbot certificates for names covered here.

## DNS (manual, operator-owned)

Point both names at the production host:

```text
www.birdcoder.com  A  49.233.93.219
www.birdcoder.cn   A  49.233.93.219
```

## Regression checks

```bash
# On the host, bypassing DNS (Host header), for scheme in http/https and
# host in www.birdcoder.com/www.birdcoder.cn:
#   desktop UA -> 200 PC index; mobile UA / Sec-CH-UA-Mobile: ?1 -> 200 H5 index
#   iPad UA -> PC
curl -sk -H "Host: www.birdcoder.com" -A "<desktop UA>" https://127.0.0.1/
curl -sk -H "Host: www.birdcoder.cn" -A "<mobile UA>"  https://127.0.0.1/
curl -sk -H "Host: www.birdcoder.com" https://127.0.0.1/healthz   # ok
```

Known debt (pre-existing, tracked separately): this repository does not yet
carry the `deployments/deploy.yaml` manifest required by
`SDKWORK_DEPLOY_SPEC.md` §2; the edge is deployed from the templates above.
