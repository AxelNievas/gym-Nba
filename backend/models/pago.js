const mongoose = require("mongoose");

const pagoSchema = new mongoose.Schema({

    cliente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Cliente",
        required: true
    },

    monto: {
        type: Number,
        required: true
    },

    fechaPago: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model("Pago", pagoSchema);