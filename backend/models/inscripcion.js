const mongoose = require("mongoose");

const inscripcionSchema = new mongoose.Schema({

    cliente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Cliente",
        required: true
    },

    turno: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Turno",
        required: true
    },

    fechaInscripcion: {
        type: Date,
        default: Date.now
    },

    cancelado: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

module.exports = mongoose.model("Inscripcion", inscripcionSchema);
