import { Router } from "express";
import healthRouter from "./health.js";
import interviewRouter from "./interview.js";

const router = Router();

router.use("/health", healthRouter);
router.use("/interview", interviewRouter);

export default router;
