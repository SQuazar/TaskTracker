# TaskFlow
Ваш персональный трекер задач с возможностью авторизации через GitHub OAuth2

# Deploy
Пример `docker-compose.yml` файла для развертывания средствами Docke
```yml
volumes:
  db_data:

services:
  db:
    image: postgres:latest
    restart: always
    environment:
      POSTGRES_DB: taskflow
      POSTGRES_USER: taskflow
      POSTGRES_PASSWORD: taskflow
    volumes:
      - db_data:/var/lib/postgresql
    ports:
      - "5432:5432"

  api:
    build: .
    restart: unless-stopped
    depends_on:
      - db
    expose:
      - "8080"
    environment:
      - SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/taskflow
      - SPRING_DATASOURCE_USERNAME=taskflow
      - SPRING_DATASOURCE_PASSWORD=taskflow
      - GITHUB_REDIRECT_URI=https://example.com/login/oauth2/code/{registrationId}
      - GITHUB_SUCCESS_URL=https://example.com/login/success
      - GITHUB_CLIENT_ID=client_id
      - GITHUB_CLIENT_SECRET=client_secret
      - JWT_SECRET=92b9febc-c3fe-470a-8e1f-46c8c0cc9919
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.api.rule=Host(`example.com`) && (PathPrefix(`/api`) || PathPrefix(`/auth/refresh`) || PathPrefix(`/oauth2`) || PathPrefix(`/login/oauth2`))"
      - "traefik.http.routers.api.priority=10"
      - "traefik.http.routers.api.entrypoints=websecure"
      - "traefik.http.routers.api.tls=true"
      - "traefik.http.services.api.loadbalancer.server.port=8080"
      - "traefik.http.routers.api.tls.certresolver=resolver"

  app:
    build: ./frontend
    restart: unless-stopped
    expose:
      - "80"
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.frontend.rule=Host(`example.com`)"
      - "traefik.http.routers.frontend.priority=1"
      - "traefik.http.routers.frontend.entrypoints=websecure"
      - "traefik.http.routers.frontend.tls=true"
      - "traefik.http.routers.frontend.tls.certresolver=resolver"

  traefik:
    image: traefik:v2.11
    restart: unless-stopped
    command:
      - "--configFile=/traefik.yml"
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - "/var/run/docker.sock:/var/run/docker.sock:ro"
      - "./certs:/certs"
      - "./traefik.yml:/traefik.yml:ro"

```