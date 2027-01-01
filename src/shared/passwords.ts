import argon2 from "argon2";

let DUMMY_PASSWORD = "";
async function setup() {
  DUMMY_PASSWORD = await hash("P@ssw0rd");
}

async function hash(password: string) {
  return argon2.hash(password);
}

function needsRehash(digest: string) {
  return argon2.needsRehash(digest);
}

async function verify(digest: string, password: string) {
  return argon2.verify(digest, password);
}

export const passwords = {
  get DUMMY_PASSWORD() {
    return DUMMY_PASSWORD;
  },
  setup,
  hash,
  needsRehash,
  verify,
};
