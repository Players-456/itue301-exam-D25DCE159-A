const parcelEvents = require("../events/parcelEvents");

parcelEvents.on("parcel-booked", async (parcel) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} ` +
      `${parcel.trackingId}`
    );

    await new Promise((resolve) => {
      setTimeout(resolve, 2000);
    });

    console.log(
      `[NOTIFY] done ${new Date().toISOString()} ` +
      `SMS simulated for ${parcel.trackingId} ` +
      `to ${parcel.destinationCity} ` +
      `(${parcel.email})`
    );
  } catch (error) {
    console.error("[NOTIFY] error", error.message);
  }
});