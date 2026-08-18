const mongoose = require("mongoose");

const clienteSchema = new mongoose.Schema({

    nombre: {
        type: String,
        required: true
    },

    dni: {
        type: String,
        required: true,
        unique: true
    },

    categoria: {
        type: String,
        enum: ["A", "B", "C"],
        required: true
    },

    activo: {
        type: Boolean,
        default: true
    },

    cuotaPaga: {
        type: Boolean,
        default: false
    },

    fechaVencimiento: {
        type: Date,
    }

    

}, { timestamps: true });

module.exports = mongoose.model("Cliente", clienteSchema);
