const https = require('https');

function check(path) {
  return new Promise((resolve) => {
    https.get('https://giveaway-api-production-edb6.up.railway.app' + path, (res) => {
      resolve(path + ' -> ' + res.statusCode);
    }).on('error', (e) => resolve(path + ' -> ' + e.message));
  });
}

async function run() {
  const paths = [
    '/v1/items/listings',
    '/v1/items/all-listings',
    '/v1/items/browse-items',
    '/v1/listings',
    '/v1/listings/all',
    '/v1/listings/browse',
    '/v1/items/giveaways',
    '/v1/giveaways',
    '/v1/donations',
    '/v1/donations/all',
    '/v1/dashboard',
    '/v1/dashboard/items',
    '/v1/items/discover',
    '/v1/items/dashboard',
    '/v1/items/home',
    '/v1/search',
    '/v1/browse'
  ];
  for (let p of paths) {
    console.log(await check(p));
  }
}

run();
