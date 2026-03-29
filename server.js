require("dotenv").config();

const app = require("./src/app");
const { initializeDatabase } = require("./src/database");

const PORT = process.env.PORT || 3000;

(async () => {
  try {
    await initializeDatabase();

    app.listen(PORT, () => {
      console.log(`FreshCare is running at http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("[BOOT] Khoi dong that bai:");
    console.error(error);
    process.exit(1);
  }
})();
