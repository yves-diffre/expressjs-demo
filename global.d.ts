declare namespace Express {
  interface File {
    contentLength: number;
    contentType: string;
    name: string;
  }

  interface Flash {
    body?: Record<string, unknown>;
    code?: string;
    errors?: {
      detail: string;
      parameter?: string;
      pointer?: string;
    }[];
    message: string;
    parameters?: Record<string, unknown>;
    type: "ERROR" | "INFO" | "SUCCESS" | "WARN";
  }

  interface Locals {
    flash?: Express.Flash;
  }

  interface Request {
    body?: Record<string, unknown>;
    parameters?: Record<string, unknown>;
    session: {
      flash?: Express.Flash;
      from?: string;
      search?: string;
      to?: string;
    };
    cleanUp?: () => Promise<void>;
    flash: (
      type: Express.Flash["type"],
      message: Express.Flash["message"],
      meta?: Omit<Express.Flash, "message" | "type">,
    ) => void;
    prg: {
      error: (options: { error: unknown; message: Record<string, string>; to: string }) => void;
      success: (options: { message: string; to: string }) => void;
    };
  }

  interface Response {
    handlebars(view: string, options?: Record<string, unknown>): void;
  }

  interface User {
    id: string;
  }
}
