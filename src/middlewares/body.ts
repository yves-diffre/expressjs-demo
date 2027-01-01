import express from "express";

export const bodyMiddleware = [
  express.json(),
  express.urlencoded({
    extended: true,
  }),
];
