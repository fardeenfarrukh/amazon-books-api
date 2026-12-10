import app from "./app.js";
import { env } from "./config/env.js";

app.listen(env.port, () => {
    console.log(
        `Amazon Books API running on port ${env.port} (${env.nodeEnv})`
    );
});