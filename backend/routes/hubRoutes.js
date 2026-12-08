const express = require("express");
const Hub = require("../models/Hub");
const cache = require("../config/cache");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const router = express.Router();
const CACHE_KEY = "hubs:all";

// Public: get all hubs
router.get("/", async (req, res, next) => {
  try {
    const cachedHubs = cache.get(CACHE_KEY);

    if (cachedHubs !== undefined) {
      res.set("X-Cache", "HIT");

      return res.json({
        success: true,
        hubs: cachedHubs
      });
    }

    const hubs = await Hub.find().lean();

    cache.set(CACHE_KEY, hubs);

    res.set("X-Cache", "MISS");

    res.json({
      success: true,
      hubs
    });
  } catch (error) {
    next(error);
  }
});

// Agent: toggle hub operational status
router.patch(
  "/:id",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      const hub = await Hub.findOneAndUpdate(
        { _id: req.params.id },
        [
          {
            $set: {
              isOperational: {
                $not: ["$isOperational"]
              }
            }
          }
        ],
        { new: true }
      );

      if (!hub) {
        return res.status(404).json({
          success: false,
          message: "Hub not found"
        });
      }

      cache.del(CACHE_KEY);

      res.json({
        success: true,
        message: "Hub updated",
        hub
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;