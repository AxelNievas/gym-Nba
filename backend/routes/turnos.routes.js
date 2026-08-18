const express = require("express");
const router = express.Router();
const Turno = require("../models/turno");

// ---------------- CREAR TURNO ----------------
router.post("/", async (req, res) => {
    try {
        const turno = new Turno(req.body);
        await turno.save();
        res.status(201).json(turno);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// ---------------- LISTAR TURNOS ----------------
router.get("/", async (req, res) => {
    const turnos = await Turno.find();
    res.json(turnos);
});

// ---------------- CANCELAR TURNO ----------------
router.put("/cancelar/:id", async (req, res) => {
    const turno = await Turno.findByIdAndUpdate(
        req.params.id,
        { cancelado: true },
        { new: true }
    );

    res.json(turno);
});

module.exports = router;
