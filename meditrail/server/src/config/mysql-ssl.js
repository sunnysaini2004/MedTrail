
const net = require("node:net");
const fs = require("node:fs");
const path = require("node:path");

function getMysqlSslOptions(env = process.env) {
  const sslFlag = String(env.DB_SSL || "").trim().toLowerCase();

  if (sslFlag && sslFlag !== "true" && sslFlag !== "false") {
    throw new Error("DB_SSL must be set to true or false.");
  }

  const isProduction =
    String(env.NODE_ENV || "").trim().toLowerCase() === "production";

  if (isProduction && sslFlag !== "true") {
    throw new Error("DB_SSL=true is required for production database connections.");
  }

  if (sslFlag !== "true") return undefined;

  const host = String(env.DB_HOST || "").trim();

  if (!host || net.isIP(host)) {
    throw new Error("DB_HOST must be a database DNS hostname.");
  }

  const caPath = path.resolve(__dirname, "../../certs/ca.pem");

  const ca = String(
    env.DB_SSL_CA || fs.readFileSync(caPath, "utf8")
  ).replace(/\\n/g, "\n").trim();

  if (
    !ca.includes("-----BEGIN CERTIFICATE-----") ||
    !ca.includes("-----END CERTIFICATE-----")
  ) {
    throw new Error("A valid database CA certificate is required.");
  }

  return {
    ca,
    rejectUnauthorized: true,
    verifyIdentity: true,
    minVersion: "TLSv1.2",
  };
}

module.exports = { getMysqlSslOptions };
