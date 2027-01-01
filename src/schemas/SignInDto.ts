import { User } from "./User";

export type SignInDto = {
  email: User["email"];
  password: string;
};

export const SignInDto = {
  additionalProperties: false,
  properties: {
    email: User.properties.email,
    password: {
      minLength: 1,
      transform: ["trim"],
      type: "string",
    },
  },
  required: ["email", "password"],
  type: "object",
} as const;
