import axios from 'axios';
const API_BASE = import.meta.env.VITE_API_BASE;

axios.defaults.baseURL = API_BASE;
axios.defaults.withCredentials = true; // สำคัญมาก

export default axios;