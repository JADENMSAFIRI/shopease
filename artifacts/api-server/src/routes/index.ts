import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import productsRouter from "./products.js";
import categoriesRouter from "./categories.js";
import cartRouter from "./cart.js";
import ordersRouter from "./orders.js";
import reviewsRouter from "./reviews.js";
import reviewReactionsRouter from "./review-reactions.js";
import wishlistRouter from "./wishlist.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/products", productsRouter);
router.use("/products/:productId/reviews", reviewsRouter);
router.use("/products/:productId/reviews/:reviewId/reactions", reviewReactionsRouter);
router.use("/categories", categoriesRouter);
router.use("/cart", cartRouter);
router.use("/orders", ordersRouter);
router.use("/wishlist", wishlistRouter);

export default router;
