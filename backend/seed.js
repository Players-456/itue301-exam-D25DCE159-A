require("dotenv").config();

const mongoose = require("mongoose");
const Hub = require("./models/Hub");

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("MongoDB Atlas connected");

    const hubs = [
      {
        name: "SwiftParcel Anand Hub",
        city: "Anand",
        pincode: "388001",
        isOperational: true
      },
      {
        name: "SwiftParcel Ahmedabad Hub",
        city: "Ahmedabad",
        pincode: "380001",
        isOperational: true
      },
      {
        name: "SwiftParcel Vadodara Hub",
        city: "Vadodara",
        pincode: "390001",
        isOperational: false
      }
    ];

    for (const hub of hubs) {
      await Hub.updateOne(
        { name: hub.name },
        { $setOnInsert: hub },
        { upsert: true, runValidators: true }
      );
    }

    console.log("Three hubs seeded successfully");

  } catch (error) {
    console.error("Error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();