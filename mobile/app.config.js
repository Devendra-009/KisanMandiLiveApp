const { existsSync } = require("node:fs");
const path = require("node:path");

module.exports = ({ config }) => {
  const localServices = "./google-services.json";
  const services = process.env.GOOGLE_SERVICES_JSON ||
    (existsSync(path.resolve(__dirname, localServices)) ? localServices : undefined);
  return { ...config, android: { ...config.android, ...(services ? { googleServicesFile: services } : {}) } };
};
