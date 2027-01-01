import { User } from "./User";

export type SignUpDto = {
  email: User["email"];
  name: User["name"];
  password: string;
  passwordConfirmation: string;
};

export const SignUpDto = {
  additionalProperties: false,
  properties: {
    email: User.properties.email,
    name: User.properties.name,
    password: {
      maxLength: 64,
      minLength: 8,
      pattern: String.raw`^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).+$`,
      transform: ["trim"],
      type: "string",
    },
    passwordConfirmation: {
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
  },
  required: ["email", "name", "password", "passwordConfirmation"],
  type: "object",
} as const;
