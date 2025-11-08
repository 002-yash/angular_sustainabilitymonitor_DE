const express = require("express");
const cors = require("cors");
const app = express();


const path = require("path");

// RequiredUpdates: Check if it used

APP_PATH = module.exports = __dirname;

// CORS Middleware
app.use(cors());
app.use(
  cors({
    origin: ["http://localhost:4200"],
    credentials: true,
  })
);
const ts = () => new Date().toISOString();


app.use(express.static(path.join(__dirname, "public"), { maxAge: "50d" }));
app.use(express.static(path.join(__dirname, "build/front/"), { maxAge: "1d" }));

// RequiredUpdates: Check for it
__ = module.exports = require("./common/common");

// RequiredUpdates: Update it according to production conditions
// if (CONFIG.MODE != "Development") {
//   app.use(helmet());
// }
// if (CONFIG.MODE == "Development") {
//   console.log("APP is running with allow CORS request");
//   app.use(cors());
// }

const { Client } = require("pg");
const { Signer } = require("@aws-sdk/rds-signer");
const { RDSClient } = require("@aws-sdk/client-rds");
// Setup DB password (IAM or static)
const dbUser = process.env.IAM_DB_USER || process.env.DB_USER;

async function initDb() {
  const dbUser = process.env.IAM_DB_USER || process.env.DB_USER;
  let dbPassword = process.env.DB_PASSWORD;

  if (process.env.IS_IAM_AUTH === "true") {
    console.log("Using IAM authentication...");
    const signer = new Signer({
      region: process.env.AWS_REGION,
      hostname: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 5432),
      username: dbUser,                               // use the IAM user
    });

    dbPassword = await signer.getAuthToken();        // <- get the token
  }

  const pgClient = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 5432),
    database: process.env.DB_NAME,
    user: dbUser,              
    password: dbPassword,
    ssl: process.env.IS_IAM_AUTH === "true" ? { rejectUnauthorized: false } : false,
  });

  await pgClient.connect();
  console.log(`[${ts()}] PostgreSQL connection established`);
    
  // Expose the client globally so existing controllers can reuse the
  // connection when handling requests.
  global.AWSClient = pgClient;
}

initDb().catch(err => console.error(`[${ts()}] DB init error:`, err));


// Regular Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Import all Routes Here
const firms = require("./routes/firms");
const WEB = require("./routes/web");

//Router Middleware
app.use("/api/v1", firms);
app.use("/", WEB);

module.exports = app;
