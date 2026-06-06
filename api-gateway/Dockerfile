FROM nginx:alpine

# Copy the custom NGINX configuration
COPY api-gateway/default.conf /etc/nginx/conf.d/default.conf

# Copy frontend static files to NGINX HTML directory
COPY frontend /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
