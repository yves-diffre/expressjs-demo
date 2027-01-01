import passport from "passport";
import { usersService } from "../services/users";
import { passportJwt } from "./passportJwt";
import { passportLocal } from "./passportLocal";

passport.use(passportJwt.strategy);
passport.use(passportLocal.strategy);

passport.deserializeUser((userId: Express.User["id"], done) => {
  return process.nextTick(async () => {
    try {
      const user = await usersService.getUser(userId);
      return done(null, user);
    } catch (error) {
      if (error instanceof usersService.UserNotFoundException) {
        return done(null, false);
      }

      return done(error);
    }
  });
});

passport.serializeUser((user: Express.User, done) => {
  return process.nextTick(() => {
    return done(null, user.id);
  });
});

export { passport };
