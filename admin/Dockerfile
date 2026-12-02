# Aironé admin (operations app). Next.js standalone server.
FROM node:20-alpine AS build
WORKDIR /app
# The browser calls the API directly, so its URL is baked into the bundle at build time.
# In Coolify, set NEXT_PUBLIC_API_URL as a build variable.
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3101 HOSTNAME=0.0.0.0
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
USER node
EXPOSE 3101
CMD ["node", "server.js"]
