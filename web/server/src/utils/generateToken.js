import jwt from "jsonwebtoken";

const generateToken = (userId, sessionVersion = 0) => {

    return jwt.sign(

        { id: userId, v: sessionVersion },

        process.env.JWT_SECRET,

        {

            algorithm: "HS256", expiresIn: "7d"

        }

    );

};

export default generateToken;