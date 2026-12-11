"use strict";
//adding modules
process.stdin.setEncoding("utf8");
const fs = require("fs");
const path = require("path");
const express = require("express");
const app = express();
const router = express.Router();
app.use(express.static("public"));
const http = require("http");
const mongoose = require("mongoose");

//getting the css
app.get("/style.css", (request, response) => {
  response.sendFile(__dirname + "/style.css");
});

//multer
const multer = require("multer");
const upload = multer({
  storage: multer.memoryStorage(),
});

//mongoose
const Sighting = require("./models/Sighting.js");

//database and collection
const databaseName = "CMSC335DB";
const collectionName = "redPrii";

//mongo connection
require("dotenv").config({
  path: path.resolve(__dirname, ".env"),
  quiet: true,
});
const { MongoClient, ServerApiVersion } = require("mongodb");

//vars
let portNumber = 5000;
const httpSuccessStatus = 200;
const bodyParser = require("body-parser");

//check length
if (process.argv.length < 2) {
  process.stdout.write(`Usage summerCampServer.js portNumber`);
  process.exit(1);
}

//add entry
async function add(title, buffer, description = "") {
  try {
    await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
    await Sighting.create({
      title: title,
      description: description,
      file: buffer,
    });
  } catch (err) {
    console.error(err);
  }
}

//get prius gas mileage
async function api() {
  let yay = await fetch("https://api.apiverve.com/v1/gasprices?country=US", {
    headers: {
      "x-api-key": process.env.apiKey,
    },
  });
  let json = await yay.json();
  return json;
}
//getting all submissions
async function get() {
  try {
    await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
    let prii = await Sighting.find({});
    return prii;
  } catch (err) {
    console.error(err);
  }
}

//viewing
app.set("views", path.resolve(__dirname, "templates"));
app.set("view engine", "ejs");
app.use("/", router);

app.listen(portNumber);
app.use(express.urlencoded({ extended: false }));

//first page
app.get("/", async (request, response) => {
  let data = await api();
  let gas = data.data.prices.regular;
  let prii = await get();
  let length = prii.length;
  let total = ``;

  for (let i = 0; i < 3; i++) {
    let cur = prii[i];
    let base = cur.file.toString("base64");
    const data = `data:image/jpg;base64,${base}`;
    let format = `
  <div class = "card"> 
   <img class = "gallery" src="${data}" alt = "Red Prius">
  <br>${cur.title}<br>
  ${cur.released.toDateString()}<br>
   <i>${cur.description}</i>
  </div>
  `;
    total += format;
  }
  let variables = {
    landImg: total,
    numberPrii: length,
    gas: gas,
  };
  response.render("index", variables);
});

//about
router.get("/about", (request, response) => {
  response.render("about.ejs");
});

//submission
app.get("/submit", (request, response) => {
  response.render("submit.ejs");
});

//after submited
app.post("/submit", upload.single("photo"), async (request, response) => {
  await add(request.body.title, request.file.buffer, request.body.description);
  let data = await api();
  let gas = data.data.prices.regular;
  let prii = await get();
  let length = prii.length;
  let total = ``;
  for (let i = 0; i < 3; i++) {
    let cur = prii[i];
    let base = cur.file.toString("base64");
    const data = `data:image/jpg;base64,${base}`;
    let format = `
  <div class = "card"> 
   <img class = "gallery" src="${data}" alt = "Red Prius">
  <br>${cur.title}<br>
  ${cur.released.toDateString()}<br>
   <i>${cur.description}</i>
  </div>
  `;
    total += format;
  }
  let variables = {
    landImg: total,
    numberPrii: length,
    gas: gas,
  };
  response.render("index", variables);
});

//gallery
app.get("/gallery", async (request, response) => {
  let prii = await get();
  let total = ``;
  prii.forEach((cur) => {
    let base = cur.file.toString("base64");
    const data = `data:image/jpg;base64,${base}`;
    let format = `
  <div class = "card"> 
   <img class = "gallery" src="${data}" alt = "Red Prius">
  <br>${cur.title}<br>
  ${cur.released.toDateString()}<br>
   <i>${cur.description}</i>
  </div>
  `;
    total += format;
  });
  let variables = {
    entries: total,
  };
  response.render("gallery.ejs", variables);
});


//command line stuff
const prompt = "Stop to shutdown the server: ";
process.stdout.write(
  `Web server started and running running at http://localhost:${portNumber}\n`,
);
process.stdout.write(prompt);
process.stdin.on("readable", function () {
  const dataInput = process.stdin.read();
  if (dataInput !== null) {
    const command = dataInput.trim();
    if (command === "stop") {
      process.stdout.write("Shutting down the server\n");
      process.exit(0);
    } else {
      let invalid = "Invalid command: " + command + "\n";
      process.stdout.write(invalid);
    }
    process.stdout.write(prompt);
    process.stdin.resume();
  }
});
