import crypto from "crypto";

export const genRandomPassword = (len = 12) => {
  return crypto.randomBytes(Math.ceil(len/2)).toString("hex").slice(0, len);
}

export const echoJson = (obj) => {
  console.log(JSON.stringify(obj, null, 2));
}