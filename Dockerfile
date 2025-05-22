FROM node:18-alpine as build

WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy all files
COPY . .

# Set environment variable to ignore warnings during build
ENV CI=false
ENV NODE_OPTIONS=--max_old_space_size=4096
# Make sure all resources use HTTPS
ENV PUBLIC_URL=https://create-react-app-site-production-b13e.up.railway.app

# Build the app
RUN npm run build

# Production stage
FROM caddy:2.6-alpine

# Copy built files from the build stage
COPY --from=build /app/build /usr/share/caddy

# Copy Caddyfile
COPY Caddyfile /etc/caddy/Caddyfile

# Expose port (Railway automatically sets this, but including for completeness)
EXPOSE ${PORT:-3000}

# Start Caddy
CMD ["caddy", "run", "--config", "/etc/caddy/Caddyfile"] 