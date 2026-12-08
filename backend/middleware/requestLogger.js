module.exports = (req, res, next) => {
  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const duration =
      Number(process.hrtime.bigint() - start) / 1000000;

    console.log(
      `[${req.method}] [${req.originalUrl}] ` +
      `[${res.statusCode}] [${duration.toFixed(2)} ms]`
    );
  });

  next();
};