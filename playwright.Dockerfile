FROM mcr.microsoft.com/playwright:v1.66.1-noble

WORKDIR /www

RUN npm install @playwright/test@1.66.1

COPY --parents ./e2e ./fixtures ./playwright.config.js .

ENTRYPOINT ["npm", "exec", "--", "playwright", "test"]
