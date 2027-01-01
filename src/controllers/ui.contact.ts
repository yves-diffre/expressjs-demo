import type { NextFunction, Request, Response } from "express";
import { bodyGuard } from "../guards/body";
import { csrfSyncGuard } from "../guards/csrfSync";
import { SendContactDto } from "../schemas/SendContactDto";
import { contactService } from "../services/contact";

const renderContactPage = [
  (_request: Request, response: Response, _next: NextFunction) => {
    return response.status(200).handlebars("pages/contact", {
      schema: SendContactDto,
    });
  },
];

const sendContact = [
  csrfSyncGuard,
  bodyGuard(SendContactDto),
  async (request: Request, _response: Response, _next: NextFunction) => {
    const dto = request.body as SendContactDto;
    await contactService.sendContact(dto);
    return request.prg.success({
      message: request.t("paths:contact_send-contact.post.successMessage"),
      to: request.t("paths:contact.url"),
    });
  },
  (error: unknown, request: Request, _response: Response, _next: NextFunction) => {
    return request.prg.error({
      error,
      message: request.t("paths:contact_send-contact.post.errorMessage", {
        returnObjects: true,
      }),
      to: request.t("paths:contact.url"),
    });
  },
];

export const uiContactController = {
  renderContactPage,
  sendContact,
};
