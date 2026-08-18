const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const app = express();

app.use(cors());
app.use(express.json());


app.use(express.static(path.join(__dirname, "../Frontend")));
app.use("/js", express.static(path.join(__dirname, "../js")));
app.use("/css", express.static(path.join(__dirname, "../css")));

/* RUTAS API */
app.use("/api/clientes", require("./routes/clientes.routes"));
app.use("/api/turnos", require("./routes/turnos.routes"));
app.use("/api/inscripciones", require("./routes/inscripciones.routes"));

mongoose.connect("mongodb://127.0.0.1:27017/gimnasio")
    .then(() => console.log("MongoDB conectado"))
    .catch(err => console.log(err));

app.listen(3000, () => {
    console.log("Servidor corriendo en puerto 3000");
});
