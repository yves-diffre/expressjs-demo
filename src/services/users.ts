import type { User } from "../schemas/User";
import { cache } from "../shared/cache";
import { exceptions } from "../shared/exceptions";
import { postgres } from "../shared/postgres";
import { traces } from "../shared/traces";

const tracer = traces.getTracer("users");

class UserNotFoundException extends exceptions.NotFoundException {
  constructor() {
    super("User not found");
  }
}

const usersCache = cache<User>("users", 900);

async function getUser(userId: User["id"]) {
  return tracer.startActiveSpan("users.getUser", async (span) => {
    span.setAttributes({
      "user.id": userId,
    });

    const cachedUser = await usersCache.getValue(userId);
    if (cachedUser) {
      return cachedUser;
    }

    const userResult = await postgres.query<User>({
      text: `
        SELECT
          "users"."id",
          "users"."email",
          "users"."name",
          "users"."slug"
        FROM
          "users"
        WHERE
          "users"."id" = $1;
      `,
      values: [userId],
    });
    const user = userResult.rows[0];
    if (!user) {
      throw new UserNotFoundException();
    }

    return usersCache.setValue(userId, user);
  });
}

export const usersService = {
  UserNotFoundException,
  usersCache,
  getUser,
};
