import mongoose from "mongoose";

const mandiSchema = new mongoose.Schema(
    {
        nameHi: { type: String, trim: true, maxlength: 120, default: "" },
        name: {
            type: String,
            required: true,
            trim: true
        },

        district: {
            type: String,
            required: true
        },

        state: {
            type: String,
            required: true
        },

        address: {
            type: String,
            default: ""
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

export default mongoose.model("Mandi", mandiSchema);