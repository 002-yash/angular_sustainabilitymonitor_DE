const express = require("express");
const Router = express.Router();

const { _getFirms, _getFirmDetails, _getIndicators, _getReports, _getTextualDetails} = require("../controllers/FirmController");

Router.get("/get/firms", _getFirms);
Router.post("/get/firm/details", _getFirmDetails);
// Single API to fetch all data with optional filters
Router.get("/indicators", _getIndicators);
Router.get("/firms/reports", _getReports);
Router.get("/textualData", _getTextualDetails);
module.exports = Router;
