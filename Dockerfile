FROM node:22-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_TOUR_3D
RUN npm run build
ENV NODE_ENV=production
# mount a persistent volume here or the waitlist is lost on redeploy
VOLUME /app/data
EXPOSE 3000
CMD ["npm", "start"]
