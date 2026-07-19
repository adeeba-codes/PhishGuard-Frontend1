import { Router, type IRouter } from "express";
import healthRouter from "./health";
import scansRouter from "./scans";
import threatsRouter from "./threats";
import dashboardRouter from "./dashboard";
import analyticsRouter from "./analytics";
import notificationsRouter from "./notifications";
import settingsRouter from "./settings";

const router: IRouter = Router();

router.use(healthRouter);
router.use(scansRouter);
router.use(threatsRouter);
router.use(dashboardRouter);
router.use(analyticsRouter);
router.use(notificationsRouter);
router.use(settingsRouter);

export default router;
