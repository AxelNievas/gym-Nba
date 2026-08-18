console.log("RUTA INSCRIPCIONES CARGADA");
const express = require("express");
const router = express.Router();
const Inscripcion = require("../models/inscripcion");
const Turno = require("../models/turno");
const Cliente = require("../models/cliente");

router.post("/", async (req, res) => {

    try {

        const { clienteDni, turnoId } = req.body;

        if (!clienteDni || !turnoId) {
            return res.status(400).json({ error: "Datos incompletos" });
        }

        const cliente = await Cliente.findOne({ dni: clienteDni });
        if (!cliente) {
            return res.status(404).json({ error: "Cliente no encontrado" });
        }

        const turno = await Turno.findById(turnoId);
        if (!turno) {
            return res.status(404).json({ error: "Turno no encontrado" });
        }

        if (turno.cancelado) {
            return res.status(400).json({ error: "Turno cancelado" });
        }

        const inscripcionExistente = await Inscripcion.findOne({
            cliente: cliente._id,
            turno: turnoId
        });

        if (inscripcionExistente) {
            return res.status(400).json({ error: "Ya está inscripto en este turno" });
        }

        //  VALIDACIÓN DE CUPO
        const cantidadActual = await Inscripcion.countDocuments({
         turno: turnoId
       });

       if (cantidadActual >= Number(turno.cupo)) {
        return res.status(400).json({ error: "El turno está lleno" });
      }

        const nuevaInscripcion = new Inscripcion({
            cliente: cliente._id,
            turno: turnoId
        });

        await nuevaInscripcion.save();

        res.json({ mensaje: "Inscripción exitosa" });

    } catch (error) {
        console.log(error);
        res.status(400).json({ error: error.message });
    }
});

router.post("/", (req, res) => {
    console.log("POST INSCRIPCIONES FUNCIONA");
    res.json({ ok: true });
});

router.get("/cantidad/:turnoId", async (req, res) => {

    try {

        const turnoId = req.params.turnoId;

        const cantidad = await Inscripcion.countDocuments({
            turno: turnoId
        });

        res.json({ cantidad });

    } catch (error) {
        res.status(500).json({ error: "Error contando inscripciones" });
    }
});

router.delete("/cancelar", async (req, res) => {

    try {

        const { clienteDni, turnoId } = req.body;

        if (!clienteDni || !turnoId) {
            return res.status(400).json({ error: "Datos incompletos" });
        }

        const cliente = await Cliente.findOne({ dni: clienteDni });

        if (!cliente) {
            return res.status(404).json({ error: "Cliente no encontrado" });
        }

        const inscripcion = await Inscripcion.findOneAndDelete({
            cliente: cliente._id,
            turno: turnoId
        });

        if (!inscripcion) {
            return res.status(404).json({ error: "Inscripción no encontrada" });
        }

        res.json({ mensaje: "Inscripción cancelada" });

    } catch (error) {
        res.status(500).json({ error: "Error al cancelar inscripción" });
    }
});

router.get("/por-periodo", async (req, res) => {

    try {

        const { desde, hasta } = req.query;

        if (!desde || !hasta) {
            return res.status(400).json({ error: "Fechas requeridas" });
        }

        const fechaDesde = new Date(desde);
        const fechaHasta = new Date(hasta);

        // incluir todo el día final
        fechaHasta.setHours(23, 59, 59, 999);

        const cantidad = await Inscripcion.countDocuments({
            createdAt: {
                $gte: fechaDesde,
                $lte: fechaHasta
            }
        });

        res.json({ cantidad });

    } catch (error) {
        res.status(500).json({ error: "Error calculando inscripciones por período" });
    }
});

module.exports = router;

