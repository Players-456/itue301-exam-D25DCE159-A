const express = require("express");
const mongoose = require("mongoose");
const crypto = require("crypto");

const Parcel = require("../models/Parcel");
const Hub = require("../models/Hub");
const Customer = require("../models/Customer");

const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");

const parcelEvents = require("../events/parcelEvents");

const router = express.Router();

const FLOW = [
  "booked",
  "in-transit",
  "out-for-delivery",
  "delivered"
];

// Accept MongoDB ID or trackingId
function parcelFilter(id) {
  return mongoose.isObjectIdOrHexString(id)
    ? { _id: id }
    : { trackingId: id };
}

// Book a parcel
router.post(
  "/",
  authGuard,
  authorize("customer"),
  validateParcel,
  async (req, res, next) => {
    try {
      const {
        originHubId,
        destinationCity,
        weightKg,
        serviceType
      } = req.body;

      const hub = await Hub.findById(originHubId);

      if (!hub || !hub.isOperational) {
        return res.status(400).json({
          success: false,
          message: "Origin hub is unavailable"
        });
      }

      const customer = await Customer.findById(req.user.id);

      if (!customer) {
        return res.status(401).json({
          success: false,
          message: "Customer account not found"
        });
      }

      const baseCharge = 50 + 20 * weightKg;

      const charge = Math.round(
        baseCharge * (serviceType === "express" ? 1.5 : 1)
      );

      const trackingId =
        "SP" + Date.now() + crypto.randomInt(1000, 10000);

      const parcel = await Parcel.create({
        trackingId,
        customerId: req.user.id,
        originHubId,
        destinationCity,
        weightKg,
        serviceType,
        charge,
        status: "booked"
      });

      parcelEvents.emit("parcel-booked", {
        trackingId: parcel.trackingId,
        destinationCity: parcel.destinationCity,
        email: customer.email
      });

      res.status(201).json({
        success: true,
        message: "Parcel booked successfully",
        trackingId: parcel.trackingId,
        parcel
      });
    } catch (error) {
      next(error);
    }
  }
);

// Get logged-in customer's parcels
router.get(
  "/my",
  authGuard,
  authorize("customer"),
  async (req, res, next) => {
    try {
      const parcels = await Parcel.find({
        customerId: req.user.id
      })
        .sort({ createdAt: -1 })
        .populate("originHubId", "name city");

      res.json({
        success: true,
        parcels
      });
    } catch (error) {
      next(error);
    }
  }
);

// Cancel own booked parcel
router.patch(
  "/:id/cancel",
  authGuard,
  async (req, res, next) => {
    try {
      const parcel = await Parcel.findOne(
        parcelFilter(req.params.id)
      );

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found"
        });
      }

      if (parcel.customerId.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: "You do not own this parcel"
        });
      }

      if (parcel.status !== "booked") {
        return res.status(400).json({
          success: false,
          message: "Only booked parcels can be cancelled"
        });
      }

      const updated = await Parcel.findOneAndUpdate(
        {
          _id: parcel._id,
          customerId: req.user.id,
          status: "booked"
        },
        { $set: { status: "cancelled" } },
        { new: true, runValidators: true }
      ).populate("originHubId", "name city");

      if (!updated) {
        return res.status(400).json({
          success: false,
          message: "Parcel status changed; cancellation rejected"
        });
      }

      res.json({
        success: true,
        message: "Parcel cancelled",
        parcel: updated
      });
    } catch (error) {
      next(error);
    }
  }
);

// Agent: move parcel to next status
router.patch(
  "/:id/status",
  authGuard,
  authorize("agent"),
  async (req, res, next) => {
    try {
      const { status } = req.body || {};

      const parcel = await Parcel.findOne(
        parcelFilter(req.params.id)
      );

      if (!parcel) {
        return res.status(404).json({
          success: false,
          message: "Parcel not found"
        });
      }

      const currentIndex = FLOW.indexOf(parcel.status);
      const newIndex = FLOW.indexOf(status);

      if (
        currentIndex === -1 ||
        newIndex === -1 ||
        newIndex !== currentIndex + 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid status transition"
        });
      }

      const updated = await Parcel.findOneAndUpdate(
        {
          _id: parcel._id,
          status: parcel.status
        },
        { $set: { status } },
        { new: true, runValidators: true }
      );

      if (!updated) {
        return res.status(400).json({
          success: false,
          message: "Parcel status has already changed"
        });
      }

      res.json({
        success: true,
        message: "Status updated",
        parcel: updated
      });
    } catch (error) {
      next(error);
    }
  }
);

module.exports = router;