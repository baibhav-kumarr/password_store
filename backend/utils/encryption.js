const CryptoJS = require("crypto-js");

const encryptPassword = (password) => {
    return CryptoJS.DES.encrypt(
        password,
        process.env.DES_SECRET
    ).toString();
};

const decryptPassword = (encryptedPassword) => {
    const bytes = CryptoJS.DES.decrypt(
        encryptedPassword,
        process.env.DES_SECRET
    );

    return bytes.toString(CryptoJS.enc.Utf8);
};

module.exports = {
    encryptPassword,
    decryptPassword
};