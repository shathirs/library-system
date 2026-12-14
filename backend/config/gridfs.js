const mongoose = require("mongoose");
const { GridFSBucket } = require("mongodb");

let gridfsBucket;

const initializeGridFS = () => {
  const database = mongoose.connection.db;

  if (!database) {
    throw new Error("MongoDB connection is not established");
  }

  gridfsBucket = new GridFSBucket(database, {
    bucketName: "bookCovers"
  });

  console.log("GridFS initialized successfully");
};

const getGridFSBucket = () => {
  if (!gridfsBucket) {
    throw new Error("GridFS has not been initialized");
  }

  return gridfsBucket;
};

module.exports = {
  initializeGridFS,
  getGridFSBucket
};
