const express = require("express");
const router = express.Router();
const Cliente = require("../models/cliente");
const Pago = require("../models/pago");

const Inscripcion = require("../models/inscripcion");



// CREAR CLIENTE
router.post("/", async (req, res) => {
    try {

        const { nombre, dni, categoria } = req.body;

        if (!nombre || !dni || !categoria) {
            return res.status(400).json({ error: "Faltan datos" });
        }

        const fechaVencimiento = new Date();
        fechaVencimiento.setMonth(fechaVencimiento.getMonth() + 1);

        const nuevoCliente = new Cliente({
            nombre,
            dni,
            categoria,
            activo: true,
            cuotaPaga: true,
            fechaVencimiento
        });

        await nuevoCliente.save();

        res.status(201).json(nuevoCliente);

    } catch (error) {
        console.log(error);
        res.status(400).json({ error: error.message });
    }
});


// LISTAR CLIENTES
router.get("/", async (req, res) => {
    const clientes = await Cliente.find();
    res.json(clientes);
});



// INGRESOS POR PERIODO
router.get("/ingresos", async (req, res) => {

    const { desde, hasta } = req.query;

    if (!desde || !hasta) {
        return res.status(400).json({ error: "Debe enviar desde y hasta" });
    }

    const pagos = await Pago.find({
        fechaPago: {
            $gte: new Date(desde),
            $lte: new Date(hasta)
        }
    });

    const total = pagos.reduce((acc, p) => acc + p.monto, 0);

    res.json({
        cantidadPagos: pagos.length,
        totalRecaudado: total
    });
});



// BUSCAR POR DNI
router.get("/:dni", async (req, res) => {
    const cliente = await Cliente.findOne({ dni: req.params.dni });

    if (!cliente) {
        return res.status(404).json({ mensaje: "Cliente no encontrado" });
    }

    res.json(cliente);
});

// BAJA LOGICA
router.put("/baja/:dni", async (req, res) => {
    const cliente = await Cliente.findOneAndUpdate(
        { dni: req.params.dni },
        { activo: false },
        { new: true }
    );

    res.json(cliente);
});

// MODIFICAR CLIENTE
router.put("/:dni", async (req, res) => {
    try {

        const { nombre, categoria } = req.body;

        const clienteActualizado = await Cliente.findOneAndUpdate(
            { dni: req.params.dni },
            {
                nombre,
                categoria
            },
            { new: true }
        );

        if (!clienteActualizado) {
            return res.status(404).json({ mensaje: "Cliente no encontrado" });
        }

        res.json(clienteActualizado);

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// REGISTRAR PAGO
router.post("/pagar/:dni", async (req, res) => {

    try {

        const cliente = await Cliente.findOne({ dni: req.params.dni });

        if (!cliente) {
            return res.status(404).json({ mensaje: "Cliente no encontrado" });
        }

        const pago = new Pago({
            cliente: cliente._id,
            monto: 10000
        });

        await pago.save();

        // Renovar vencimiento
        const nuevaFecha = new Date();
        nuevaFecha.setMonth(nuevaFecha.getMonth() + 1);

        cliente.fechaVencimiento = nuevaFecha;
        await cliente.save();

        res.json({ mensaje: "Pago registrado correctamente" });

    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

router.delete("/inactivos", async (req, res) => {

    try {

        // Buscar clientes inactivos
        const clientesInactivos = await Cliente.find({ activo: false });

        if (clientesInactivos.length === 0) {
            return res.json({ mensaje: "No hay clientes inactivos" });
        }

        const ids = clientesInactivos.map(c => c._id);

        // Borrar inscripciones relacionadas
        await Inscripcion.deleteMany({
            cliente: { $in: ids }
        });

        // Borrar clientes
        await Cliente.deleteMany({ activo: false });

        res.json({
            mensaje: `Se eliminaron ${ids.length} clientes inactivos`
        });

    } catch (error) {
        res.status(500).json({ error: "Error eliminando clientes inactivos" });
    }
});


module.exports = router;  // 🔥 ESTO ES CLAVE
