import axios from 'axios';

// Create a new client
const client = axios.create({
  baseURL: 'http://139.59.21.250:4000/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

export { client };
