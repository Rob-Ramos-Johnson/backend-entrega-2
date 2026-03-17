import express from "express";
import { engine } from "express-handlebars";
import { Server } from "socket.io";
import http from "http";
import viewsRouter from "./routes/views.router.js";
import path from "path";
import { fileURLToPath } from "url";

// --- Configuración de paths para ES Modules ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- App y Servidor HTTP + Socket.IO ---
const app = express();
const server = http.createServer(app);
const io = new Server(server);

// --- Middlewares ---
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public"))); // 🔥 sirve archivos estáticos

// --- Handlebars ---
app.engine("handlebars", engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));

// --- Router de vistas ---
app.use("/", viewsRouter);

// --- Datos de ejemplo ---
let products = [];

// --- WebSockets ---
io.on("connection", (socket) => {
    console.log("Cliente conectado");

    // Enviar productos actuales al cliente recién conectado
    socket.emit("products", products);

    // Escuchar evento de agregar producto
    socket.on("addProduct", (product) => {
        products.push(product);
        io.emit("products", products); // Actualiza todos los clientes
    });

    // Escuchar evento de eliminar producto
    socket.on("deleteProduct", (id) => {
        const cleanId = String(id).trim();
        console.log("🗑 Eliminando ID:", cleanId);

        products = products.filter(p => String(p.id).trim() !== cleanId);

        console.log("🧹 Productos después:", products);
        io.emit("products", products); // Actualiza todos los clientes
    });
});

// --- Servidor corriendo ---
server.listen(8080, () => {
    console.log("Servidor corriendo en puerto 8080");
});