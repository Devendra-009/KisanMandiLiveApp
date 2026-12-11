import mongoose from "mongoose";

const cropSchema = new mongoose.Schema(
    {
        nameHi: { type: String, trim: true, maxlength: 120, default: "" },
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        category: {
            type: String,
            enum: ["Cereals", "Pulses", "Oilseeds", "Vegetables", "Spices", "Cash Crops", "Fruits", "Other"],
            default: "Other",
            index: true,
        },

        image: {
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

export default mongoose.model("Crop", cropSchema);