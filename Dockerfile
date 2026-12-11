# Étape 1 : Build Angular
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build -- --configuration production

# Étape 2 : Serve avec Nginx
FROM nginx:alpine
# Supprime la config par défaut de nginx
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Angular build dans dist/nom-de-ton-projet/browser
# ⚠️ Vérifie le nom dans ton dist/ après un build local
COPY --from=build /app/dist/gestion-administration/browser /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]