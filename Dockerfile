FROM nginx:alpine
COPY index.html /usr/share/nginx/html/index.html
COPY theme/ /usr/share/nginx/html/theme/
EXPOSE 80
