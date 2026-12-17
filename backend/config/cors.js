const cors = require("cors");

const DEFAULT_ORIGINS = [
  "http://localhost:5173",
  "http://localhost:4173",
  "https://ujjwaldwivedii.github.io",
];

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(",") : DEFAULT_ORIGINS
)
  .map((origin) => origin.trim())
  .filter(Boolean);

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    const error = new Error("Origin not allowed by CORS");
    error.type = "cors.denied";
    callback(error);
  },
  methods: ["GET", "POST"],
  allowedHeaders: ["Content-Type"],
  maxAge: 600,
};

module.exports = { corsMiddleware: cors(corsOptions), allowedOrigins };