import { Router, type IRouter } from "express";
import healthRouter from "./health";
import dealsRouter from "./deals";
import clientsRouter from "./clients";
import ownersRouter from "./owners";
import propertiesRouter from "./properties";
import swapsRouter from "./swaps";
import opportunitiesRouter from "./opportunities";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dealsRouter);
router.use(clientsRouter);
router.use(ownersRouter);
router.use(propertiesRouter);
router.use(swapsRouter);
router.use(opportunitiesRouter);

export default router;
