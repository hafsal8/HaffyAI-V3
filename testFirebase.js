const { updateDevices } = require("./firebaseControl");

async function test() {

    await updateDevices({
        relay2: "ON"
    });

    console.log("Done");
}

test();