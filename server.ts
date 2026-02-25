import express from "express";
import bodyParser from "body-parser"
import dotenv from "dotenv";
import path from "path";
import http from "http";
import { AppDataSource } from "./utils/data-source";
import router from "./routes";
import { errorHandler } from "./middlewares/errorHandler";

const cors = require("cors");
dotenv.config();

const app: express.Application = express();
const port = process.env.PORT || 5000;

const server = http.createServer(app);

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000'
}));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/api', router);
app.use(errorHandler);
app.use(express.static(path.join(__dirname, 'public')));

AppDataSource.initialize().then(async () => {
    console.log("Database connected (Backend Server)");
    
    server.listen(port, () => {
        console.log(`Backend Server running on port ${port} (HTTP)`);
    });
}).catch((error) => {
    console.error('Error: ', error);
});