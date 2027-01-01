import type { NextFunction, Request, Response } from "express";
import { bodyGuard } from "../guards/body";
import { SendContactDto } from "../schemas/SendContactDto";
import { contactService } from "../services/contact";

const sendContact = [
  bodyGuard(SendContactDto),
  async (request: Request, response: Response, _next: NextFunction) => {
    const dto = request.body as SendContactDto;
    await contactService.sendContact(dto);
    return response.status(204).send();
  },
];

export const apiContactController = {
  sendContact,
};
