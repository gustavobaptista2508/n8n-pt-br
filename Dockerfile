# Use a mesma versão do n8n que você já roda.
ARG N8N_VERSION=3.6.8
ARG N8N_IMAGE=docker.n8n.io/n8nio/n8n
FROM ${N8N_IMAGE}:${N8N_VERSION}
USER root
COPY aplicar.mjs pt-BR.json /opt/n8n-pt-br/
RUN ["node", "/opt/n8n-pt-br/aplicar.mjs"]
USER node
