import multer from "multer";
import fs from "fs";
import path from "node:path";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";

// Upload folder
const uploadDir = path.join(tmpdir(), "kisan-mandi-live-uploads");

// Create uploads folder automatically
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true, mode: 0o700 });
}

// Storage configuration
const storage = multer.diskStorage({

    destination(req, file, cb) {

        cb(null, uploadDir);

    },

    filename(req, file, cb) {

        const uniqueName = randomUUID();

        cb(null, uniqueName);

    }

});

// Image validation
const fileFilter = (req, file, cb) => {

    const allowedTypes = [

        "image/jpeg",

        "image/jpg",

        "image/png",

        "image/webp"

    ];

    if (allowedTypes.includes(file.mimetype)) {

        cb(null, true);

    } else {

        cb(new Error("Only JPG, JPEG, PNG and WEBP images are allowed"));

    }

};

// Export upload middleware
const upload = multer({

    storage,

    fileFilter,

    limits: {

        fileSize: 5 * 1024 * 1024, files: 5, fields: 20, fieldSize: 24 * 1024

    }

});

export default upload;