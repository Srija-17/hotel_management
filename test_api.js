const http = require('http');

const postData = JSON.stringify({
    guestName: 'Test User',
    roomType: 'Standard',
    checkInDate: '2024-01-01',
    checkOutDate: '2024-01-05',
    totalCost: 400
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/bookings',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': postData.length
    }
};

const req = http.request(options, (res) => {
    console.log(`POST STATUS: ${res.statusCode}`);
    res.setEncoding('utf8');
    res.on('data', (chunk) => {
        console.log(`POST BODY: ${chunk}`);

        // After POST success, try GET
        http.get('http://localhost:3000/api/bookings', (res) => {
            console.log(`GET STATUS: ${res.statusCode}`);
            res.setEncoding('utf8');
            res.on('data', (chunk) => {
                console.log(`GET BODY: ${chunk}`);
            });
        });
    });
});

req.on('error', (e) => {
    console.error(`problem with request: ${e.message}`);
});

req.write(postData);
req.end();
