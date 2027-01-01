import { passport } from "../shared/passport";

export const passportMiddleware = passport.session();
