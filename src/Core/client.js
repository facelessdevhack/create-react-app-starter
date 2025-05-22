import axios from 'axios'

// Create a new client
const client = axios.create({
  baseURL: '/v1', // Use relative path that will be proxied
  headers: {
    'Content-Type': 'application/json'
  }
})

export { client }
