let clients = [];

function addClient(res) {
  clients.push(res);
}


function removeClient(res) {
  clients = clients.filter(c => c !== res);
}

function sendEventToAll(data) {
  clients.forEach(res => {
    res.write(`data: ${JSON.stringify(data)}\n\n`);
  });
}

export default {addClient, removeClient, sendEventToAll};
