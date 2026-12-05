import { Router } from "express";
import { notImplemented } from "../controllers/placeholderController.js";

export function featureRouter(feature: string) {
  const router = Router();
  router.all("/", notImplemented(feature));
  router.all("/:id", notImplemented(feature));
  return router;
}
