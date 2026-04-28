const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.json());

//get the protectasuccess.html

app.get("/", (req, res) => {

  res.sendFile(path.join(__dirname, ".." ,"public","protectaccess.html"));

});

app.post("/protectaccess", (req, res) => {

  const {name,pw,IDnumber} = req.body;

  console.log("user Input:", req.body);

    function validateName(name) {
        return name.trim() !== "" && !/^\d+$/.test(name);
    }

    function validatePassword(pw) {
        return /^(?=.[a-zA-Z])(?=.[0-9]).{10,}$/.test(pw);
    }

    function validateID(id) {
        return /^\d{3}-?\d{3}-?\d{3}-?\d{3}$/.test(id);
    }

  let output = "";

  const nameValid = validateName(name);

  const passwordValid = validatePassword(pw);

  const idValid = validateID(IDnumber);

  // const cleanID = idNumber.split("-").join("").split(".").join("");
  const id = IDnumber.replace(/[-.]/g, "");

  console.log(id.length);

  const hiddenPassword = pw.replace(/./g, "*");

  if (nameValid && passwordValid && idValid) {
    output = "Successful";
  } else {
    output = "Access denied, invalid data";
  }

  const resultOutput = `${output} - ${name}, ${hiddenPassword}, ${id}\n`;

  fs.appendFileSync("accessresults.txt", resultOutput, "utf8");

  const resultFile = fs.readFileSync("accessresults.txt", "utf8");

  const formattedResults = resultFile.split("\n").join("<br>");

  if (output === "Successful") {
    res.send(`
      <h1 style="color: green">Successful</h1>
      <p>${name}, ${hiddenPassword}, ${id}</p>
      <h3>Access Results Log:</h3>
      <p>${formattedResults}</p>
    `);
  } else {
    res.send(`
      <h1 style="color:red">Access Denied! Invalid Data</h1>
      <p>${name}, ${hiddenPassword}, ${id}</p>
      <h3>Access Results: </h3>
      <p>${formattedResults}</p>
    `);
  }
});


//Listening Port!!!
const port = 3000;
app.listen(port, () => {
  console.log(`Express server running at http://localhost:${port}`);
});
