const mongoose = require("mongoose");

const turnoSchema = new mongoose.Schema({

    fecha: {
        type: Date,
        required: true
    },

    hora: {
        type: String,
        required: true
    },

    cupo: {
        type: Number,
        required: true
    },

    descripcion: {
    type: String,
    required: true
    },

    cancelado: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

module.exports = mongoose.model("Turno", turnoSchema);
