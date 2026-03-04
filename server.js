const express = require("express");
const redis = require("redis");

const app = express();
app.use(express.json());

const client = redis.createClient();

client.connect();

app.post("/book", async (req, res) => {

    const seat = req.body.seat;

    const lock = await client.set(`lock:${seat}`, "locked", {
        NX: true,
        EX: 10
    });

    if (!lock) {
        return res.json({
            message: "Seat already locked"
        });
    }

    const booked = await client.get(`seat:${seat}`);

    if (booked) {

        await client.del(`lock:${seat}`);

        return res.json({
            message: "Seat already booked"
        });
    }

    await client.set(`seat:${seat}`, "BOOKED");

    await client.del(`lock:${seat}`);

    res.json({
        message: "Seat booked successfully"
    });

});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});