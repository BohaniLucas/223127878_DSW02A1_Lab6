const http = require("http");
const fs   = require("fs");
const path = require("path");


function validateName(name) {
    if (!name || name.trim() === "") return false;
    return !/^\d+$/.test(name);
}

function validatePassword(pw) {
   
    if (!pw || pw.length < 10) return false;
    const hasLetter = /[a-zA-Z]/.test(pw);
    const hasNumber = /[0-9]/.test(pw);
    return hasLetter && hasNumber;
}

function validateID(id) {
   
    if (/\./.test(id)) return false;

    const stripped = id.replace(/-/g, "");
    const correctLength = /^\d{12}$/.test(stripped);

    
    const noWeirdChars = /^[\d-]+$/.test(id);

    return correctLength && noWeirdChars;
}


const server = http.createServer((req, res) => {

    if (req.method === "GET" && req.url === "/") {

        const formPath = path.join(__dirname, "..", "public", "protectaccess.html");

        fs.readFile(formPath, (err, data) => {
            if (err) {
                res.writeHead(500);
                return res.end("Could not load the form.");
            }
            res.writeHead(200, { "Content-Type": "text/html" });
            res.end(data);
        });

    }

    else if (req.method === "POST" && req.url === "/protectaccess") {

        let body = "";

        req.on("data", chunk => {
            body += chunk;
        });

        req.on("end", () => {

            
            const params   = new URLSearchParams(body);
            const name     = params.get("name")    || "";
            const pw       = params.get("pw")       || "";
            const IDnumber = params.get("IDnumber") || "";

            
            const isValid = validateName(name) && validatePassword(pw) && validateID(IDnumber);

            
            const maskedPw = pw.replace(/./g, "*");

            
            const cleanID = IDnumber.replace(/[-\.]/g, "");

            
            const heading = isValid
                ? `<h1 style="color: green;">Successful.</h1>`
                : `<h1 style="color: red;">Access Denied! Invalid data.</h1>`;

            
            const details = `<p>${name}, ${maskedPw}, ${cleanID}</p>`;

            
            const logEntry = `${isValid ? "SUCCESS" : "DENIED"} | ${name}, ${maskedPw}, ${cleanID}\n`;
            const logPath  = path.join(__dirname, "..", "accessresults.txt");

            fs.appendFile(logPath, logEntry, () => {

                
                fs.readFile(logPath, "utf8", (err, logContent) => {

                    const page = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Access Result</title>
</head>
<body>

    ${heading}
    ${details}

    <hr />

    <h3>Log (accessresults.txt):</h3>
    <pre>${logContent || ""}</pre>

    <a href="/">Go Back</a>

</body>
</html>`;

                    res.writeHead(200, { "Content-Type": "text/html" });
                    res.end(page);
                });
            });
        });

    }
    else {
        res.writeHead(404);
        res.end("Page not found.");
    }

});

server.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});