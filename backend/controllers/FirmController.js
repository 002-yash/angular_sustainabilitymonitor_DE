// Get all companies
exports._getFirms = async (req, res) => {
  try {
    var condition = {
      status: "active",
    };
    var options = {
      limit: 10,
      sort: "_id",
      skip: 0,
      select: "name logo reports",
    };

    if (req.body.options) {
      options.limit = Number(req.body.options.limit) || 40;
      options.sort = req.body.options.sort || "_id";
      options.skip = Number(req.body.options.skip) || 0;
    }

    options.populate = {
      path: "sector",
      select: "-image -description -status -created_at -updated_at",
    };
    // Calculate the skip value based on the page number
    if (req.body.page) {
      options.skip = (Number(req.body.page) - 1) * options.limit;
    }
    var firms = await getAWSCompanies(options)
      .then((rows) => {
        return rows;
      })
      .catch((err) => {
        throw new Error("Oops! firms are not available");
      });
    // firms = await Model._find(_Firm, condition, options)
    // if (!firms) throw new Error('Oops! firms are not available')

    __.res(res, firms, 200);
  } catch (error) {
    __.res(res, error.message, 500);
  }
};

async function getAWSCompanies(options = {}) {
  const { limit, skip = 0 } = options;
  const ts = () => new Date().toISOString();

  console.log(`[${ts()}] Fetching firms with options:`, options);

  const baseSql = "SELECT * FROM companies ORDER BY company_name";
  const sql = limit ? baseSql + " LIMIT $1 OFFSET $2" : baseSql;
  const params = limit ? [limit, skip] : [];

  try {
    const { rows } = await AWSClient.query(sql, params);
    console.log(`[${ts()}] Query successful, returned ${rows.length} rows`);
    return rows;
  } catch (err) {
      console.error(`[${ts()}] Database query error:`, err);
    throw process.env.NODE_ENV === "development"
      ? err
      : new Error("Oops! firms are not available......................");
  }
}



// Get Firm details
exports._getFirmDetails = async (req, res) => {
  try {
    var condition = {
      status: "active",
      _id: req.body.condition._id,
    };
    var options = {};
    options.populate = {
      path: "sector",
      select: "-image -description -status -created_at -updated_at",
    };

    const firms = await getAWSCompanyById(req.body.condition._id)
      .then((rows) => {
        return rows;
      })
      .catch((err) => {
        throw new Error("Oops! firms are not available!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
      });

    // const firms = await Model._findOne(_Firm, condition, options)
    // if (!firms) throw new Error('Oops! firm data is not available at the moment')

    __.res(res, firms, 200);
  } catch (error) {
    __.res(res, error.message, 500);
  }
};

function getAWSCompanyById(id) {
  return new Promise((resolve, reject) => {
    AWSClient.query(`SELECT * FROM companies where company_id = ${id}`, (err, res) => {
      if (err) {
        console.log(err);
        reject(new Error("Oops! firm are not available"));
      } else {
        resolve(res.rows);
      }
    });
  });
}

// Get all indicators
exports._getIndicators = async (req, res) => {
  try {
    const query = ` 
      SELECT indicators.*, companies.nace_lev1_desc
      FROM indicators
      LEFT JOIN companies ON indicators.company_id = companies.company_id
    `;
    const indicators = await getAWSIndicators(query)
      .then((rows) => {
        return rows;
      })
      .catch((err) => {
        throw new Error("Oops! indicators are not available.");
      });

    __.res(res, indicators, 200);
  } catch (error) {
    console.error("Error fetching indicators:", error.message);
    __.res(res, error.message, 500);
  }
};

exports._getReports = async (req, res) => {
  try {
    const query = `SELECT * FROM reports`;

    const indicators = await getAWSIndicators(query)
      .then((rows) => {
        return rows;
      })
      .catch((err) => {
        throw new Error("Oops! indicators are not available.");
      });

    __.res(res, indicators, 200);
  } catch (error) {
    console.error("Error fetching indicators:", error.message);
    __.res(res, error.message, 500);
  }
};

// Get all textualDetails
exports._getTextualDetails = async (req, res) => {
  try {
    // Query to fetch all data
    console.log("Starting to fetch textual details...");
    const query = `SELECT * FROM "Wordcloud_and_Bigrams_data";`;
    console.log("Executing query:", query);
    // Fetch data from the Textual database
    const textualDetails = await getTextualIndicators(query)
      .then((rows) => {
        console.log("Query executed successfully. Rows fetched:", rows.length);
        return rows;
      })
      .catch((err) => {
        console.error("Error during query execution:", err.message);
        throw new Error(`Query Execution Error: ${err.message}`);
      });

    // Check if no data found
    if (textualDetails.length === 0) {
      return res.status(404).json({ success: false, message: "No data found in the table." });
    }

    // Send response
    res.status(200).json({ success: true, data: textualDetails });
  } catch (error) {
    console.error("Error fetching textual details:", error.message || error.stack);
    res.status(500).json({ success: false, message: "Internal server error", error: error.message });
  }
};

// Helper function to query AWS database for indicators
function getAWSIndicators(query) {
  return new Promise((resolve, reject) => {
    AWSClient.query(query, (err, res) => {
      if (err) {
        console.error("Database query error:", err.message);
        reject(new Error("Oops! indicators are not available."));
      } else {
        resolve(res.rows);
      }
    });
  });
}

// Helper function to query Textual database
function getTextualIndicators(query, params = []) {
  return new Promise((resolve, reject) => {
    textualClient.query(query, params, (err, res) => {
      if (err) {
        console.error("Textual Database query error:", err.message);
        reject(new Error(`Query Error: ${err.message}`));
      } else {
        console.log("Query Result:", res.rows); // Log results for debugging
        resolve(res.rows);
      }
    });
  });
}
