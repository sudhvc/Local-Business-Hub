import { Router } from "express";
import healthRouter from "./health";
import menuRouter from "./menu";
import ordersRouter from "./orders";
import reviewsRouter from "./reviews";
import galleryRouter from "./gallery";
import settingsRouter from "./settings";
import usersRouter from "./users";
import adminRouter from "./admin";

const router = Router();

router.use(healthRouter);
router.use("/menu", menuRouter);
router.use("/orders", ordersRouter);
router.use("/reviews", reviewsRouter);
router.use("/gallery", galleryRouter);
router.use("/settings", settingsRouter);
router.use("/users", usersRouter);
router.use("/admin", adminRouter);

export default router;
