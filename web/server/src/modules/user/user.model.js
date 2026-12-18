import mongoose from "mongoose";
import bcrypt from "bcrypt";
import validator from "validator";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, "Full name is required"],
      trim: true,
      minlength: 3,
      maxlength: 50,
    },

    phone: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },

    email: {
      type: String,
      lowercase: true,
      trim: true,
      unique: true,
      sparse: true,
      validate: {
        validator(value) {
          return !value || validator.isEmail(value);
        },
        message: "Invalid email address",
      },
    },

    sessionVersion: { type: Number, default: 0 },
    resetRequestedAt: { type: Date, select: false },
    resetDigest: { type: String, select: false },
    resetExpiresAt: { type: Date, select: false },
    resetAttempts: { type: Number, select: false },
    password: {
      type: String,
      required: false,
      minlength: 8,
      select: false,
    },

    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
      index: true,
    },

    profileImage: { type: String, default: "" },
    coverImage: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 500, trim: true },

    village: { type: String, default: "", trim: true },
    district: { type: String, default: "", trim: true },
    state: { type: String, default: "", trim: true },

    // Application language — independent from MongoDB's text-search language.
    language: {
      type: String,
      enum: ["English", "Hindi"],
      default: "English",
    },

    experience: { type: Number, default: 0, min: 0 },
    farmName: { type: String, trim: true, default: "" },
    farmSize: { type: Number, default: 0, min: 0 },
    farmSizeUnit: {
      type: String,
      enum: ["acre", "hectare"],
      default: "acre",
    },
    farmingType: {
      type: String,
      enum: ["Organic", "Traditional", "Mixed"],
      default: "Traditional",
    },

    cropsGrown: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Crop",
      },
    ],

    languages: [{ type: String, trim: true }],

    website: { type: String, default: "" },
    facebook: { type: String, default: "" },
    instagram: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    youtube: { type: String, default: "" },

    isVerifiedFarmer: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    profileCompleted: { type: Number, default: 0, min: 0, max: 100 },
    isActive: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },
    isPrivate: { type: Boolean, default: false },

    role: {
      type: String,
      enum: ["farmer", "buyer", "admin"],
      default: "buyer",
    },

    savedPosts: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Post",
      },
    ],
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// IMPORTANT: do not let the user's application-language field be interpreted
// as MongoDB's text-index language. Names don't need language stemming here.
userSchema.index(
  { fullName: "text" },
  {
    language_override: "_textLanguage",
    default_language: "none",
  }
);

userSchema.index({ village: 1 });
userSchema.index({ district: 1 });
userSchema.index({ state: 1 });

userSchema.pre("save", async function (next) {
  if (!this.isModified("password") || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(enteredPassword) {
  if (!this.password) return false;
  return bcrypt.compare(enteredPassword, this.password);
};

const User = mongoose.model("User", userSchema);
export default User;
