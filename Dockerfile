# --- ETAPA 1: Construcción (Build Stage) ---
# Usamos una imagen oficial de Node.js como base
FROM node:20-alpine AS build

# Establecemos el directorio de trabajo dentro del contenedor
WORKDIR /app

# Copiamos package.json y package-lock.json para instalar dependencias
COPY package.json package-lock.json ./

# Instalamos las dependencias del proyecto
RUN npm install

# Copiamos el resto del código fuente de la app
COPY . .

# Ejecutamos el script de 'build' de Vite para generar los archivos estáticos
# Esto creará una carpeta /app/dist
RUN npm run build

# --- ETAPA 2: Despliegue (Serve Stage) ---
# Usamos una imagen oficial y ligera de Nginx para servir los archivos
FROM nginx:1.25-alpine

# Copiamos los archivos estáticos construidos en la Etapa 1
# desde la carpeta /app/dist (del stage 'build') a la carpeta de Nginx
COPY --from=build /app/dist /usr/share/nginx/html

# Copiamos nuestro archivo de configuración personalizado de Nginx
# Esto es crucial para que funcionen las rutas de React (SPA)
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponemos el puerto 80 (el puerto por defecto de Nginx)
EXPOSE 80

# El comando para iniciar el servidor Nginx cuando el contenedor se ejecute
CMD ["nginx", "-g", "daemon off;"]