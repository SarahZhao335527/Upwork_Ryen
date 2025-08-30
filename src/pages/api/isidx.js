import mysql from 'mysql2/promise'

const url = "https://query.ampre.ca/odata/Property"
const select = "ListingKey"
const filter = "CountyOrParish eq 'Ottawa'"
const top = 10000
const headers = {Authorization: 'Bearer ' + process.env.AMPRE_TOKEN}

function sleep(time) {
  return new Promise(resolve => setTimeout(resolve, time))
}

async function run() {
  console.log('run isidx start')
  for(let i = 0; i < process.env.AMPRE_RETRY; i++) {
    try{
      const res = await fetch(`${url}?$select=${select}&$filter=${filter}&$top=${top}`, {headers})
      const json = await res.json()
      
      if(!json || !json.value || json.value.size < 10) {
        throw "error"
      }

      const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
      });

      await pool.execute(`update listings_summary set IsIDX = 0`)
      let keys = json.value.map(i => i.ListingKey)
      await pool.execute(`update listings_summary set IsIDX = 1 where ListingKey in ("${keys.join('","')}")`)
      console.log('run isidx success')
      return
    } catch(err) {
      console.error(`fetch ${i + 1} times error`)
      await sleep(5000)
    }
  }
}

run()
setInterval(run, 24 * 60 * 60 * 1000)
