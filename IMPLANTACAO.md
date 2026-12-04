# Guia de implantação

A aplicação fica dividida entre a interface Vite no Vercel e a API Laravel no Railway. O PostgreSQL e o volume persistente do Railway armazenam os dados e os áudios enviados.

## 1. Publique a API no Railway

Crie um projeto no Railway e adicione um serviço PostgreSQL. Envie o repositório pela CLI do Railway, a partir da raiz; o `Dockerfile` da raiz compila a API. Gere um domínio público para o serviço da API.

Configure estas variáveis no serviço da API:

```text
APP_ENV=production
APP_DEBUG=false
APP_KEY=<chave gerada pelo Laravel>
APP_URL=https://<dominio-publico-da-api>
DB_CONNECTION=pgsql
DB_URL=${{Postgres.DATABASE_URL}}
CACHE_STORE=file
SESSION_DRIVER=file
QUEUE_CONNECTION=sync
LOG_CHANNEL=stderr
FILESYSTEM_DISK=public
FRONTEND_ORIGINS=https://<dominio-do-frontend-no-vercel>
```

Se o serviço do PostgreSQL tiver outro nome, substitua `Postgres` na referência de `DB_URL`. Gere uma chave com `php artisan key:generate --show`. A API executa as migrações do banco ao iniciar.

Crie um volume no Railway montado em `/var/www/html/storage/app/public` para preservar os áudios enviados. No plano gratuito, os serviços podem suspender após períodos sem uso e o espaço de volume é limitado; confira os limites e o uso atual na conta antes de publicar.

## 2. Publique a interface no Vercel

Importe o mesmo repositório no Vercel e defina **Root Directory** como `V1/fiecfy-final/frontend`. O Vercel identifica o Vite automaticamente; se solicitado, use `npm run build` como comando de compilação e `dist` como diretório de saída.

Defina `VITE_API_URL` no ambiente de produção do Vercel, usando o domínio público da API:

```text
VITE_API_URL=https://<dominio-publico-da-api>/api
```

A regra em `V1/fiecfy-final/frontend/vercel.json` permite abrir diretamente as rotas do React Router.

## 3. Configure a comunicação entre os serviços

Em `FRONTEND_ORIGINS`, informe a origem exata do site publicado no Vercel, sem barra no final. Se o domínio do Vercel mudar, atualize essa variável no Railway e publique a API novamente.

## Arquivos de áudio e dados do banco

O formulário aceita arquivos MP3, WAV e OGG de até 15 MB. As migrações do banco são executadas automaticamente, mas os dados de exemplo de desenvolvimento não são carregados. Os cinco arquivos `musica1.mp3` a `musica5.mp3` são incluídos na imagem da API e copiados para o volume persistente do Railway quando o serviço inicia. Para cadastrá-los no banco de produção, execute uma vez, a partir da raiz do repositório, `railway run --service <serviço-da-api> -- php V1/fiecfy-final/backend/artisan db:seed --class=InitialMusicCatalogSeeder --force`. O seeder é idempotente e verifica se os cinco arquivos existem antes de criar faixas. Após a implantação, envie pelo aplicativo somente arquivos de áudio que você tenha autorização para distribuir.
